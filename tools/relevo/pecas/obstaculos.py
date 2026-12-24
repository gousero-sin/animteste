# Peças 3D dos obstáculos sólidos (src/engine/obstaculos.js): barricada de caixotes (Beco, Mercado, Quebra-Mar),
# coluna de pedra (Santuário, Templo), mureta com neve (Templo) e rocha baixa de coral (Recife). Cada obstáculo que muda
# de estado tem uma peça por estado: inteiro, rachado e destroços/tombado (o jogo troca a peça pelo estado da simulação).
# A Necrópole usa o obelisco que já existe (tools/relevo/pecas/mar.py: obelisco, obeliscoToco, obeliscoTombado).
# Unidades do jogo (lutador ≈ 230 de altura), pé em z = 0, câmera em -y. Malhas enxutas e atlas 128: o pacote
# (assets/relevo/modelos.js) tem teto para todas as fases.
import math
import random

import materiais as M
from comum import caixa, cilindro, esfera, girar, mat, mover, prisma, rocha, torno, toro, tubo
from pecas._formas import elipsoide
from registro import peca


# ---------------------------------------------------------------- materiais

def tabua(nome='tabua', cor='#9a6a3e'):
    return M.madeira(nome, cor, veio='x', escala=1.6, desgaste=0.55)


def tabua_v(nome='tabua_v', cor='#8a5c34'):
    return M.madeira(nome, cor, veio='z', escala=1.6, desgaste=0.55)


def ferragem():
    return M.ferro('ferragem', '#34363c', quanto=0.6, escorrido=0.3)


def fenda():
    # o fundo de uma rachadura: quase preto, sem brilho (a tinta do contorno também pega nele)
    return mat('fenda', '#1a1612', rug=0.95)


# ---------------------------------------------------------------- caixotes

