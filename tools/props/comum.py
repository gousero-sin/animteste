# Biblioteca comum dos props de cenário no Blender (5.2, segundo plano: -b --factory-startup).
# Modela em unidades do mundo do jogo (1 unidade = U metros), monta luz por cenário, câmera ortográfica de lado
# com leve elevação, contorno de tinta interno (Freestyle) e renderiza os quadros de rotação no plano da tela.
# O contorno externo, o recorte e a compressão ficam em empacotar.py (Python do sistema, fora do Blender).
# Ver tools/props/LEIA.md.
import bpy
import bmesh
import json
import math
import os
import random
from mathutils import Matrix, Quaternion, Vector, noise

U = 0.1                 # metros do Blender por unidade do mundo do jogo
ELEVACAO = 12.0         # graus: a câmera olha um pouco de cima, como o chão dos cenários
PPU_RENDER = 6          # pixels por unidade do mundo no render bruto (2× o sprite final, para suavizar)
MARGEM = 5              # unidades do mundo de folga em volta do objeto no quadro bruto
ANGULOS = 4             # quadros de rotação no plano da tela (0°, 90°, 180°, 270°): luz certa no prop deitado
TINTA = '#141418'       # cor do contorno, igual a PRP_INK em src/fx/props.js
TRACO_INTERNO = 0.85    # espessura das linhas internas (Freestyle), em unidades do mundo


def lin(hexcor):
    """'#rrggbb' (sRGB) → tupla linear, que é o que os nós e as luzes esperam."""
    h = hexcor.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92)
    return tuple(out)


def v(x, y, z):
    """Vetor em unidades do mundo (x à direita da tela, y para o fundo, z para cima)."""
    return Vector((x * U, y * U, z * U))


# ---------------------------------------------------------------- cena

def limpar():
    """Apaga tudo o que um prop anterior deixou (objetos, malhas, materiais, luzes, imagens)."""
    for col in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights,
                bpy.data.cameras, bpy.data.worlds, bpy.data.images, bpy.data.node_groups,
                bpy.data.curves, bpy.data.linestyles):
        for item in list(col):
            try:
                col.remove(item)
            except Exception:
                pass


