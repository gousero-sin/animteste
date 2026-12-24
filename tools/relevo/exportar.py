# Exporta modelos do Blender para o Relevo (cenário 3D do jogo): malha triangulada com a cor de cada material nos
# vértices (um modelo de vários materiais vira uma só chamada de desenho) e as partes de luz própria (mat_emissao)
# separadas, para o jogo desenhá-las sem sombra e com brilho. Peças que pedem textura (tex= no @peca) ganham UV e um
# atlas assado com Cycles a partir dos materiais procedurais (tools/relevo/textura.py e tools/relevo/materiais.py).
#
# uso (Blender 5.2 em segundo plano):
#   Blender -b --factory-startup --python tools/relevo/exportar.py -- [--so nome1,nome2] [--render pasta] [--sem-tex]
#
# Fontes de modelos:
#   - tools/relevo/pecas/*.py: peças só do 3D, com @peca('nome', tris=..., tex=...) de registro.py (função sem argumentos)
#   - tools/props/modelos/*.py: os 39 props dos itens (@prop('kind')), com w × h lidos do catálogo do jogo
# Saída: assets/relevo/geo/<nome>.json (cache por modelo) e assets/relevo/modelos.js (todos juntos, carregado pelo
# index.html; chama RelevoModels.add). --render grava uma prévia EEVEE de cada modelo exportado (conferência; com
# textura, a prévia usa o atlas assado e grava o atlas ao lado). --sem-tex exporta só com cor nos vértices (rápido).
# Eixos: Blender (x, y fundo, z cima) em metros → jogo (x, y cima, z para a câmera) em unidades: (x, z, -y) / U.
import base64
import importlib
import json
import math
import os
import struct
import sys
import time
import zlib

import bmesh
import bpy

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
PROPS = os.path.join(RAIZ, 'tools', 'props')
sys.path.insert(0, PROPS)
sys.path.insert(0, AQUI)

import comum  # noqa: E402
import textura  # noqa: E402

# RLV_SAIDA=<pasta> desvia geo/ e modelos.js para outra pasta (testar o exportador sem mexer no jogo)
SAIDA = os.environ.get('RLV_SAIDA') or os.path.join(RAIZ, 'assets', 'relevo')
GEO = os.path.join(SAIDA, 'geo')
BUNDLE = os.path.join(SAIDA, 'modelos.js')
from registro import PECAS, TEXTURA  # noqa: E402

# props dos itens que entram texturizados no Relevo (lado do atlas)
TEX_PROPS = {'templeLantern': {'tex': 256, 'ao': 0.45}, 'lavaChain': {'tex': 256, 'ao': 0.35}}


# ---------------------------------------------------------------- cor dos materiais

def srgb(c):
    c = max(0.0, min(1.0, c))
    return 1.055 * c ** (1 / 2.4) - 0.055 if c > 0.0031308 else c * 12.92


def cor_do_material(m):
    """(r, g, b 0..255 em sRGB, é_luz). Principled: Base Color; só emissão: cor da emissão (luz própria)."""
    if m is None or not m.use_nodes:
        return (180, 180, 180), False
    nt = m.node_tree
    pb = nt.nodes.get('Principled BSDF')
    if pb is None:
        em = next((n for n in nt.nodes if n.bl_idname == 'ShaderNodeEmission'), None)
        if em is not None:
            c = em.inputs['Color'].default_value
            return tuple(round(srgb(c[i]) * 255) for i in range(3)), True
        return (180, 180, 180), False
    c = pb.inputs['Base Color'].default_value
    rgb = [srgb(c[i]) for i in range(3)]
    # metal claro sem textura de reflexo vira chapado no toon: escurece um pouco o meio-tom para ler como metal
    if pb.inputs['Metallic'].default_value > 0.5:
        rgb = [x * 0.9 for x in rgb]
    return tuple(round(x * 255) for x in rgb), False


# ---------------------------------------------------------------- malha

