# Texturas assadas para os modelos do Relevo (usado por exportar.py; roda dentro do Blender).
#
# Peça que pede textura (@peca('nome', tris=..., tex=256) ou {'tex': 256} no retorno da função) passa por:
#   1. converter: todos os objetos viram malha com os modificadores aplicados (chanfro, redução, booleanos);
#   2. desdobrar: Smart UV Project de todos os objetos juntos (edição multiobjeto), só nas faces que não são luz
#      própria, escala de ilhas igualada e empacotamento com margem num atlas quadrado (potência de 2);
#   3. assar (Cycles, CPU): a cor base de cada material (o que entra no Base Color do Principled, com os nós
#      procedurais de tools/relevo/materiais.py ou de comum.mat; emissão somada se o material brilha em veios) vira
#      emissão e é assada no atlas; uma passada de oclusão ambiente (AO) escurece cantos e frestas na medida pedida;
#   4. gravar: WebP (cwebp do sistema ou o gravador do Blender) ou PNG se o WebP falhar, em base64 (data URI).
# A cor nos vértices do corpo texturizado fica branca e não é gravada (o jogo multiplica textura × cor do vértice).
# Formato no JSON (dentro de "corpo", para o bundle antigo também levar): uv (Uint16 u, v por vértice, 0..65535),
# tex (data URI), texN (lado do atlas em px), avg ([r, g, b] médio, cor provisória enquanto a imagem carrega).
import base64
import math
import os
import shutil
import subprocess
import tempfile

import bmesh
import bpy
import numpy as np

AO_PADRAO = 0.45          # quanto a oclusão escurece (0 = nada, 1 = AO puro)
MARGEM_PX = 3             # vão entre ilhas no atlas (px do nível 0); a dilatação do bake preenche o resto
QUALIDADE = 82            # WebP


def lado_auto(caixa):
    """Lado do atlas pelo tamanho do modelo (unidades do jogo): pequeno 128, médio 256, grande 512."""
    d = math.dist(caixa[:3], caixa[3:])
    return 128 if d < 70 else 256 if d < 260 else 512


def _e_luz(m):
    if m is None or not m.use_nodes:
        return False
    nt = m.node_tree
    return nt.nodes.get('Principled BSDF') is None and any(n.bl_idname == 'ShaderNodeEmission' for n in nt.nodes)


def converter():
    """Aplica modificadores e converte curvas/textos: depois disso as malhas são o que vai para o jogo."""
    sc = bpy.context.scene
    obs = [o for o in sc.objects if o.type in ('MESH', 'CURVE', 'FONT')]
    if not obs:
        return []
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.hide_set(False)
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.convert(target='MESH')
    obs = [o for o in sc.objects if o.type == 'MESH']
    padrao = None
    for o in obs:
        # malha compartilhada (cópia ligada) não pode receber UV diferente: cada objeto com a sua
        if o.data.users > 1:
            o.data = o.data.copy()
        if not o.data.materials:
            padrao = padrao or bpy.data.materials.new('padrao')
            o.data.materials.append(padrao)
    # um objeto só: o bake de vários objetos na mesma imagem deixa a margem (dilatação) de um invadir o outro.
    # Transformações aplicadas antes: as coordenadas de objeto dos nós procedurais viram as do mundo, na mesma escala.
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(obs) > 1:
        bpy.ops.object.join()
    return [o for o in sc.objects if o.type == 'MESH']


def desdobrar(obs, lado):
    """UV de todos os objetos juntos num atlas só (só faces de corpo; faces de luz ficam em (0, 0))."""
    for o in obs:
        me = o.data
        while me.uv_layers:
            me.uv_layers.remove(me.uv_layers[0])
        me.uv_layers.new(name='atlas')
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    alguma = False
    for o in obs:
        bm = bmesh.from_edit_mesh(o.data)
        luz = {i for i, m in enumerate(o.data.materials) if _e_luz(m)}
        for f in bm.faces:
            f.select_set(f.material_index not in luz)
            alguma = alguma or f.material_index not in luz
        bmesh.update_edit_mesh(o.data)
    if alguma:
        marg = MARGEM_PX / lado
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=marg, area_weight=0.0,
                                 correct_aspect=True, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.average_islands_scale()
        try:
            bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=marg, shape_method='CONCAVE')
        except TypeError:
            bpy.ops.uv.pack_islands(rotate=True, margin=marg)
    bpy.ops.object.mode_set(mode='OBJECT')
    return alguma


