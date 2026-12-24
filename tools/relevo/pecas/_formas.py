# Ajudantes de modelagem das peças do Relevo (unidades do jogo, como tools/props/comum.py). O nome começa com "_":
# o exportador não carrega este arquivo como grupo de peças.
import math

import bmesh
from mathutils import Matrix, Vector

from comum import U, _obj, esfera, torno


def chanfrar(ob, largura=1.0, seg=2, angulo=35):
    """Bisel nas quinas vivas (modificador; o exportador aplica). Quina chanfrada pega luz e tinta como pedra lavrada."""
    md = ob.modifiers.new('chanfro', 'BEVEL')
    md.width = largura * U
    md.segments = seg
    md.limit_method = 'ANGLE'
    md.angle_limit = math.radians(angulo)
    return ob


def elipsoide(nome, rx, ry, rz, x=0, y=0, z=0, material=None, seg=12, giro=0.0, incl=0.0):
    """Esfera esticada (rx, ry, rz), girada em z (graus) e inclinada em y (graus), centro em (x, y, z)."""
    ob = esfera(nome, 1.0, material=material, seg=seg)
    M = Matrix.Translation(Vector((x, y, z)) * U) @ Matrix.Rotation(math.radians(giro), 4, 'Z') @ \
        Matrix.Rotation(math.radians(incl), 4, 'Y') @ Matrix.Diagonal((rx, ry, rz, 1.0))
    ob.data.transform(M)
    ob.data.update()
    return ob


def apontar(ob, origem, direcao):
    """Leva uma malha feita em volta do eixo z (pé na origem) para começar em `origem` apontando para `direcao`."""
    d = Vector(direcao).normalized()
    R = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    ob.data.transform(Matrix.Translation(Vector(origem) * U) @ R)
    ob.data.update()
    return ob


def cone_eixo(nome, origem, direcao, comp, r0, r1, material=None, lados=16, ponta=2.5):
    """Tronco de cone de `origem` ao longo de `direcao` (perna de tetrápode, chifre), ponta chata chanfrada."""
    perfil = [(0, 0), (r0, 0), (r1, comp - ponta), (r1 - ponta, comp), (0, comp)]
    ob = torno(nome, perfil, lados=lados, material=material, suave=True, angulo=40)
    return apontar(ob, origem, direcao)


def caminho_tubo(nome, pontos, raios, material=None, lados=10, tampa=True):
    """Tubo liso por uma lista de pontos (cauda, galho torto, bigode), raio interpolado ponto a ponto."""
    bm = bmesh.new()
    P = [Vector(p) for p in pontos]
    aneis = []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        q = t.to_track_quat('Z', 'Y')
        r = raios[i]
        aneis.append([bm.verts.new((p + q @ Vector((r * math.cos(a), r * math.sin(a), 0))) * U)
                      for a in (math.tau * j / lados for j in range(lados))])
    for A, B in zip(aneis, aneis[1:]):
        for j in range(lados):
            k = (j + 1) % lados
            bm.faces.new((A[j], A[k], B[k], B[j]))
    if tampa:
        bm.faces.new(list(reversed(aneis[0])))
        bm.faces.new(aneis[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=True, angulo=0)