def _ligar(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def configurar_render(n_px):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.eevee.taa_render_samples = 48
    for nome, val in (('use_shadows', True), ('use_raytracing', True), ('shadow_ray_count', 2),
                      ('shadow_step_count', 8), ('use_fast_gi', True), ('shadow_resolution_scale', 1.0)):
        if hasattr(sc.eevee, nome):
            setattr(sc.eevee, nome, val)
    sc.render.film_transparent = True
    sc.render.resolution_x = n_px
    sc.render.resolution_y = n_px
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0
    sc.render.dither_intensity = 0.0


def configurar_tinta():
    """Linhas internas de nanquim (vincos, bordas entre materiais e silhuetas internas). O contorno de fora
    é feito em empacotar.py, com espessura exata, por dilatação do alfa."""
    sc = bpy.context.scene
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    fs = sc.view_layers[0].freestyle_settings
    fs.crease_angle = math.radians(128)
    fs.use_culling = False
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('tinta')
    ls.select_by_visibility = True
    ls.visibility = 'VISIBLE'
    ls.select_by_edge_types = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_material_boundary = True
    ls.select_edge_mark = True
    ls.select_contour = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new('tinta')
    st = ls.linestyle
    st.color = lin(TINTA)
    st.thickness = TRACO_INTERNO * PPU_RENDER
    st.thickness_position = 'CENTER'
    st.caps = 'ROUND'
    st.chaining = 'PLAIN'


# Luz por cenário: céu e chão do ambiente (reflexo dos metais), luz principal (de cima, à esquerda, pela frente),
# luz de recorte (de trás) e preenchimento. Cores tiradas das folhas de cada cenário em src/stages/.
LUZES = {
    'padrao':    dict(ceu='#cfd6e4', horiz='#8e8a86', chao='#3a3632', amb=0.55, chave='#fff3e2', kf=3.6, recorte='#b8ccff', rf=1.6, pre='#d8e0f0', pf=0.5),
    'temple':    dict(ceu='#dfe4f2', horiz='#a9aec4', chao='#4a4650', amb=0.6, chave='#fff1de', kf=3.4, recorte='#c9d4ff', rf=1.6, pre='#dfe6f6', pf=0.55),
    'storm':     dict(ceu='#b8c4cc', horiz='#76828a', chao='#2c3236', amb=0.6, chave='#e8f0f4', kf=2.9, recorte='#b4ecff', rf=2.0, pre='#c8d4dc', pf=0.5),
    'lava':      dict(ceu='#f0b088', horiz='#a8583a', chao='#ff7a30', amb=0.6, chave='#ffe2c4', kf=3.0, recorte='#ff8a3c', rf=2.6, pre='#ff9a5a', pf=0.7),
    'abismo':    dict(ceu='#e6dcf6', horiz='#a894cc', chao='#4a3a66', amb=0.62, chave='#fbf4ff', kf=3.2, recorte='#c49cff', rf=2.2, pre='#dccff4', pf=0.55),
    'beco':      dict(ceu='#e8e4de', horiz='#a8a29a', chao='#3c3a38', amb=0.6, chave='#fff6ea', kf=3.3, recorte='#ff9a8a', rf=1.4, pre='#e4e2dc', pf=0.5),
    'necropole': dict(ceu='#ffe2b0', horiz='#e0a860', chao='#9a6a38', amb=0.6, chave='#fff0d0', kf=3.6, recorte='#ffc864', rf=2.2, pre='#ffd8a0', pf=0.5),
    'acrecao':   dict(ceu='#ffc89a', horiz='#c8704a', chao='#3a2420', amb=0.55, chave='#ffe4c8', kf=3.2, recorte='#ffa45c', rf=2.6, pre='#e8b0a0', pf=0.5),
    'lunar':     dict(ceu='#1a1c24', horiz='#8c9098', chao='#c8ccd2', amb=0.55, chave='#ffffff', kf=4.0, recorte='#a8c4ff', rf=1.2, pre='#c8ccd6', pf=0.55),
    'recife':    dict(ceu='#a8c8e8', horiz='#5a7c9c', chao='#c8b890', amb=0.62, chave='#f4f8ff', kf=3.2, recorte='#9ae0ff', rf=1.8, pre='#c4d8ec', pf=0.55),
    'quebramar': dict(ceu='#a4b4cc', horiz='#6a7a90', chao='#3a404a', amb=0.6, chave='#fff0d8', kf=3.3, recorte='#ffd690', rf=1.6, pre='#c0cce0', pf=0.5),
    'conves':    dict(ceu='#9aaad0', horiz='#5a6890', chao='#5a4434', amb=0.6, chave='#ffe8c4', kf=3.3, recorte='#9cc0ff', rf=1.8, pre='#c4cce8', pf=0.5),
    'santuario': dict(ceu='#b4a0d4', horiz='#6a4c7c', chao='#3a2630', amb=0.58, chave='#fff0d4', kf=3.3, recorte='#ffcc70', rf=2.0, pre='#c8b4e0', pf=0.5),
    'lux':       dict(ceu='#a8a0d0', horiz='#5a4a7a', chao='#3a2a2a', amb=0.58, chave='#fff0d0', kf=3.4, recorte='#ffd27a', rf=2.0, pre='#c4bce4', pf=0.5),
}


def _sol(nome, de, cor, forca, angulo=10.0):
    """Sol vindo da direção `de` (vetor da cena para a luz)."""
    lt = bpy.data.lights.new(nome, 'SUN')
    lt.color = lin(cor)
    lt.energy = forca
    lt.angle = math.radians(angulo)
    if hasattr(lt, 'use_shadow'):
        lt.use_shadow = True
    ob = _ligar(bpy.data.objects.new(nome, lt))
    dirv = -Vector(de).normalized()
    ob.rotation_euler = dirv.to_track_quat('-Z', 'Y').to_euler()
    return ob


def configurar_luz(estagio):
    L = LUZES.get(estagio, LUZES['padrao'])
    sc = bpy.context.scene
    w = bpy.data.worlds.new('mundo')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mr.inputs['From Min'].default_value = -1.0
    mr.inputs['From Max'].default_value = 1.0
    cr = ramp.color_ramp
    cr.elements[0].position = 0.35
    cr.elements[0].color = (*lin(L['chao']), 1)
    cr.elements[1].position = 0.75
    cr.elements[1].color = (*lin(L['ceu']), 1)
    e = cr.elements.new(0.52)
    e.color = (*lin(L['horiz']), 1)
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = L['amb']
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    # principal: de cima, à esquerda e pela frente (o mesmo brilho no alto à esquerda das balas de canhão do canvas)
    _sol('chave', (-0.9, -1.0, 1.5), L['chave'], L['kf'], 12)
    # recorte: de trás e da direita, na cor do cenário
    _sol('recorte', (1.1, 1.3, 0.55), L['recorte'], L['rf'], 8)
    # preenchimento fraco, da direita e de baixo, para a sombra não virar mancha preta
    _sol('preench', (1.0, -0.8, -0.15), L['pre'], L['pf'], 30)


# ---------------------------------------------------------------- materiais

def _no(nt, tipo, **vals):
    n = nt.nodes.new(tipo)
    for k, val in vals.items():
        n.inputs[k].default_value = val
    return n


def mat(nome, cor, rug=0.5, metal=0.0, emis=None, emis_forca=0.0, transm=0.0, coat=0.0, ruido=0.0, escala=0.25,
        relevo=0.0, veio=None, veio_escala=0.18, cor2=None, alfa=1.0, spec=0.5):
    """Material Principled em unidades do mundo.
    ruido: variação de tom (0..1) por textura de ruído; relevo: força do relevo; veio: 'x' ou 'z' para tábuas de
    madeira (faixas na direção dada); cor2: segunda cor das manchas/veios; escala: frequência em 1/unidade do mundo."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    base = lin(cor)
    b.inputs['Base Color'].default_value = (*base, 1)
    b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if transm:
        b.inputs['Transmission Weight'].default_value = transm
    if coat:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = 0.08
    if emis:
        b.inputs['Emission Color'].default_value = (*lin(emis), 1)
        b.inputs['Emission Strength'].default_value = emis_forca
    if alfa < 1:
        b.inputs['Alpha'].default_value = alfa
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / U, 1 / U, 1 / U)   # coordenadas em unidades do mundo
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    c2 = lin(cor2) if cor2 else tuple(max(0.0, c * (1 - ruido)) for c in base)
    if veio:
        wv = _no(nt, 'ShaderNodeTexWave', Scale=veio_escala, Distortion=6.0, Detail=3.0)
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'Z' if veio == 'z' else 'X'
        nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.inputs['A'].default_value = (*base, 1)
        mix.inputs['B'].default_value = (*c2, 1)
        rp = nt.nodes.new('ShaderNodeMapRange')
        rp.inputs['From Min'].default_value = 0.35
        rp.inputs['From Max'].default_value = 1.0
        nt.links.new(wv.outputs['Fac'], rp.inputs['Value'])
        nt.links.new(rp.outputs['Result'], mix.inputs['Factor'])
        nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    elif ruido > 0:
        nz = _no(nt, 'ShaderNodeTexNoise', Scale=escala, Detail=4.0, Roughness=0.55)
        nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.inputs['A'].default_value = (*base, 1)
        mix.inputs['B'].default_value = (*c2, 1)
        rp = nt.nodes.new('ShaderNodeMapRange')
        rp.inputs['From Min'].default_value = 0.4
        rp.inputs['From Max'].default_value = 0.68
        nt.links.new(nz.outputs['Fac'], rp.inputs['Value'])
        nt.links.new(rp.outputs['Result'], mix.inputs['Factor'])
        nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    if relevo > 0:
        nz2 = _no(nt, 'ShaderNodeTexNoise', Scale=escala * 2.2, Detail=6.0, Roughness=0.6)
        nt.links.new(mp.outputs['Vector'], nz2.inputs['Vector'])
        bp = _no(nt, 'ShaderNodeBump', Strength=relevo, Distance=0.02)
        nt.links.new(nz2.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mat_veios(nome, cor, veio, forca=3.0, escala=0.14, largura=0.06, rug=0.6, metal=0.0, relevo=0.4):
    """Pedra ou metal escuro com veios em brasa (lava, meteorito, lingote): o ruído recortado vira rachadura que brilha."""
    m = mat(nome, cor, rug=rug, metal=metal, ruido=0.25, escala=escala * 1.5, relevo=relevo)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    mp = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeMapping'][0]
    nz = _no(nt, 'ShaderNodeTexNoise', Scale=escala, Detail=5.0, Roughness=0.5, Distortion=0.6)
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    rp = nt.nodes.new('ShaderNodeMapRange')
    rp.inputs['From Min'].default_value = 0.5 - largura
    rp.inputs['From Max'].default_value = 0.5
    rp2 = nt.nodes.new('ShaderNodeMapRange')
    rp2.inputs['From Min'].default_value = 0.5 + largura
    rp2.inputs['From Max'].default_value = 0.5
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MINIMUM'
    nt.links.new(nz.outputs['Fac'], rp.inputs['Value'])
    nt.links.new(nz.outputs['Fac'], rp2.inputs['Value'])
    nt.links.new(rp.outputs['Result'], mul.inputs[0])
    nt.links.new(rp2.outputs['Result'], mul.inputs[1])
    pot = nt.nodes.new('ShaderNodeMath')
    pot.operation = 'POWER'
    pot.inputs[1].default_value = 3.0
    nt.links.new(mul.outputs['Value'], pot.inputs[0])
    esc = nt.nodes.new('ShaderNodeMath')
    esc.operation = 'MULTIPLY'
    esc.inputs[1].default_value = forca
    nt.links.new(pot.outputs['Value'], esc.inputs[0])
    b.inputs['Emission Color'].default_value = (*lin(veio), 1)
    nt.links.new(esc.outputs['Value'], b.inputs['Emission Strength'])
    return m


def mat_emissao(nome, cor, forca=4.0):
    """Luz pura (chama, janela acesa, brasa): não recebe sombra."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*lin(cor), 1)
    em.inputs['Strength'].default_value = forca
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m


# ---------------------------------------------------------------- malhas (todas em unidades do mundo)

def _obj(nome, bm, material=None, suave=False, angulo=40.0, chanfro=0.0, seg=2):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    if suave:
        me.shade_smooth()
        if angulo:
            me.set_sharp_from_angle(angle=math.radians(angulo))
    else:
        me.shade_flat()
    ob = _ligar(bpy.data.objects.new(nome, me))
    if material:
        me.materials.append(material)
    if chanfro > 0:
        md = ob.modifiers.new('chanfro', 'BEVEL')
        md.width = chanfro * U
        md.segments = seg
        md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(35)
        if hasattr(md, 'harden_normals'):
            md.harden_normals = False
    return ob


def caixa(nome, w, h, d, x=0, y=0, z=0, material=None, chanfro=0.6, seg=2):
    """Caixa com a base em z (o centro em x, y)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for vt in bm.verts:
        vt.co = Vector((vt.co.x * w * U + x * U, vt.co.y * d * U + y * U, (vt.co.z + 0.5) * h * U + z * U))
    return _obj(nome, bm, material, chanfro=chanfro, seg=seg)


def _cortar(perfil, cortes):
    """Insere pontos interpolados no perfil nas alturas pedidas (bordas de faixas pintadas)."""
    out = [perfil[0]]
    for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
        lo, hi = sorted((z0, z1))
        meio = sorted((c for c in cortes if lo < c < hi), reverse=z1 < z0)
        for c in meio:
            t = (c - z0) / (z1 - z0)
            out.append((r0 + (r1 - r0) * t, c))
        out.append((r1, z1))
    return out


def torno(nome, perfil, lados=40, x=0, y=0, z=0, material=None, suave=True, angulo=40.0, tampa=(True, True), cortes=(),
          ondas=None, fase=0.0):
    """Sólido de revolução. perfil = [(raio, altura), ...] de baixo para cima, eixo vertical.
    cortes = alturas onde inserir anéis extras (para faixas de outro material terem faces próprias).
    ondas = (n, amplitude): n gomos em volta (chapa corrugada, aduelas de barril, caneluras de coluna)."""
    if cortes:
        perfil = _cortar(perfil, cortes)
    bm = bmesh.new()
    aneis = []
    for r, hz in perfil:
        anel = []
        for i in range(lados):
            a = 2 * math.pi * i / lados + fase
            rr = r + (ondas[1] * math.cos(ondas[0] * a) if ondas and r > 1e-4 else 0.0)
            anel.append(bm.verts.new(((x + rr * math.cos(a)) * U, (y + rr * math.sin(a)) * U, (z + hz) * U)))
        aneis.append(anel)
    for j in range(len(aneis) - 1):
        a0, a1 = aneis[j], aneis[j + 1]
        for i in range(lados):
            k = (i + 1) % lados
            bm.faces.new((a0[i], a0[k], a1[k], a1[i]))
    if tampa[0] and perfil[0][0] > 1e-4:
        bm.faces.new(list(reversed(aneis[0])))
    if tampa[1] and perfil[-1][0] > 1e-4:
        bm.faces.new(aneis[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=suave, angulo=angulo)


def cilindro(nome, r, h, x=0, y=0, z=0, eixo='z', lados=32, material=None, chanfro=0.4, r2=None):
    """Cilindro (ou tronco de cone com r2) com a base em z quando o eixo é vertical; nos eixos x/y fica centrado em (x, y, z)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=lados, radius1=r * U,
                          radius2=(r if r2 is None else r2) * U, depth=h * U)
    if eixo == 'z':
        bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((x * U, y * U, (z + h / 2) * U)))
    else:
        rot = Matrix.Rotation(math.radians(90), 4, 'Y' if eixo == 'x' else 'X')
        bmesh.ops.transform(bm, matrix=rot, verts=bm.verts)
        bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((x * U, y * U, z * U)))
    ob = _obj(nome, bm, material, suave=True, angulo=50, chanfro=chanfro)
    return ob