def _caixote(p, w, h, d, x=0.0, y=0.0, z=0.0, giro=0.0, tomb=0.0, falta=(), parte=False, mats=None):
    """Caixote de ripas: miolo, três ripas na frente e atrás, quatro montantes, travessas, a diagonal na frente e
    cantoneiras de ferro. falta = ripas da frente que saíram (rachado), parte = a diagonal quebrada no meio.
    giro gira em volta do eixo vertical, tomb inclina para o lado (graus)."""
    tb, tv, fe = mats
    obs = []
    obs.append(caixa(f'{p}_miolo', w - 5, h - 5, d - 5, x, y, z + 2.5, material=tv, chanfro=0))
    n, gap = 3, 2.2
    hs = (h - 10 - gap * (n - 1)) / n
    # ripas só na frente (as de trás nunca aparecem para a câmera); travessas na frente e atrás
    yy = -d / 2 + 1.5
    for i in range(n):
        if i in falta:
            continue
        obs.append(caixa(f'{p}_ripa{i}', w - 10, hs, 3, x, y + yy, z + 5 + i * (hs + gap), material=tb, chanfro=0))
    for k, yv in enumerate((yy * 1.04, -yy * 1.04)):
        for zz in (0, h - 5):
            obs.append(caixa(f'{p}_trav{k}{zz}', w, 5, 4, x, y + yv, z + zz, material=tv, chanfro=0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            obs.append(caixa(f'{p}_mont{sx}{sy}', 5.5, h, 5.5, x + sx * (w / 2 - 2.75), y + sy * (d / 2 - 2.75), z, material=tv, chanfro=0.5, seg=1))
            if sy < 0:
                for zz in (0, h - 9):
                    obs.append(caixa(f'{p}_cant{sx}{zz}', 9, 9, 1.2, x + sx * (w / 2 - 4.5), y - d / 2 - 1.6, z + zz, material=fe, chanfro=0))
    # diagonal da frente (canto de baixo à esquerda até o de cima à direita)
    ang = math.degrees(math.atan2(h - 10, w - 10))
    L = math.hypot(w - 10, h - 10)
    if parte:
        a = caixa(f'{p}_diagA', L * 0.46, 5, 3, x, y - d / 2 - 2.2, z + h / 2 - 2.5, material=tb, chanfro=0.4, seg=1)
        mover(a, dx=-L * 0.27)
        girar(a, 'y', -ang, (x, y, z + h / 2))
        b = caixa(f'{p}_diagB', L * 0.38, 5, 3, x, y - d / 2 - 2.2, z + h / 2 - 2.5, material=tb, chanfro=0.4, seg=1)
        mover(b, dx=L * 0.3)
        girar(b, 'y', -ang - 14, (x, y, z + h / 2))
        obs += [a, b]
    else:
        g = caixa(f'{p}_diag', L, 5, 3, x, y - d / 2 - 2.2, z + h / 2 - 2.5, material=tb, chanfro=0.4, seg=1)
        girar(g, 'y', -ang, (x, y, z + h / 2))
        obs.append(g)
    for ob in obs:
        if tomb:
            girar(ob, 'y', tomb, (x + (w / 2 if tomb > 0 else -w / 2), y, z))
        if giro:
            girar(ob, 'z', giro, (x, y, z))
    return obs


def _mats_caixote(sufixo='', clara='#a8744a', escura='#7c5232'):
    return tabua('tabua' + sufixo, clara), tabua_v('tabua_v' + sufixo, escura), ferragem()


def _corda(p, pts, mt):
    for i in range(len(pts) - 1):
        tubo(f'{p}{i}', pts[i], pts[i + 1], 1.6, material=mt, lados=6, tampa=False)


@peca('barricada', tris=2400, tex=128, ao=0.55)
def barricada():
    """Barricada de caixotes inteira (70 de largura e 130 de altura na luta): caixote grande embaixo, um médio
    girado em cima e um pequeno no topo, tábua escorada na frente e corda amarrando a pilha."""
    mats = _mats_caixote()
    corda = M.corda('corda', '#b89a68')
    _caixote('a', 74, 62, 62, x=-2, mats=mats)
    _caixote('b', 56, 44, 50, x=5, z=62, giro=9, mats=mats)
    _caixote('c', 36, 28, 36, x=-8, z=106, giro=-14, mats=mats)
    t = caixa('escora', 10, 120, 4, x=30, y=-40, z=0, material=mats[1], chanfro=0)
    girar(t, 'y', 16, (30, -40, 0))
    _corda('corda', [(-38, -33, 56), (0, -36, 60), (38, -33, 54), (38, 33, 54), (-38, 33, 56), (-38, -33, 56)], corda)
    return {'tris': 2400}


@peca('barricada-rachada', tris=2400, tex=128, ao=0.6)
def barricada_rachada():
    """A mesma pilha depois de dois golpes: ripas da frente arrancadas (o miolo escuro aparece), a diagonal partida,
    o caixote do meio escorregado e torto, o pequeno caído para trás, a escora no chão e a corda frouxa."""
    mats = _mats_caixote()
    corda = M.corda('corda', '#b89a68')
    _caixote('a', 74, 62, 62, x=-2, falta=(1,), parte=True, mats=mats)
    _caixote('b', 56, 44, 50, x=12, z=62, giro=22, tomb=-7, falta=(0, 2), mats=mats)
    _caixote('c', 36, 28, 36, x=-20, y=10, z=96, giro=-35, tomb=18, mats=mats)
    t = caixa('escora', 9, 120, 3.5, x=10, y=-46, z=1.8, material=mats[0], chanfro=0.5, seg=1)
    girar(t, 'y', 84, (10, -46, 1.8))
    for i, (px, pz, a) in enumerate(((-30, 4, 10), (26, 3, -24))):
        r = caixa(f'lasca{i}', 30, 4, 3, x=px, y=-50, z=pz, material=mats[0], chanfro=0.3, seg=1)
        girar(r, 'z', a, (px, -50, pz))
    _corda('corda', [(-38, -33, 56), (-10, -38, 40), (20, -42, 34), (38, -33, 50)], corda)
    return {'tris': 2400}


@peca('barricada-destrocos', tris=1100, tex=128, ao=0.6)
def barricada_destrocos():
    """O que sobra da barricada no chão: o caixote de baixo arrebentado e aberto, tábuas e ripas espalhadas e
    tortas, a tampa caída e um pedaço de corda. Baixo (até 40) para não esconder os pés de quem passa."""
    tb, tv, fe = _mats_caixote()
    corda = M.corda('corda', '#b89a68')
    caixa('fundo', 66, 6, 56, x=-4, z=0, material=tv, chanfro=0.4, seg=1)
    for sx in (-1, 1):
        caixa(f'lado{sx}', 4, 26, 54, x=-4 + sx * 31, z=3, material=tv, chanfro=0.4, seg=1)
    tras = caixa('tras', 64, 34, 4, x=-4, y=26, z=3, material=tb, chanfro=0.4, seg=1)
    girar(tras, 'x', -12, (-4, 26, 3))
    rng = random.Random(7)
    for i in range(9):
        L = rng.uniform(34, 62)
        px, py = rng.uniform(-80, 80), rng.uniform(-44, 30)
        r = caixa(f'ripa{i}', L, 3.2, 9 if i % 2 else 7, x=px, y=py, z=1.6 + (i % 3) * 3.2, material=tb if i % 3 else tv, chanfro=0.3, seg=1)
        girar(r, 'z', rng.uniform(-70, 70), (px, py, 0))
        girar(r, 'x', rng.uniform(-8, 8), (px, py, 0))
    tampa = caixa('tampa', 50, 4, 46, x=46, y=6, z=0, material=tv, chanfro=0.4, seg=1)
    girar(tampa, 'y', -24, (22, 6, 0))
    for i in range(3):
        caixa(f'tampa_ripa{i}', 3, 4.6, 44, x=32 + i * 14, y=6, z=4 + i * 6.2, material=tb, chanfro=0.3, seg=1)
    c = caixa('cant', 9, 9, 1.2, x=-30, y=-48, z=0.6, material=fe, chanfro=0.2, seg=1)
    girar(c, 'x', 90, (-30, -48, 0.6))
    _corda('corda', [(-60, -40, 1.5), (-30, -54, 1.5), (0, -48, 1.5), (16, -58, 1.5)], corda)
    return {'tris': 1100}


# ---------------------------------------------------------------- coluna

COL_H = 400
COL_R = 24


def _mats_coluna():
    pedra = M.pedra('marmore', '#d8d0c0', escura='#a89c86', salpico=0.25)
    pedra2 = M.pedra('marmore_base', '#c4baa6', escura='#968a74', salpico=0.35)
    return pedra, pedra2


def _fuste(p, z0, z1, r0, r1, mt, lados=16, ondas=(16, 1.1), fase=0.0):
    """Um tambor do fuste com caneluras e a junta chanfrada nas pontas."""
    perfil = [(r0 - 1.6, z0), (r0, z0 + 2), (r1, z1 - 2), (r1 - 1.6, z1)]
    return torno(p, perfil, lados=lados, material=mt, suave=True, angulo=30, ondas=ondas, fase=fase)


def _base_coluna(pedra2, pedra):
    caixa('plinto', 76, 22, 76, material=pedra2, chanfro=1.6, seg=1)
    torno('toro_base', [(0, 22), (34, 22), (36, 28), (34, 34), (30, 36), (28, 40), (0, 40)], lados=20, material=pedra, angulo=50)


def _capitel(pedra, pedra2, z, inteiro=True):
    torno('colarinho', [(0, z), (23, z), (25, z + 4), (23, z + 8), (0, z + 8)], lados=20, material=pedra, angulo=50)
    torno('equino', [(0, z + 8), (24, z + 8), (33, z + 18), (36, z + 26), (0, z + 26)], lados=20, material=pedra, angulo=50)
    if inteiro:
        caixa('abaco', 76, 16, 76, z=z + 26, material=pedra2, chanfro=1.4, seg=1)
    else:
        # o ábaco com um canto arrancado (o da frente à direita)
        prisma('abaco', [(-38, z + 26), (22, z + 26), (38, z + 34), (38, z + 42), (-38, z + 42)], 76, material=pedra2, chanfro=1.2, seg=1)


@peca('coluna', tris=1500, tex=128, ao=0.5)
def coluna():
    """Coluna de pedra inteira (400 de altura na luta): plinto, toro da base, fuste de quatro tambores com caneluras e
    leve êntase, colarinho, equino e ábaco. Pedra clara (o jogo tinge por cenário: mármore quente no Santuário,
    pedra fria com neve no Templo)."""
    pedra, pedra2 = _mats_coluna()
    _base_coluna(pedra2, pedra)
    zs = [40, 122, 204, 286, 358]
    for i in range(4):
        r0 = COL_R - i * 0.9
        _fuste(f'tambor{i}', zs[i], zs[i + 1], r0, r0 - 0.9, pedra)
    _capitel(pedra, pedra2, 358)
    return {'tris': 1500}


@peca('coluna-rachada', tris=1700, tex=128, ao=0.6)
def coluna_rachada():
    """A coluna depois de dois quiques: o tambor do meio deslocado e torto, uma fenda escura em zigue-zague subindo
    pela frente, lascas faltando na junta (o vão mostra o fundo escuro), o ábaco com o canto arrancado e cascalho no
    pé."""
    pedra, pedra2 = _mats_coluna()
    fd = fenda()
    _base_coluna(pedra2, pedra)
    zs = [40, 122, 204, 286, 358]
    for i in range(4):
        r0 = COL_R - i * 0.9
        t = _fuste(f'tambor{i}', zs[i], zs[i + 1], r0, r0 - 0.9, pedra, fase=0.12 * i)
        if i == 1:
            mover(t, dx=3.5)
            girar(t, 'y', 2.2, (0, 0, zs[i]))
        if i == 2:
            mover(t, dx=-2.0)
            girar(t, 'y', -1.4, (0, 0, zs[i]))
    # a fenda: lâminas escuras finas encaixadas na frente do fuste, em zigue-zague
    pts = [(-4, 60), (6, 110), (-3, 150), (8, 205), (1, 250), (10, 300), (4, 340)]
    for i in range(len(pts) - 1):
        (x0, z0), (x1, z1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, z1 - z0)
        b = caixa(f'fenda{i}', 2.6, L, 4, x=(x0 + x1) / 2, y=-COL_R + 1.2, z=(z0 + z1) / 2 - L / 2, material=fd, chanfro=0)
        girar(b, 'y', math.degrees(math.atan2(x1 - x0, z1 - z0)), ((x0 + x1) / 2, -COL_R, (z0 + z1) / 2))
    # vãos de lasca nas juntas
    for i, (zz, a) in enumerate(((122, -0.5), (204, 0.9))):
        elipsoide(f'vao{i}', 9, 5, 5, x=math.cos(a - math.pi / 2) * (COL_R - 1) * 0.6, y=-COL_R + 2, z=zz, material=fd, seg=8)
    _capitel(pedra, pedra2, 358, inteiro=False)
    rng = random.Random(3)
    for i in range(6):
        c = rocha(f'cascalho{i}', rng.uniform(7, 14), rng.uniform(5, 9), rng.uniform(7, 12), semente=i + 2, material=pedra, sub=1)
        mover(c, dx=rng.uniform(-50, 50), dy=rng.uniform(-48, -38))
    return {'tris': 1700}


@peca('coluna-tombada', tris=1500, tex=128, ao=0.6)
def coluna_tombada():
    """A coluna caída para +x (o jogo espelha para o outro lado): o plinto e um toco do primeiro tambor quebrado de pé,
    os tambores deitados em fila com vãos e giros diferentes, o capitel no fim tombado de lado e pó de pedra. Ocupa de
    x = 0 a 380, baixa (até 60) como a faixa onde a coluna acerta quem está no chão."""
    pedra, pedra2 = _mats_coluna()
    fd = fenda()
    _base_coluna(pedra2, pedra)
    # toco: o primeiro tambor quebrado em bisel
    _fuste('toco', 40, 74, COL_R, COL_R - 0.3, pedra)
    prisma('quebra', [(-COL_R, 74), (COL_R, 62), (COL_R, 66), (-COL_R, 80)], COL_R * 2 - 2, material=pedra, chanfro=0.6, seg=1)
    x = 60
    for i, (L, gap, rot) in enumerate(((84, 8, 4), (80, 14, -9), (74, 10, 15))):
        r = COL_R - i * 0.9
        t = _fuste(f'deitado{i}', 0, L, r, r - 0.9, pedra, fase=0.3 * i)
        girar(t, 'y', 90)
        girar(t, 'x', rot)
        mover(t, dx=x, dz=r - 1.4)
        x += L + gap
    # capitel de lado no fim
    cap = torno('equino', [(0, 0), (24, 0), (33, 10), (36, 18), (0, 18)], lados=20, material=pedra, angulo=50)
    girar(cap, 'y', 90)
    mover(cap, dx=x + 4, dz=32)
    ab = caixa('abaco', 16, 70, 70, x=x + 30, z=0, material=pedra2, chanfro=1.4, seg=1)
    girar(ab, 'x', 12, (x + 30, 0, 35))
    elipsoide('lasca_escura', 10, 4, 6, x=x - 30, y=-COL_R + 3, z=20, material=fd, seg=8)
    rng = random.Random(11)
    for i in range(8):
        c = rocha(f'cascalho{i}', rng.uniform(8, 16), rng.uniform(5, 10), rng.uniform(8, 14), semente=i + 5, material=pedra, sub=1)
        mover(c, dx=rng.uniform(20, x + 40), dy=rng.uniform(-50, -34))
    return {'tris': 1500}


# ---------------------------------------------------------------- muro baixo

@peca('mureta', tris=900, tex=128, ao=0.55)
def mureta():
    """Mureta de pedra do lago congelado (86 de largura e 70 de altura na luta): duas fiadas de blocos desencontrados
    com argamassa funda, capa de pedra no alto e neve acumulada por cima escorrendo nas pontas."""
    pd = M.pedra('pedra_mureta', '#8c8a90', escura='#5e5c66', salpico=0.4, liquen='#7a8a74')
    capa = M.pedra('pedra_capa', '#a4a2a8', escura='#74727c', salpico=0.3)
    nv = M.neve('neve')
    caixa('argamassa', 84, 54, 34, z=0, material=mat('argamassa', '#4c4a50', rug=0.9), chanfro=0)
    for i, (x, w) in enumerate(((-30, 30), (1, 30), (31, 28))):
        caixa(f'bloco_b{i}', w - 1.6, 26, 38, x=x, z=0, material=pd, chanfro=1.8, seg=1)
    for i, (x, w) in enumerate(((-34, 22), (-11, 22), (12, 22), (34, 20))):
        caixa(f'bloco_c{i}', w - 1.6, 25, 37, x=x, z=27, material=pd, chanfro=1.8, seg=1)
    caixa('capa', 92, 9, 44, z=53, material=capa, chanfro=1.6, seg=1)
    elipsoide('neve', 46, 22, 5.5, z=61.5, material=nv, seg=14)
    elipsoide('neve2', 18, 16, 4, x=-18, y=2, z=64, material=nv, seg=10)
    for sx in (-1, 1):
        elipsoide(f'escorre{sx}', 7, 14, 9, x=sx * 44, z=56, material=nv, seg=8)
    return {'tris': 900}


@peca('rocha-baixa', tris=1100, tex=128, ao=0.6)
def rocha_baixa():
    """Rocha baixa do recife (96 de largura e 64 de altura na luta): basalto molhado com cracas, dois leques de coral
    e uma esponja, e a linha de alga escura no pé."""
    bs = M.basalto('basalto', '#3a3a42', polido=0.6)
    cr = M.coral('coral', '#e8766a', poros=0.6)
    cr2 = M.coral('coral_am', '#e8b84a', poros=0.5)
    alga = M.folhagem('alga', '#2f5a4e')
    rocha('rocha', 100, 62, 64, semente=4, ruido=0.2, material=bs, sub=2, base=0.22)
    rng = random.Random(5)
    for i in range(7):
        a = rng.uniform(-2.6, -0.5)
        esfera(f'craca{i}', rng.uniform(2.2, 3.6), x=math.cos(a) * rng.uniform(20, 44), y=-26 + rng.uniform(-4, 2), z=rng.uniform(10, 46), material=mat('craca', '#d8d2c2', rug=0.8), seg=6, achatar=0.6)
    # coral de galhos (chifre de veado): tronco curto, galhos abrindo e pontas engrossadas
    for i, (x, z, k, mt) in enumerate(((-24, 46, 1.0, cr), (24, 48, 0.8, cr2))):
        base = (x, -4, z)
        for j, (dx, dz) in enumerate(((-14, 20), (-4, 28), (8, 24), (16, 14))):
            meio = (x + dx * 0.5 * k, -6, z + dz * 0.55 * k)
            ponta = (x + dx * k, -8 + (j % 2) * 4, z + dz * k)
            tubo(f'galho{i}{j}', base, meio, 2.6 * k, 1.9 * k, material=mt, lados=6)
            tubo(f'ramo{i}{j}', meio, ponta, 1.9 * k, 1.3 * k, material=mt, lados=6)
            esfera(f'ponta{i}{j}', 1.9 * k, x=ponta[0], y=ponta[1], z=ponta[2], material=mt, seg=6)
    elipsoide('esponja', 7, 6, 9, x=40, y=-18, z=34, material=cr2, seg=8)
    # alga: fitas finas subindo do pé, curvadas pela correnteza
    for i in range(6):
        x = -42 + i * 17
        tubo(f'alga{i}a', (x, -30, 0), (x + 3, -32, 14), 1.8, 1.4, material=alga, lados=5)
        tubo(f'alga{i}b', (x + 3, -32, 14), (x + 9, -33, 24 + (i % 3) * 5), 1.4, 0.5, material=alga, lados=5)
    return {'tris': 1100}