def _fonte_base(nt, pb):
    """Socket que alimenta o Base Color (ou None, com a cor parada em default_value)."""
    inp = pb.inputs['Base Color']
    return inp.links[0].from_socket if inp.links else None


def preparar_materiais(obs, atlas, mudo):
    """Troca a saída de cada material por emissão da cor base (o bake EMIT copia exatamente essa cor, inclusive dos
    metais, que no Principled teriam difuso preto) e deixa o nó de imagem ativo (atlas; luz própria → imagem muda)."""
    feitos = set()
    for o in obs:
        for m in o.data.materials:
            if m is None or m.name in feitos:
                continue
            feitos.add(m.name)
            m.use_nodes = True
            nt = m.node_tree
            img = nt.nodes.new('ShaderNodeTexImage')
            img.image = mudo if _e_luz(m) else atlas
            nt.nodes.active = img
            if _e_luz(m):
                continue
            pb = nt.nodes.get('Principled BSDF')
            out = next((n for n in nt.nodes if n.bl_idname == 'ShaderNodeOutputMaterial'), None)
            if pb is None or out is None:
                continue
            em = nt.nodes.new('ShaderNodeEmission')
            em.inputs['Strength'].default_value = 1.0
            src = _fonte_base(nt, pb)
            cor = src
            if src is None:
                em.inputs['Color'].default_value = pb.inputs['Base Color'].default_value
            # metal sem reflexo vira chapado no toon: o meio-tom escurece um pouco (o mesmo 0,9 em sRGB do exportador)
            if pb.inputs['Metallic'].default_value > 0.5:
                mul = nt.nodes.new('ShaderNodeMix')
                mul.data_type = 'RGBA'
                mul.blend_type = 'MULTIPLY'
                mul.inputs['Factor'].default_value = 1.0
                if src is None:
                    mul.inputs['A'].default_value = pb.inputs['Base Color'].default_value
                else:
                    nt.links.new(src, mul.inputs['A'])
                k = 0.9 ** 2.2
                mul.inputs['B'].default_value = (k, k, k, 1)
                cor = mul.outputs['Result']
            # veios que brilham (mat_veios): soma a emissão à cor, para a brasa aparecer na textura
            es = pb.inputs['Emission Strength']
            ec = pb.inputs['Emission Color'].default_value
            if (es.links or es.default_value > 0) and max(ec[:3]) > 0.01:
                add = nt.nodes.new('ShaderNodeMix')
                add.data_type = 'RGBA'
                add.blend_type = 'ADD'
                add.clamp_result = True
                if cor is None:
                    add.inputs['A'].default_value = pb.inputs['Base Color'].default_value
                else:
                    nt.links.new(cor, add.inputs['A'])
                add.inputs['B'].default_value = ec
                if es.links:
                    nt.links.new(es.links[0].from_socket, add.inputs['Factor'])
                else:
                    add.inputs['Factor'].default_value = min(1.0, es.default_value)
                cor = add.outputs['Result']
            if cor is not None:
                nt.links.new(cor, em.inputs['Color'])
            nt.links.new(em.outputs['Emission'], out.inputs['Surface'])


def _cycles(amostras):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = amostras
    sc.cycles.use_denoising = False
    sc.render.bake.margin = 16
    sc.render.bake.margin_type = 'EXTEND'
    sc.render.bake.use_clear = True
    sc.render.bake.target = 'IMAGE_TEXTURES'
    sc.render.bake.use_selected_to_active = False


