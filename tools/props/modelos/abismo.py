# Abismo Violeta: cristal do abismo, turíbulo sombrio e fragmento de coluna.
import math

import bmesh
from mathutils import Vector, noise

from comum import U, _obj, caixa, esfera, girar, mat, mat_emissao, prop, rocha, torno, toro


def _cristal(nome, raio, altura, ponta, material, x=0, z=0, incl=0.0, giro=0.0):
    """Cristal hexagonal de ponta piramidal, inclinado `incl` graus para o lado."""
    ob = torno(nome, [(raio * 0.92, 0), (raio, altura * 0.12), (raio * 0.96, altura - ponta), (0, altura)], lados=6,
               material=material, suave=False, fase=math.radians(giro))
    girar(ob, 'y', incl)
    from comum import mover
    mover(ob, x, 0, z)
    return ob


@prop('abismoCrystal')
def cristal(w, h):
    roxo = mat('cristal', '#6a3ab8', rug=0.08, transm=0.55, emis='#a070ff', emis_forca=0.7, spec=0.8)
    claro = mat('cristal_claro', '#9a6ae0', rug=0.06, transm=0.5, emis='#c49cff', emis_forca=0.9, spec=0.8)
    base = mat('rocha', '#2e2838', rug=0.85, ruido=0.3, escala=0.2, relevo=0.5)
    rocha('base', 30, 8, 22, semente=2, ruido=0.25, material=base, sub=2, base=0.3)
    _cristal('principal', 10.5, 60, 15, roxo, x=-1, z=3, incl=-6, giro=8)
    _cristal('esquerdo', 6.5, 30, 9, claro, x=-9.5, z=2, incl=-19, giro=20)
    _cristal('direito', 5.5, 24, 7, claro, x=8.5, z=2, incl=15, giro=40)
    return {'pega': [0, -44], 'brilhos': [{'x': -1, 'y': -32, 'r': 18, 'rgb': [196, 142, 255], 'a': 0.35, 'f': 4}]}


@prop('abismoCenser')
def turibulo(w, h):
    metal = mat('estanho', '#7e6c96', rug=0.32, metal=0.9, ruido=0.18, escala=0.15, cor2='#66587e')
    escuro = mat('estanho_escuro', '#4a3c5e', rug=0.4, metal=0.85)
    luz = mat_emissao('chama', '#b070ff', 1.5)
    # pé, bojo com janelas acesas, tampa em cúpula pontuda e argola da corrente
    torno('pe', [(0, 0), (16, 0), (16, 2), (12.5, 5), (10, 14), (12, 18), (0, 18)], lados=48, material=escuro)
    torno('bojo', [(0, 17.6), (12.5, 17.6), (16.5, 24), (18, 30), (17, 35.5), (0, 35.5)], lados=48, material=metal)
    torno('tampa', [(0, 35), (18.4, 35), (18.4, 37), (15, 40), (9, 45), (3, 48.5), (1.2, 50), (0, 50.5)], lados=48, material=metal)
    for i, (ax, ry, rz) in enumerate([(0, 5.2, 28.5), (-38, 3.6, 28.5), (38, 3.6, 28.5)]):
        a = math.radians(ax - 90)
        rr = 17.4
        esfera(f'janela{i}', ry, x=rr * math.cos(a) * 0.98, y=rr * math.sin(a) * 0.98, z=rz, material=luz, seg=16, achatar=1.2)
    toro('argola', 2.4, 0.8, z=52.4, eixo='y', material=escuro)
    return {'pega': [0, -50], 'brilhos': [{'x': 0, 'y': -28, 'r': 15, 'rgb': [182, 118, 255], 'a': 0.45, 'f': 5}]}


@prop('abismoPillar')
def coluna(w, h):
    pedra = mat('pedra_violeta', '#4a4458', rug=0.8, ruido=0.3, escala=0.18, relevo=0.5, cor2='#363244')
    fratura = mat('fratura', '#6a6280', rug=0.95, relevo=0.8)
    caixa('plinto', 46, 7, 40, z=0, material=pedra, chanfro=1.0)
    # fuste canelado com o topo partido em lascas (ruído na altura de cada vértice do anel de cima)
    bm = bmesh.new()
    lados, r0, flutes = 64, 17.5, 16
    zs = [7, 20, 34]
    aneis = []
    for zi, z in enumerate(zs + ['topo']):
        anel = []
        for i in range(lados):
            a = 2 * math.pi * i / lados
            rr = r0 - 1.3 * max(0.0, math.cos(flutes * a)) ** 2
            if z == 'topo':
                zz = 46 + 6 * noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 0.3))) + 3.5 * math.cos(a + 0.6)
            else:
                zz = z
            anel.append(bm.verts.new(Vector((rr * math.cos(a), rr * math.sin(a), zz)) * U))
        aneis.append(anel)
    for j in range(len(aneis) - 1):
        for i in range(lados):
            k = (i + 1) % lados
            bm.faces.new((aneis[j][i], aneis[j][k], aneis[j + 1][k], aneis[j + 1][i]))
    centro = bm.verts.new(Vector((0, 0, 47)) * U)
    for i in range(lados):
        k = (i + 1) % lados
        bm.faces.new((aneis[-1][i], aneis[-1][k], centro))
    bm.faces.new(list(reversed(aneis[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _obj('fuste', bm, pedra, suave=True, angulo=35)
    from comum import pintar_se
    pintar_se(ob, lambda x, y, z: z > 40 and (x * x + y * y) < 16.5 ** 2, fratura)
    return {'pega': [0, -48], 'brilhos': []}