def juntar_cena(com_uv=False):
    """Une todos os objetos de malha da cena (com modificadores aplicados), triangulados, em listas por vértice.
    com_uv: o corpo leva o UV do atlas e cor branca (a cor vem da textura)."""
    dg = bpy.context.evaluated_depsgraph_get()
    partes = {False: [], True: []}   # luz própria → [(pos, normal, cor, uv)] por canto de triângulo
    total = 0
    obs = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'FONT')]
    for ob in obs:
        ev = ob.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=com_uv, depsgraph=dg)
        me.transform(ob.matrix_world)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.to_mesh(me)
        bm.free()
        cores = [cor_do_material(m) for m in me.materials] or [((180, 180, 180), False)]
        cn = me.corner_normals
        uvl = me.uv_layers.active.data if (com_uv and me.uv_layers.active) else None
        for tri in me.polygons:
            ci = cores[min(tri.material_index, len(cores) - 1)]
            luz = ci[1]
            for li in tri.loop_indices:
                vi = me.loops[li].vertex_index
                p = me.vertices[vi].co
                n = cn[li].vector
                uv = None
                cor = ci[0]
                if uvl is not None and not luz:
                    u = uvl[li].uv
                    uv = (min(1.0, max(0.0, u.x)), min(1.0, max(0.0, u.y)))
                    cor = (255, 255, 255)
                partes[luz].append(((p.x / comum.U, p.z / comum.U, -p.y / comum.U), (n.x, n.z, -n.y), cor, uv))
            total += 1
        bpy.data.meshes.remove(me)
    return partes, total


def reduzir(tris_alvo):
    """Decimate em cada objeto, proporcional, até a soma ficar perto do alvo."""
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    dg = bpy.context.evaluated_depsgraph_get()
    total = sum(len(o.evaluated_get(dg).data.loop_triangles) or 0 for o in obs)
    if not tris_alvo or total <= tris_alvo:
        return total
    k = tris_alvo / total
    for o in obs:
        md = o.modifiers.new('reduzir', 'DECIMATE')
        md.ratio = max(0.08, k)
        md.use_collapse_triangulate = True
    return total


def empacotar(cantos):
    """Vértices únicos (posição, normal, cor[, uv]) e índices; posições em Int16 com escala, normais Int8, cor Uint8,
    UV em Uint16 (0..65535). Com UV, a cor (toda branca) não é gravada."""
    if not cantos:
        return None
    com_uv = cantos[0][3] is not None
    chave, verts, idx = {}, [], []
    for p, n, c, uv in cantos:
        k = (round(p[0], 3), round(p[1], 3), round(p[2], 3), round(n[0], 2), round(n[1], 2), round(n[2], 2), c,
             (round(uv[0] * 65535), round(uv[1] * 65535)) if com_uv else None)
        i = chave.get(k)
        if i is None:
            i = len(verts)
            chave[k] = i
            verts.append((p, n, c, uv))
        idx.append(i)
    m = max(max(abs(x) for x in v[0]) for v in verts) or 1
    s = m / 32767
    pb = b''.join(struct.pack('<3h', *(round(x / s) for x in v[0])) for v in verts)
    nb = b''.join(struct.pack('<3b', *(max(-127, min(127, round(x * 127))) for x in v[1])) for v in verts)
    i32 = len(verts) > 65535
    ib = struct.pack(f'<{len(idx)}{"I" if i32 else "H"}', *idx)
    xs = [v[0][0] for v in verts]; ys = [v[0][1] for v in verts]; zs = [v[0][2] for v in verts]
    b64 = lambda b: base64.b64encode(b).decode('ascii')
    out = {
        's': s, 'p': b64(pb), 'n': b64(nb), 'i': b64(ib), 'i32': i32,
        'v': len(verts), 't': len(idx) // 3,
        'box': [round(min(xs), 2), round(min(ys), 2), round(min(zs), 2), round(max(xs), 2), round(max(ys), 2), round(max(zs), 2)],
    }
    if com_uv:
        out['uv'] = b64(b''.join(struct.pack('<2H', round(v[3][0] * 65535), round(v[3][1] * 65535)) for v in verts))
    else:
        out['c'] = b64(b''.join(struct.pack('<3B', *v[2]) for v in verts))
    return out


