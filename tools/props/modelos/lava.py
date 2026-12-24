# Forja de Lava: lingote incandescente, bloco de basalto e âncora de forja (elos de corrente).
import math

import bmesh
from mathutils import Vector

from comum import U, _obj, caixa, mat, mat_emissao, mat_veios, prop, toro, tronco


@prop('lavaIngot')
def lingote(w, h):
    ferro = mat_veios('lingote', '#46383a', '#ff5a1c', forca=2.2, escala=0.06, largura=0.022, rug=0.42, metal=0.85)
    brasa = mat_emissao('brasa', '#ff5a14', 1.6)
    quente = mat_emissao('quente', '#ffc05a', 1.7)
    # lingote de seção trapezoidal, ainda vermelho por dentro: a faixa acesa na frente e a marca no topo
    tronco('lingote', 48, 30, 36, 20, 31, z=0, material=ferro, chanfro=1.2, seg=3)
    caixa('faixa', 30, 7, 1.0, y=-12.6, z=17, material=brasa, chanfro=0)
    caixa('fio', 24, 1.0, 1.0, y=-13.2, z=20, material=quente, chanfro=0)
    return {'pega': [0, -30], 'brilhos': [{'x': 0, 'y': -20, 'r': 18, 'rgb': [255, 112, 36], 'a': 0.42, 'f': 6}]}


@prop('lavaBasalt')
def basalto(w, h):
    pedra = mat_veios('basalto', '#383034', '#ff5014', forca=2.4, escala=0.055, largura=0.024, rug=0.72, relevo=0.6)
    # coluna hexagonal de basalto, partida em diagonal no topo
    bm = bmesh.new()
    r = 24.5
    topo = lambda x: 44 - (x + r) / (2 * r) * 8 + 2.5 * math.sin(x * 0.4)
    baixo, cima = [], []
    for i in range(6):
        a = math.pi / 6 * 0 + i * math.pi / 3
        x, y = r * math.cos(a), r * 0.86 * math.sin(a)
        baixo.append(bm.verts.new(Vector((x, y, 0)) * U))
        cima.append(bm.verts.new(Vector((x, y, topo(x))) * U))
    bm.faces.new(list(reversed(baixo)))
    bm.faces.new(cima)
    for i in range(6):
        k = (i + 1) % 6
        bm.faces.new((baixo[i], baixo[k], cima[k], cima[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _obj('coluna', bm, pedra, chanfro=1.2, seg=2)
    return {'pega': [0, -40], 'brilhos': [{'x': 0, 'y': -18, 'r': 16, 'rgb': [255, 106, 40], 'a': 0.3, 'f': 4}]}


@prop('lavaChain')
def corrente(w, h):
    ferro = mat_veios('ferro_forjado', '#6c6268', '#ff5a1c', forca=1.4, escala=0.08, largura=0.018, rug=0.42, metal=0.9, relevo=0.25)
    # dois elos grossos de corrente de forja, um de frente e outro meio de lado, encaixados
    a = toro('elo1', 14.5, 3.0, x=-8, z=17.5, eixo='y', material=ferro, esc=(0.66, 1.0), seg=14)
    b = toro('elo2', 14.5, 3.0, x=9, z=34, eixo='y', material=ferro, esc=(0.66, 1.0), seg=14)
    from comum import girar
    girar(a, 'y', -17, (-8, 0, 17.5))
    girar(b, 'z', 55, (9, 0, 34))
    girar(b, 'y', 17, (9, 0, 34))
    return {'pega': [9, -46], 'brilhos': []}