def tronco(nome, w0, d0, w1, d1, h, x=0, y=0, z=0, material=None, chanfro=0.5, seg=2, dx1=0.0):
    """Tronco de pirâmide de base retangular (w0 × d0 embaixo, w1 × d1 em cima), base em z. w1 = d1 = 0 vira pirâmide.
    dx1 desloca o topo em x (peça inclinada)."""
    bm = bmesh.new()
    base = [bm.verts.new(((x + sx * w0 / 2) * U, (y + sy * d0 / 2) * U, z * U)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    if w1 <= 0 and d1 <= 0:
        topo = bm.verts.new(((x + dx1) * U, y * U, (z + h) * U))
        bm.faces.new(list(reversed(base)))
        for i in range(4):
            bm.faces.new((base[i], base[(i + 1) % 4], topo))
    else:
        cima = [bm.verts.new(((x + dx1 + sx * w1 / 2) * U, (y + sy * d1 / 2) * U, (z + h) * U)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        bm.faces.new(list(reversed(base)))
        bm.faces.new(cima)
        for i in range(4):
            k = (i + 1) % 4
            bm.faces.new((base[i], base[k], cima[k], cima[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, chanfro=chanfro, seg=seg)


def tubo(nome, p0, p1, r0, r1=None, material=None, lados=16, tampa=True):
    """Cilindro (ou cone) entre dois pontos (x, y, z) em unidades do mundo: pernas, hastes, galhos, antenas."""
    a, b = Vector(p0), Vector(p1)
    eixo = b - a
    q = eixo.to_track_quat('Z', 'Y')
    r1 = r0 if r1 is None else r1
    bm = bmesh.new()
    aneis = []
    for t, r in ((0.0, r0), (1.0, r1)):
        anel = []
        for i in range(lados):
            ang = 2 * math.pi * i / lados
            p = a + eixo * t + q @ Vector((r * math.cos(ang), r * math.sin(ang), 0))
            anel.append(bm.verts.new(p * U))
        aneis.append(anel)
    for i in range(lados):
        k = (i + 1) % lados
        bm.faces.new((aneis[0][i], aneis[0][k], aneis[1][k], aneis[1][i]))
    if tampa:
        bm.faces.new(list(reversed(aneis[0])))
        if r1 > 1e-4:
            bm.faces.new(aneis[1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=True, angulo=50)


def girar(ob, eixo, graus, centro=(0, 0, 0)):
    """Gira a malha de um objeto em volta de um ponto (unidades do mundo). eixo: 'x', 'y', 'z' ou vetor."""
    c = Vector(centro) * U
    eix = {'x': 'X', 'y': 'Y', 'z': 'Z'}.get(eixo, eixo)
    R = Matrix.Rotation(math.radians(graus), 4, eix)
    M = Matrix.Translation(c) @ R @ Matrix.Translation(-c)
    ob.data.transform(M)
    ob.data.update()
    return ob


def mover(ob, dx=0, dy=0, dz=0):
    ob.data.transform(Matrix.Translation(Vector((dx, dy, dz)) * U))
    ob.data.update()
    return ob


def esfera(nome, r, x=0, y=0, z=0, material=None, seg=32, achatar=1.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r * U)
    for vt in bm.verts:
        vt.co.z *= achatar
    bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((x * U, y * U, z * U)))
    return _obj(nome, bm, material, suave=True, angulo=0)


def toro(nome, R, r, x=0, y=0, z=0, eixo='y', material=None, lados=40, seg=16, esc=(1.0, 1.0), arco=None):
    """Anel. eixo = normal do plano do anel ('y' fica de frente para a câmera). esc achata o anel (elos de corrente).
    arco = (a0, a1) em radianos faz só um pedaço (gancho da âncora)."""
    bm = bmesh.new()
    a0, a1 = arco if arco else (0.0, 2 * math.pi)
    fechado = arco is None
    n = lados if fechado else lados + 1
    aneis = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / (lados if fechado else lados)
        c = Vector((math.cos(a) * R * esc[0], math.sin(a) * R * esc[1], 0))
        nrm = Vector((math.cos(a), math.sin(a), 0))
        anel = []
        for j in range(seg):
            b = 2 * math.pi * j / seg
            p = c + nrm * (r * math.cos(b)) + Vector((0, 0, r * math.sin(b)))
            anel.append(p)
        aneis.append(anel)
    vs = [[bm.verts.new(p * U) for p in anel] for anel in aneis]
    for i in range(n if fechado else n - 1):
        A, B = vs[i], vs[(i + 1) % n]
        for j in range(seg):
            k = (j + 1) % seg
            bm.faces.new((A[j], B[j], B[k], A[k]))
    if not fechado:
        bm.faces.new(list(reversed(vs[0])))
        bm.faces.new(vs[-1])
    if eixo == 'y':
        bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.radians(90), 4, 'X'), verts=bm.verts)
    elif eixo == 'x':
        bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.radians(90), 4, 'Y'), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((x * U, y * U, z * U)))
    return _obj(nome, bm, material, suave=True, angulo=0)


def prisma(nome, pontos, d, y=0, material=None, chanfro=0.8, seg=2, cone=0.0):
    """Polígono no plano da tela (x, z) extrudado em profundidade d. cone > 0 estreita a face de trás e a da frente
    (dá volume de pedra lapidada sem perder a silhueta do canvas)."""
    bm = bmesh.new()
    frente = [bm.verts.new(((px * (1 - cone)) * U, (y - d / 2) * U, pz * U)) for px, pz in pontos]
    meio = [bm.verts.new((px * U, y * U, pz * U)) for px, pz in pontos] if cone else None
    tras = [bm.verts.new(((px * (1 - cone)) * U, (y + d / 2) * U, pz * U)) for px, pz in pontos]
    n = len(pontos)
    bm.faces.new(list(reversed(frente)))
    bm.faces.new(tras)
    camadas = [frente, meio, tras] if cone else [frente, tras]
    for c in range(len(camadas) - 1):
        A, B = camadas[c], camadas[c + 1]
        for i in range(n):
            k = (i + 1) % n
            bm.faces.new((A[i], A[k], B[k], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, chanfro=chanfro, seg=seg)


def rocha(nome, w, h, d, semente=1, ruido=0.22, material=None, sub=2, base=0.18):
    """Pedra facetada: icosfera deformada por ruído, base achatada (fica de pé no chão)."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    off = Vector((semente * 7.31, semente * 3.17, semente * 5.53))
    for vt in bm.verts:
        p = vt.co
        k = 1 + ruido * noise.noise(p * 1.6 + off) + ruido * 0.5 * noise.noise(p * 3.4 + off)
        vt.co = Vector((p.x * k * w / 2, p.y * k * d / 2, p.z * k * h / 2))
    zmin = min(vt.co.z for vt in bm.verts)
    corte = zmin + h * base
    for vt in bm.verts:
        if vt.co.z < corte:
            vt.co.z = corte
    zmin = min(vt.co.z for vt in bm.verts)
    zmax = max(vt.co.z for vt in bm.verts)
    xs = [vt.co.x for vt in bm.verts]
    kx = w / (max(xs) - min(xs))
    kz = h / (zmax - zmin)
    cx = (max(xs) + min(xs)) / 2
    for vt in bm.verts:
        vt.co = Vector(((vt.co.x - cx) * kx * U, vt.co.y * U, (vt.co.z - zmin) * kz * U))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)
    return _obj(nome, bm, material, suave=False)


def faixas(ob, lista):
    """Pinta faixas horizontais: lista = [(z0, z1, material), ...] em unidades do mundo (pelo centro de cada face).
    A borda entre materiais vira traço de tinta (Freestyle), como as listras do canvas."""
    me = ob.data
    for _, _, m in lista:
        if m.name not in [x.name for x in me.materials if x]:
            me.materials.append(m)
    idx = {m.name: i for i, m in enumerate(me.materials)}
    for p in me.polygons:
        z = p.center.z / U
        for z0, z1, m in lista:
            if z0 <= z <= z1:
                p.material_index = idx[m.name]


def pintar_se(ob, teste, material):
    """Troca o material das faces cujo centro (x, y, z em unidades do mundo) passa no teste."""
    me = ob.data
    if material.name not in [x.name for x in me.materials if x]:
        me.materials.append(material)
    i = [x.name for x in me.materials].index(material.name)
    for p in me.polygons:
        c = p.center / U
        if teste(c.x, c.y, c.z):
            p.material_index = i


def marcar_tudo(ob):
    """Marca todas as arestas para o Freestyle (peças pequenas que precisam de desenho de tinta inteiro)."""
    me = ob.data
    for e in me.edges:
        e.use_freestyle_mark = True


# ---------------------------------------------------------------- render

def _pivo(centro_z):
    pv = bpy.data.objects.new('pivo', None)
    _ligar(pv)
    pv.location = (0, 0, centro_z * U)
    pv.rotation_mode = 'QUATERNION'
    bpy.context.view_layer.update()
    for ob in bpy.context.scene.objects:
        if ob is pv or ob.type in ('LIGHT', 'CAMERA'):
            continue
        if ob.parent is None:
            ob.parent = pv
            ob.matrix_parent_inverse = pv.matrix_world.inverted()
    return pv


def _raio(centro):
    """Maior distância (em unidades do mundo) de um vértice ao centro de rotação, com modificadores aplicados."""
    dg = bpy.context.evaluated_depsgraph_get()
    r = 0.0
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH':
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        mw = ob.matrix_world
        for vt in me.vertices:
            r = max(r, ((mw @ vt.co) - centro).length)
        ev.to_mesh_clear()
    return r / U


def _caixa_mundo():
    """Extremos (x, z) do modelo em unidades do mundo, para conferir com w × h do catálogo."""
    dg = bpy.context.evaluated_depsgraph_get()
    xs, zs = [], []
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH':
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        for vt in me.vertices:
            p = ob.matrix_world @ vt.co
            xs.append(p.x / U)
            zs.append(p.z / U)
        ev.to_mesh_clear()
    return min(xs), max(xs), min(zs), max(zs)


def renderizar(kind, estagio, w, h, pasta, info):
    """Renderiza os quadros de rotação de um prop já modelado e grava <kind>_<k>.png + <kind>.json em `pasta`."""
    sc = bpy.context.scene
    x0, x1, z0, z1 = _caixa_mundo()
    centro_z = h / 2
    centro = Vector((0, 0, centro_z * U))
    pv = _pivo(centro_z)
    bpy.context.view_layer.update()
    raio = _raio(centro)
    n = int(math.ceil((2 * raio + 2 * MARGEM) * PPU_RENDER))
    n += n % 2
    configurar_render(n)
    configurar_tinta()
    configurar_luz(estagio)
    e = math.radians(ELEVACAO)
    cd = bpy.data.cameras.new('cam')
    cd.type = 'ORTHO'
    cd.ortho_scale = n / PPU_RENDER * U
    cd.clip_start = 0.01
    cd.clip_end = 100
    cam = _ligar(bpy.data.objects.new('cam', cd))
    dist = 20.0
    cam.location = centro + Vector((0, -dist * math.cos(e), dist * math.sin(e)))
    cam.rotation_euler = (math.radians(90) - e, 0, 0)
    sc.camera = cam
    olhar = Vector((0, math.cos(e), -math.sin(e)))   # direção da câmera para a cena
    os.makedirs(pasta, exist_ok=True)
    quadros = []
    for k in range(ANGULOS):
        ang = 2 * math.pi * k / ANGULOS
        # girar em torno do eixo de visão: na tela o objeto gira no sentido horário (o mesmo de ctx.rotate(+a))
        pv.rotation_quaternion = Quaternion(olhar, ang)
        bpy.context.view_layer.update()
        arq = os.path.join(pasta, f'{kind}_{k}.png')
        sc.render.filepath = arq
        bpy.ops.render.render(write_still=True)
        quadros.append({'arquivo': os.path.basename(arq), 'angulo': ang})
    meta = {
        'kind': kind, 'estagio': estagio, 'w': w, 'h': h, 'ppu': PPU_RENDER, 'n': n,
        'centro': [n / 2, n / 2], 'elevacao': ELEVACAO, 'quadros': quadros,
        'modelo': {'x0': round(x0, 2), 'x1': round(x1, 2), 'z0': round(z0, 2), 'z1': round(z1, 2)},
        'pega': info.get('pega', [0, -h * 0.6]), 'brilhos': info.get('brilhos', []),
    }
    with open(os.path.join(pasta, f'{kind}.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    return meta


# ---------------------------------------------------------------- registro dos modelos

MODELOS = {}


def prop(kind):
    """Decorador: registra a função que modela um prop. Ela recebe (w, h) do catálogo e devolve um dict opcional
    com 'pega' ([x, y] da mão, origem no pé, y negativo para cima) e 'brilhos' (pontos que pulsam no jogo)."""
    def reg(fn):
        MODELOS[kind] = fn
        return fn
    return reg


def semente(kind):
    random.seed(sum(ord(c) * (i + 1) for i, c in enumerate(kind)))
