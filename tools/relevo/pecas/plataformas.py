# Peças 3D da fase 5 (plataformas de mão única e beirada; simulação em src/engine/plataformas.js): o beiral alto dos
# Telhados montado em módulos pelo src/fx/relevo-plataformas.js — telhas vitrificadas amarelas com testeiras e
# goteiras na beira, a ponta do beiral virada para cima com a cumeeira lateral e o sininho, a viga de laca vermelha
# com friso de ouro e painéis pintados, a mão-francesa de madeira e o esteio de laca sobre a base de pedra.
# Unidades do jogo (lutador ≈ 230), x direita, y para o fundo (−y é a frente, para a câmera), z para cima.
# O TOPO DAS TELHAS É z = 0: é onde o pé pisa, o mesmo y do topo da simulação (o jogo põe a peça no y do topo).
import math

from comum import caixa, cilindro, girar, mover, prisma, torno, tubo
from registro import peca
from pecas._formas import chanfrar
import materiais as M

MOD = 110        # largura de um módulo de telhas e de viga (o beiral dos Telhados tem 3)
PASSO = 11       # distância entre as capas de telha
FUNDO = 38       # meia profundidade do telhado (a frente fica em y = −FUNDO)
R_CAPA = 4.6     # raio da capa (telha de cima, meia-cana): o alto dela é z = 0


def _telha():
    return M.ceramica('telha', '#e2a428', craquele=0.28)


def _capas(xs, y0, y1, z0=0.0, tel=None, testeira=None, gota=None, ponta_frente=True, ponta_fundo=False, emendas=1):
    """Capas de telha (meias-canas ao longo de y) com o alto em z0, de y0 a y1, nas posições xs; na frente de cada
    capa a testeira redonda (瓦当) e, entre duas, a goteira triangular (滴水)."""
    zc = z0 - R_CAPA
    n = 0
    for i, x in enumerate(xs):
        cilindro(f'capa{i}', R_CAPA, y1 - y0, x=x, y=(y0 + y1) / 2, z=zc, eixo='y', lados=8, material=tel, chanfro=0)
        # emendas: cada capa é uma fiada de telhas sobrepostas (o rebordo de uma sobre a outra)
        for k in range(1, emendas + 1):
            yk = y0 + (y1 - y0) * k / (emendas + 1)
            cilindro(f'emenda{i}_{k}', R_CAPA + 0.45, 1.4, x=x, y=yk, z=zc, eixo='y', lados=8, material=tel, chanfro=0)
        for lado, yy in ((ponta_frente, y0), (ponta_fundo, y1)):
            if not lado:
                continue
            s = -1 if yy == y0 else 1
            cilindro(f'testeira{i}{s}', R_CAPA + 0.9, 2.2, x=x, y=yy + s * 1.1, z=zc, eixo='y', lados=8, material=testeira, chanfro=0)
        n += 1
    if gota:
        for i in range(len(xs) - 1):
            xm = (xs[i] + xs[i + 1]) / 2
            for lado, yy in ((ponta_frente, y0), (ponta_fundo, y1)):
                if lado:
                    s = -1 if yy == y0 else 1
                    prisma(f'gota{i}{s}', [(xm - 4.2, zc - 1.2), (xm + 4.2, zc - 1.2), (xm, zc - 8.5)], 1.6, y=yy + s * 0.8,
                           material=gota, chanfro=0, seg=1)
    return n


@peca('beiral-telhas', tris=2600, tex=256, ao=0.55)
def beiral_telhas():
    """Módulo de 110 do telhado do beiral (x de −55 a 55, y de −38 a 38): leito de argamassa, canais (telhas de baixo)
    e dez capas vitrificadas com o alto em z = 0 (onde se pisa), testeiras redondas e goteiras na frente, e a tábua
    de testeira pintada de verde-azulado embaixo da beira. Origem no topo, no meio do módulo."""
    tel = _telha()
    escura = M.ceramica('canal', '#b07420', craquele=0.2)
    testeira = M.ceramica('testeira', '#c8862a', craquele=0.15)
    argamassa = M.pedra('argamassa', '#8c7a66', salpico=0.4)
    tabua = M.laca('tabua', '#2c6e70', base='#1a2a2a', desgaste=0.35)
    caixa('leito', MOD, 8, 2 * FUNDO - 2, z=-14, material=argamassa, chanfro=0)
    xs = [-MOD / 2 + PASSO / 2 + PASSO * i for i in range(10)]
    for i, x in enumerate(xs):
        caixa(f'canal{i}', PASSO - 2 * R_CAPA + 3.2, 1.6, 2 * FUNDO - 2, x=x + PASSO / 2, z=-7.2, material=escura, chanfro=0)
    _capas(xs, -FUNDO, FUNDO, tel=tel, testeira=testeira, gota=testeira)
    caixa('tabua', MOD, 7, 3, y=-FUNDO + 4, z=-21, material=tabua, chanfro=0)
    return {'tris': 2600}