def caixa_cena():
    """Caixa do modelo em unidades do jogo [x0, y0, z0, x1, y1, z1] (com modificadores)."""
    import mathutils
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            ev = o.evaluated_get(dg)
            pts += [o.matrix_world @ mathutils.Vector(c) for c in ev.bound_box]
    if not pts:
        return [0, 0, 0, 1, 1, 1]
    return [min(p.x for p in pts) / comum.U, min(p.y for p in pts) / comum.U, min(p.z for p in pts) / comum.U,
            max(p.x for p in pts) / comum.U, max(p.y for p in pts) / comum.U, max(p.z for p in pts) / comum.U]


def exportar(nome, montar, tris_padrao, render_pasta, pedido=None, sem_tex=False):
    t0 = time.time()
    comum.limpar()
    comum.semente(nome)
    info = montar() or {}
    info = info if isinstance(info, dict) else {}
    alvo = info.get('tris', tris_padrao)
    pedido = dict(pedido or {})
    if info.get('tex'):
        pedido['tex'] = info['tex']
    if 'ao' in info:
        pedido['ao'] = info['ao']
    antes = reduzir(alvo)
    tex = None
    obs_tex = None
    if pedido.get('tex') and not sem_tex:
        cx = caixa_cena()
        lado = textura.lado_auto(cx) if pedido['tex'] == 'auto' else int(pedido['tex'])
        obs_tex = textura.converter()
        if obs_tex and textura.desdobrar(obs_tex, lado):
            ao = pedido.get('ao')
            dist = max(4.0, 0.06 * math.dist(cx[:3], cx[3:])) * comum.U
            pix = textura.assar(obs_tex, lado, ao=textura.AO_PADRAO if ao is None else ao, ao_dist=dist)
            tex = {'lado': lado, 'pix': pix}
        else:
            obs_tex = None
    partes, total = juntar_cena(com_uv=tex is not None)
    dados = {'nome': nome, 'corpo': empacotar(partes[False]), 'luz': empacotar(partes[True])}
    extra = ''
    if tex is not None and dados['corpo']:
        base = os.path.join(render_pasta, nome + '_atlas') if render_pasta else None
        uri, ext, nbytes = textura.gravar(tex['pix'], base)
        uvs = [c[3] for c in partes[False] if c[3] is not None]
        dados['corpo'].update({'tex': uri, 'texN': tex['lado'], 'avg': textura.media(tex['pix'], uvs)})
        extra = f', atlas {tex["lado"]}² {ext} {nbytes // 1024} KB'
        if render_pasta:
            textura.previa_material(obs_tex, f'{base}.{ext}')
    os.makedirs(GEO, exist_ok=True)
    with open(os.path.join(GEO, nome + '.json'), 'w', encoding='utf-8') as f:
        json.dump(dados, f, separators=(',', ':'))
    c, l = dados['corpo'], dados['luz']
    box = (c or l)['box']
    print(f'[relevo] {nome}: {total} triângulos (antes {antes}), {c["v"] if c else 0}+{l["v"] if l else 0} vértices, '
          f'caixa {box[3] - box[0]:.0f}×{box[4] - box[1]:.0f}×{box[5] - box[2]:.0f}{extra}, {time.time() - t0:.1f}s')
    if render_pasta:
        previa(nome, render_pasta)