def assar(obs, lado, ao=AO_PADRAO, ao_dist=None):
    """Assa a cor base (+ AO multiplicado) num atlas lado × lado. Devolve pixels sRGB float (lado, lado, 3)."""
    atlas = bpy.data.images.new('atlas', lado, lado, alpha=False, float_buffer=True)
    mudo = bpy.data.images.new('mudo', 8, 8, alpha=False, float_buffer=True)
    preparar_materiais(obs, atlas, mudo)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    _cycles(8)
    bpy.ops.object.bake(type='EMIT')
    cor = np.array(atlas.pixels[:], dtype=np.float32).reshape(lado, lado, 4)[:, :, :3]
    if ao > 0:
        sc = bpy.context.scene
        if sc.world is None:
            sc.world = bpy.data.worlds.new('mundo')
        if ao_dist:
            sc.world.light_settings.distance = ao_dist
        _cycles(48)
        bpy.ops.object.bake(type='AO')
        occ = np.array(atlas.pixels[:], dtype=np.float32).reshape(lado, lado, 4)[:, :, 0]
        cor = cor * (1 - ao * (1 - np.clip(occ, 0, 1)))[:, :, None]
    cor = np.clip(cor, 0, 1)
    srgb = np.where(cor <= 0.0031308, cor * 12.92, 1.055 * np.power(cor, 1 / 2.4) - 0.055)
    bpy.data.images.remove(atlas)
    bpy.data.images.remove(mudo)
    return srgb


def gravar(srgb, base):
    """Grava o atlas e devolve (data URI, extensão, bytes). base = caminho sem extensão (cópia para conferir)."""
    lado = srgb.shape[0]
    img = bpy.data.images.new('saida', lado, lado, alpha=False)
    rgba = np.ones((lado, lado, 4), dtype=np.float32)
    rgba[:, :, :3] = srgb
    img.pixels.foreach_set(rgba.ravel())
    tmp = tempfile.mkdtemp(prefix='rlvtex')
    png = os.path.join(tmp, 'a.png')
    img.filepath_raw = png
    img.file_format = 'PNG'
    img.save()
    dados, ext = None, 'png'
    cwebp = shutil.which('cwebp') or ('/opt/homebrew/bin/cwebp' if os.path.exists('/opt/homebrew/bin/cwebp') else None)
    webp = os.path.join(tmp, 'a.webp')
    try:
        if cwebp:
            subprocess.run([cwebp, '-quiet', '-q', str(QUALIDADE), '-m', '6', '-sharp_yuv', png, '-o', webp], check=True)
        else:
            img.filepath_raw = webp
            img.file_format = 'WEBP'
            img.save(quality=QUALIDADE)
        with open(webp, 'rb') as f:
            dados, ext = f.read(), 'webp'
    except Exception as err:  # sem WebP: PNG
        print(f'[relevo] WebP falhou ({err}); gravando PNG')
    if dados is None:
        with open(png, 'rb') as f:
            dados = f.read()
    bpy.data.images.remove(img)
    if base:
        os.makedirs(os.path.dirname(base), exist_ok=True)
        with open(f'{base}.{ext}', 'wb') as f:
            f.write(dados)
    shutil.rmtree(tmp, ignore_errors=True)
    mime = 'image/webp' if ext == 'webp' else 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(dados).decode('ascii'), ext, len(dados)


def media(srgb, uvs):
    """Cor média (0..255) amostrada nos UV dos vértices do corpo (o fundo vazio do atlas não entra)."""
    if not uvs:
        return [200, 200, 200]
    lado = srgb.shape[0]
    a = np.array(uvs, dtype=np.float32)
    x = np.clip((a[:, 0] * lado).astype(int), 0, lado - 1)
    y = np.clip((a[:, 1] * lado).astype(int), 0, lado - 1)
    return [int(round(float(c) * 255)) for c in srgb[y, x].mean(axis=0)]


def previa_material(obs, uri_arquivo):
    """Troca os materiais do corpo por Principled fosco com o atlas assado (prévia mostra o que o jogo recebe)."""
    img = bpy.data.images.load(uri_arquivo)
    m = bpy.data.materials.new('previa')
    m.use_nodes = True
    nt = m.node_tree
    pb = nt.nodes['Principled BSDF']
    pb.inputs['Roughness'].default_value = 0.85
    pb.inputs['Specular IOR Level'].default_value = 0.15
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image = img
    tx.interpolation = 'Linear'
    nt.links.new(tx.outputs['Color'], pb.inputs['Base Color'])
    for o in obs:
        for i, mm in enumerate(o.data.materials):
            if not _e_luz(mm):
                o.data.materials[i] = m