@peca('beiral-ponta', tris=1800, tex=128, ao=0.5)
def beiral_ponta():
    """Ponta esquerda do beiral (x de −46 a 0; o lado em x = 0 encosta no módulo de telhas): as capas sobem curvando
    para fora (a voluta do beiral chinês), a cumeeira lateral verde desce do alto da ponta,
    e um sininho de bronze pende da quina. Simétrica em y (o jogo a gira meia volta para a ponta direita). Origem no
    topo do módulo vizinho (z = 0) na junção."""
    tel = _telha()
    testeira = M.ceramica('testeira', '#c8862a', craquele=0.15)
    verde = M.ceramica('verde', '#3f8c66', craquele=0.3)
    argamassa = M.pedra('argamassa', '#8c7a66', salpico=0.4)
    bronze = M.bronze('bronze', '#b07c3c', quanto=0.6)
    tabua = M.laca('tabua', '#2c6e70', base='#1a2a2a', desgaste=0.35)
    # a curva da voluta: alto da capa em z = 0 na junção, ~15 na ponta
    lift = lambda x: 15 * (min(1.0, -x / 46.0)) ** 2
    xs = [-PASSO / 2 - PASSO * i for i in range(4)]
    for i, x in enumerate(xs):
        ang = math.degrees(math.atan2(lift(x - 2) - lift(x + 2), 4))
        c = cilindro(f'capa{i}', R_CAPA, 2 * FUNDO, x=x, y=0, z=lift(x) - R_CAPA, eixo='y', lados=8, material=tel, chanfro=0)
        girar(c, 'y', ang, centro=(x, 0, lift(x) - R_CAPA))
        for k in (0,):
            e = cilindro(f'emenda{i}{k}', R_CAPA + 0.45, 1.4, x=x, y=k, z=lift(x) - R_CAPA, eixo='y', lados=8,
                         material=tel, chanfro=0)
            girar(e, 'y', ang, centro=(x, 0, lift(x) - R_CAPA))
        for k in (-1, 1):
            cilindro(f'testeira{i}{k}', R_CAPA + 0.9, 2.2, x=x, y=k * (FUNDO + 1.1), z=lift(x) - R_CAPA, eixo='y', lados=8,
                     material=testeira, chanfro=0)
    # leito e tábua seguem a curva: perfis no plano x-z extrudados em y
    xp = [-46 + 46 * k / 8 for k in range(9)]
    topo = [(x, lift(x) - 6) for x in xp]
    prisma('leito', topo + [(x, z - 8) for x, z in reversed(topo)], 2 * FUNDO - 2, material=argamassa, chanfro=0, seg=1)
    for k in (-1, 1):
        prisma(f'tabua{k}', [(x, z - 9) for x, z in topo] + [(x, z - 16) for x, z in reversed(topo)], 3,
               y=k * (FUNDO - 4), material=tabua, chanfro=0, seg=1)
    # cumeeira lateral: um rolo verde que desce da ponta (−44, 24) até o meio da junção, com as figurinhas por cima
    tubo('cumeeira', (-42, 0, 19), (-2, 0, 5), 4.2, 4.8, material=verde, lados=8)
    # bico da ponta (a voluta em si): cone curto virado para cima e para fora
    tubo('bico', (-44, 0, 13), (-54, 0, 26), 5.0, 1.6, material=tel, lados=10)
    # sininho de bronze pendurado na quina (dos dois lados)
    for s in (-1, 1):
        tubo(f'fio{s}', (-42, s * (FUNDO - 2), 4), (-42, s * (FUNDO - 2), -10), 0.6, material=bronze, lados=5)
        torno(f'sino{s}', [(0, 0), (3.6, 0), (3.0, 3.5), (1.8, 7), (0, 7.4)], lados=8, x=-42, y=s * (FUNDO - 2), z=-17,
              material=bronze)
    return {'tris': 1800}