def previa(nome, pasta):
    """Prévia EEVEE de 3/4 com a luz e a tinta do comum.py (só para conferir o modelo)."""
    sc = bpy.context.scene
    obs = [o for o in sc.objects if o.type == 'MESH']
    if not obs:
        return
    import mathutils
    pts = [o.matrix_world @ mathutils.Vector(c) for o in obs for c in o.bound_box]
    lo = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    centro, tam = (lo + hi) / 2, max((hi - lo).length, 0.01)
    comum.configurar_render(512)
    sc.render.resolution_x = sc.render.resolution_y = 512
    comum.configurar_luz('padrao')
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = tam * 1.05
    d = mathutils.Vector((0.75, -1.6, 0.7)).normalized() * tam * 3
    cam.location = centro + d
    cam.rotation_euler = (centro - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    os.makedirs(pasta, exist_ok=True)
    sc.render.filepath = os.path.join(pasta, nome + '.png')
    bpy.ops.render.render(write_still=True)


def comprimir(parte):
    """Buffers do bundle em DEFLATE cru (z = 1): ~40% menos bytes; o núcleo (rlvInflate) descomprime na 1ª vez que o
    modelo é usado. O cache geo/ continua sem compressão (legível e compatível)."""
    if not parte or parte.get('z'):
        return parte
    out = dict(parte)
    for k in ('p', 'n', 'c', 'uv', 'i'):
        if k in out:
            co = zlib.compressobj(9, zlib.DEFLATED, -15)
            out[k] = base64.b64encode(co.compress(base64.b64decode(out[k])) + co.flush()).decode('ascii')
    out['z'] = 1
    return out


def bundle():
    """Junta todos os .json do cache num script só (o jogo abre por file://, então dado vira script)."""
    nomes = sorted(f[:-5] for f in os.listdir(GEO) if f.endswith('.json'))
    linhas = ['// Gerado por tools/relevo/exportar.py a partir dos modelos do Blender. Não editar à mão.',
              '// Cada modelo: corpo (toon com cor nos vértices, ou UV + textura assada em data URI) e luz (partes que',
              '// brilham sozinhas); z = 1: buffers em DEFLATE cru. Protegido: carregadores que pulam o núcleo 3D (pacote de',
              '// simulação dos testes) leem este arquivo sem erro.',
              "if (typeof RelevoModels !== 'undefined') {"]
    for n in nomes:
        with open(os.path.join(GEO, n + '.json'), encoding='utf-8') as f:
            d = json.load(f)
        d = {'corpo': comprimir(d['corpo']), 'luz': comprimir(d['luz'])}
        linhas.append(f"RelevoModels.add({json.dumps(n)}, {json.dumps(d, separators=(',', ':'))});")
    linhas.append('}')
    with open(BUNDLE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(linhas) + '\n')
    print(f'[relevo] {len(nomes)} modelos em {os.path.relpath(BUNDLE, RAIZ)} ({os.path.getsize(BUNDLE) // 1024} KB)')


def args():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    def opt(n, d=None):
        return a[a.index(n) + 1] if n in a else d
    return {'so': opt('--so'), 'render': opt('--render'), 'props': '--props' in a, 'sem_tex': '--sem-tex' in a}


def main():
    A = args()
    pasta = os.path.join(AQUI, 'pecas')
    for f in sorted(os.listdir(pasta)):
        if f.endswith('.py') and not f.startswith('_'):
            importlib.import_module('pecas.' + f[:-3])
    alvo = dict((n, (fn, t)) for n, (fn, t) in PECAS.items())
    pedidos = dict(TEXTURA)
    # props dos itens, com o tamanho do catálogo (nome = kind do prop)
    if A['props'] or (A['so'] and any(k not in PECAS for k in A['so'].split(',') if k != 'nada')):
        txt = open(os.path.join(PROPS, 'render.py'), encoding='utf-8').read().replace('\nmain()\n', '\n')
        modulo = {'__file__': os.path.join(PROPS, 'render.py'), '__name__': 'props_render_cat'}
        exec(compile(txt, 'render.py', 'exec'), modulo)
        modulo['carregar_modelos']()
        for kind, (_cen, w, h) in modulo['catalogo']().items():
            if kind in comum.MODELOS:
                alvo.setdefault(kind, ((lambda fn, w, h: lambda: fn(w, h))(comum.MODELOS[kind], w, h), 2500))
                if kind in TEX_PROPS:
                    pedidos.setdefault(kind, TEX_PROPS[kind])
    nomes = A['so'].split(',') if A['so'] else list(alvo)
    for n in nomes:
        if n not in alvo:
            if n != 'nada':
                print(f'[relevo] sem modelo: {n}')
            continue
        fn, t = alvo[n]
        exportar(n, fn, t, A['render'], pedidos.get(n), A['sem_tex'])
    bundle()


main()