@peca('beiral-viga', tris=1100, tex=128, ao=0.5)
def beiral_viga():
    """Módulo de 110 da viga que segura o beiral (x de −55 a 55): viga de laca vermelha (z de −40 a −22), friso de
    ouro, três painéis pintados (verde-azulado, verde, azul) e as cabeças dos caibros (discos verde-azulados com miolo
    dourado) entre a viga e o telhado. Origem no topo das telhas (z = 0) no meio do módulo."""
    lac = M.laca('laca', '#a82e24', base='#3a1814', desgaste=0.45)
    ouro = M.ceramica('ouro', '#d8a83c', craquele=0.05)
    teal = M.laca('caibro', '#2c6e70', base='#1a2a2a', desgaste=0.3)
    paineis = [M.laca('painel0', '#2c7a74', desgaste=0.25), M.laca('painel1', '#3f8c56', desgaste=0.25),
               M.laca('painel2', '#2a4e8c', desgaste=0.25)]
    caixa('viga', MOD, 18, 14, y=-22, z=-40, material=lac, chanfro=0.8, seg=1)
    caixa('friso', MOD, 2.2, 1.2, y=-29.4, z=-26, material=ouro, chanfro=0)
    caixa('frisoB', MOD, 1.6, 1.2, y=-29.4, z=-38.6, material=ouro, chanfro=0)
    for i, x in enumerate((-34, 0, 34)):
        caixa(f'painel{i}', 28, 8, 0.8, x=x, y=-29.6, z=-35.6, material=paineis[i], chanfro=0)
    for i in range(10):
        x = -MOD / 2 + PASSO / 2 + PASSO * i
        cilindro(f'caibro{i}', 2.8, 22, x=x, y=-23, z=-17, eixo='y', lados=6, material=teal, chanfro=0)
        cilindro(f'olho{i}', 1.2, 0.8, x=x, y=-34.2, z=-17, eixo='y', lados=6, material=ouro, chanfro=0)
    return {'tris': 1100}


@peca('beiral-mao', tris=700, tex=128, ao=0.5)
def beiral_mao():
    """Mão-francesa de madeira (escora do beiral): tábua diagonal do esteio (x = 0, z = −80) até a viga (x = 58,
    z = −4), o bloco de apoio (斗) com friso de ouro no alto, o braço de nuvem (雀替) recortado logo abaixo da viga e o
    pino de bronze no pé. Origem na face de baixo da viga sobre o eixo do esteio (x = 0, z = 0); y = 0 no meio."""
    mad = M.madeira('madeira', '#7a4a24', veio='x', desgaste=0.45)
    lac = M.laca('laca', '#a82e24', base='#3a1814', desgaste=0.45)
    ouro = M.ceramica('ouro', '#d8a83c', craquele=0.05)
    bronze = M.bronze('bronze', '#b07c3c', quanto=0.5)
    ang = math.degrees(math.atan2(76, 58))
    L = math.hypot(58, 76)
    esc = caixa('escora', L + 6, 7, 8, x=(L + 6) / 2 - 3, z=-3.5, material=mad, chanfro=0.8)
    girar(esc, 'y', -ang)
    mover(esc, 0, 0, -80)
    caixa('dou', 16, 8, 12, x=56, z=-8, material=mad, chanfro=1.0)
    caixa('friso', 16.4, 1.6, 12.4, x=56, z=-3.2, material=ouro, chanfro=0.2)
    # braço de nuvem: silhueta recortada sob a viga, do esteio até 40
    nuvem = [(0, 0), (40, 0), (40, -3), (33, -5), (30, -9), (22, -10), (18, -14), (8, -15), (4, -20), (0, -21)]
    prisma('nuvem', nuvem, 6, material=lac, chanfro=0)
    cilindro('pino', 2.4, 10, x=0, y=0, z=-80, eixo='y', lados=8, material=bronze, chanfro=0)
    return {'tris': 700}


@peca('beiral-esteio', tris=500, tex=128, ao=0.5)
def beiral_esteio():
    """Esteio de laca vermelha, z de 0 a 200 (o jogo estica em z até a viga), sobre o tambor de pedra (raio 16, até
    z = 14), com a cinta de ouro e o capitel escuro no alto. Origem no chão, no eixo."""
    lac = M.laca('laca', '#a82e24', base='#3a1814', desgaste=0.5)
    ouro = M.ceramica('ouro', '#d8a83c', craquele=0.05)
    pedra = M.pedra('pedra', '#9a9284', salpico=0.5, liquen='#6f7a5a')
    torno('base', [(0, 0), (16, 0), (16.5, 3), (15, 10), (11, 14), (0, 14)], lados=16, material=pedra)
    chanfrar(caixa('fuste', 17, 186, 17, z=14, material=lac, chanfro=0), 1.6)
    caixa('cinta', 18.4, 3, 18.4, z=186, material=ouro, chanfro=0.3)
    caixa('capitel', 21, 8, 21, z=192, material=lac, chanfro=0.8)
    return {'tris': 500}
