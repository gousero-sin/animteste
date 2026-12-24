# Peças 3D dos cenários do oriente (Templo Nevado, Telhados, Mercado Noturno, Bambuzal).
# Unidades do mundo do jogo (lutador ≈ 230 de altura), pé em z = 0. Ver tools/relevo/exportar.py.
import math
import random

import bmesh
from mathutils import Matrix, Vector

import materiais as M
from comum import U, _obj, caixa, cilindro, esfera, girar, mat, mat_emissao, prisma, torno, toro, tubo
from pecas._formas import caminho_tubo, chanfrar, elipsoide
from registro import peca


@peca('kasugaToro', tris=2800, tex=256, ao=0.5)
def kasuga_toro():
    """Lanterna de pedra Kasuga: base sextavada em degraus, haste redonda com o anel do meio (fushi), prato com
    pétalas de lótus, caixa de fogo sextavada (janela da frente e de trás abertas com duas grades, painéis com a lua e
    o cervo em relevo), telhado de seis águas com as volutas (warabite) nas pontas e a joia sobre o lótus. Granito
    cinza com líquen nas frestas e neve no telhado."""
    pedra = M.pedra('pedra', '#a9abb2', liquen='#7d8a68')
    sombra = M.pedra('pedra2', '#8f9199', liquen='#6e7b5c')
    fogo = mat_emissao('fogo', '#ffc070', 3)
    neve = M.neve('neve')
    chanfrar(torno('pe', [(0, 0), (35, 0), (35, 6), (31, 8), (31, 12), (23, 16), (17, 20), (0, 20)], lados=6,
                   material=sombra, suave=False), 1.0)
    torno('neveBase', [(0, 19.5), (24, 15.2), (28, 13.6), (30, 13.4), (0, 21)], lados=6, material=neve, suave=True,
          fase=0.02)
    torno('haste', [(0, 18), (11.5, 18), (10.5, 23), (9.4, 54), (11.8, 56), (11.8, 60), (10, 61.5), (11.8, 63),
                    (11.8, 67), (9.2, 69), (8.6, 92), (10.4, 97), (0, 97)], lados=16, material=pedra, angulo=30)
    chanfrar(torno('prato', [(0, 96), (13, 96), (24, 103), (27.5, 105), (27.5, 110), (0, 110)], lados=6,
                   material=sombra, suave=False), 0.8)
    for i in range(6):
        a = 360 * i / 6
        elipsoide(f'petala{i}', 9, 6, 3.6, x=17 * math.cos(math.radians(a)), y=17 * math.sin(math.radians(a)), z=100.5,
                  material=sombra, seg=10, giro=a, incl=-24)
    # caixa de fogo: pilares nos cantos, frisos em cima e embaixo, painéis fechados com relevo e janelas abertas
    for i in range(6):
        a = math.tau * i / 6
        chanfrar(caixa(f'pilar{i}', 6.5, 30, 6.5, x=17 * math.cos(a), y=17 * math.sin(a), z=110, material=pedra,
                       chanfro=0), 0.6)
    torno('friso', [(0, 110), (19, 110), (19, 113), (0, 113)], lados=6, material=pedra, suave=False)
    torno('lintel', [(0, 136), (19, 136), (19, 140), (0, 140)], lados=6, material=pedra, suave=False)
    cilindro('fogo', 12, 22, z=113, lados=6, material=fogo, chanfro=0)
    for i in range(6):
        a = math.tau * (i + 0.5) / 6
        graus = math.degrees(a)
        cx, cy = 14.2 * math.cos(a), 14.2 * math.sin(a)
        if i in (1, 4):   # janelas de frente e de trás (eixo y): duas grades verticais
            for k in (-1, 1):
                b = caixa(f'grade{i}{k}', 1.6, 23, 1.6, z=113, material=pedra, chanfro=0)
                b.data.transform(Matrix.Translation(Vector((cx, cy, 0)) * U) @ Matrix.Rotation(a, 4, 'Z') @
                                 Matrix.Translation(Vector((0, k * 4.2, 0)) * U))
            continue
        p = caixa(f'painel{i}', 3, 23, 14, z=113, material=pedra, chanfro=0)
        p.data.transform(Matrix.Translation(Vector((cx, cy, 0)) * U) @ Matrix.Rotation(a, 4, 'Z'))
        if i in (0, 3):   # lua
            d = cilindro(f'lua{i}', 4.2, 1.6, eixo='x', lados=14, material=sombra, chanfro=0.3)
        else:             # cervo (corpo e cabeça em relevo)
            d = elipsoide(f'cervo{i}', 0.9, 4.4, 2.4, z=-1, material=sombra, seg=8)
            elipsoide(f'cabeca{i}', 0.9, 1.6, 1.6, x=0, y=3.6, z=2.6, material=sombra, seg=6).data.transform(
                Matrix.Translation(Vector((cx * 1.11, cy * 1.11, 126)) * U) @ Matrix.Rotation(a, 4, 'Z'))
        d.data.transform(Matrix.Translation(Vector((cx * 1.11, cy * 1.11, 126)) * U) @ Matrix.Rotation(a, 4, 'Z'))
    # telhado de seis águas, beiral grosso e voluta em cada ponta
    chanfrar(torno('telhado', [(0, 140), (41, 140), (43, 143.5), (37, 147), (25, 156), (11, 166), (6, 170), (0, 171)],
                   lados=6, material=sombra, suave=False, fase=math.tau / 12), 0.8)
    for i in range(6):
        a = math.tau * i / 6 + math.tau / 12
        v = espiral(f'voluta{i}', 41.5, 148.5, -math.pi * 0.55, math.pi * 1.05, 5.5, 1.8, 2.6, 1.4, material=sombra,
                    passos=18, lados=7)
        girar(v, 'z', math.degrees(a))
    torno('neve', [(0, 147.5), (31, 147.5), (35, 149), (33, 151.5), (24, 158.5), (11, 168), (0, 170)], lados=12,
          material=neve, suave=True, fase=math.tau / 12)
    torno('lotus', [(0, 169), (5, 169), (8.5, 172), (9, 174.5), (6, 176), (0, 176)], lados=12, material=pedra)
    torno('joia', [(0, 175.5), (5.5, 176.5), (8, 181), (6.6, 186.5), (3, 191), (0.6, 194), (0, 194.5)], lados=14,
          material=pedra)
    return {'tris': 2800}


@peca('pinheiroNeve', tris=3300, tex=512, ao=0.55)
def pinheiro():
    """Pinheiro japonês (matsu): tronco grosso e torto com raízes, casca em placas, galhos em patamares alternados com
    nuvens de folhagem recortadas (núcleo achatado e lóbulos em volta, como os pinheiros podados dos templos) e neve
    assentada por cima de cada nuvem."""
    random.seed(7)
    casca = M.casca('casca', '#5a4438')
    folha = M.folhagem('folha', '#2f5a4e')
    folha2 = M.folhagem('folha2', '#3a6a58')
    neve = M.neve('neve')
    pts = [(0, 0, 0), (8, 0, 100), (-16, 4, 200), (8, -6, 300), (-6, 0, 390), (2, 0, 452)]
    caminho_tubo('tronco', pts, [27, 22, 17.5, 13.5, 9.5, 6], material=casca, lados=10)
    for k in range(5):
        a = math.tau * (k + 0.3) / 5
        caminho_tubo(f'raiz{k}', [(0, 0, 26), (24 * math.cos(a), 24 * math.sin(a), 6), (40 * math.cos(a), 40 * math.sin(a), 0)],
                     [12, 8, 3], material=casca, lados=7)
    patamares = [(150, -1, 170), (228, 1, 150), (304, -1, 122), (370, 1, 96), (428, -1, 66)]
    for i, (z, lado, alcance) in enumerate(patamares):
        base = pts[min(len(pts) - 1, int(z / 100))]
        fim = (lado * alcance * 0.8, random.uniform(-16, 16), z + 16)
        meio = ((base[0] + fim[0]) / 2, (base[1] + fim[1]) / 2 + random.uniform(-8, 8), z - 8)
        caminho_tubo(f'galho{i}', [(base[0], base[1], z - 14), meio, fim], [8.5, 6, 3.2], material=casca, lados=7)
        for k in range(3):
            u = 0.3 + 0.34 * k
            cx = base[0] + (lado * alcance - base[0]) * u
            r = (66 - i * 7) * (1 - 0.12 * k)
            cy = (-1) ** k * random.uniform(6, 18)
            cz = z + 14 + 4 * math.sin(k * 1.7)
            _nuvem(f'n{i}{k}', cx, cy, cz, r, folha if (i + k) % 2 else folha2, neve, lado)
    _nuvem('copa', 2, 0, 464, 44, folha, neve, 1)
    return {'tris': 3300}


def _nuvem(nome, cx, cy, cz, r, folha, neve, lado):
    """Nuvem de folhagem: núcleo achatado, cinco lóbulos na borda (recorte ondulado) e a neve por cima."""
    elipsoide(nome, r, r * 0.8, r * 0.44, cx, cy, cz, material=folha, seg=10)
    for j in range(6):
        a = math.tau * j / 6 + random.uniform(-0.3, 0.3)
        rr = r * random.uniform(0.4, 0.5)
        elipsoide(f'{nome}l{j}', rr, rr, rr * 0.7, cx + math.cos(a) * r * 0.8, cy + math.sin(a) * r * 0.62,
                  cz - r * 0.08, material=folha, seg=8)
    elipsoide(f'{nome}s', r * 0.74, r * 0.56, r * 0.2, cx + lado * 3, cy * 0.6, cz + r * 0.3, material=neve, seg=10)
    for j in range(2):
        a = math.tau * j / 2 + 0.8
        elipsoide(f'{nome}s{j}', r * 0.32, r * 0.3, r * 0.14, cx + math.cos(a) * r * 0.7, cy + math.sin(a) * r * 0.5,
                  cz + r * 0.2, material=neve, seg=8)


@peca('chochinVermelho', tris=1800, tex=128, ao=0.4)
def chochin():
    """Lanterna de papel vermelha (chōchin) com costelas de bambu, tampas laqueadas e borla."""
    return _chochin('#ff5a3c')


@peca('chochinClaro', tris=1800, tex=128, ao=0.4)
def chochin_claro():
    """A mesma chōchin com o papel branco: o jogo pinta cada cópia (cor da instância na parte de luz própria), então uma
    só malha serve às lanternas vermelhas, cor de creme, amarelas e rosadas do mercado, e o golpe acende cada uma."""
    return _chochin('#ffffff')


def _chochin(cor_papel):
    papel = mat_emissao('papel', cor_papel, 1.6)
    costela = M.laca('costela', '#6a1a14', base='#3a2a1c', desgaste=0.3)
    laca = M.laca('laca', '#1c1414', base='#4a3424', desgaste=0.5)
    ouro = M.latao('ouro', '#d8a040')
    perfil = [(12, 0), (20, 6), (24, 16), (25, 26), (24, 36), (20, 46), (12, 52)]
    torno('papel', perfil, lados=24, material=papel, tampa=(False, False))
    for i, (r, z) in enumerate(perfil[1:-1]):
        toro(f'costela{i}', r + 0.4, 0.7, z=z, eixo='z', material=costela, lados=24, seg=6)
    for z0 in (-4, 52):
        torno(f'tampa{z0}', [(0, z0), (13, z0), (13, z0 + 4), (0, z0 + 4)], lados=24, material=laca)
    toro('argola', 3, 0.8, z=60, eixo='y', material=ouro, lados=16, seg=6)
    tubo('cordao', (0, 0, -4), (0, 0, -16), 0.8, material=ouro, lados=6)
    torno('borla', [(0, -16), (2.5, -18), (4, -30), (0, -31)], lados=10, material=ouro)
    return {'tris': 1800}


def espiral(nome, cx, cz, a0, a1, r0, r1, e0, e1, y=0.0, passos=40, lados=10, material=None):
    """Tubo que se enrola no plano da tela (x, z) em volta de (cx, cz): o ângulo vai de a0 a a1 (radianos), o raio da
    volta de r0 a r1 e a espessura do tubo de e0 a e1 (cauda de dragão, voluta). Ponta de trás arredondada."""
    bm = bmesh.new()
    aneis = []
    for i in range(passos + 1):
        t = i / passos
        a = a0 + (a1 - a0) * t
        r = r0 + (r1 - r0) * t
        e = e0 + (e1 - e0) * t
        c = Vector((cx + r * math.cos(a), y, cz + r * math.sin(a)))
        # direção radial no plano x-z e a profundidade (y): o anel do tubo fica nesse plano
        rad = Vector((math.cos(a), 0, math.sin(a)))
        anel = []
        for j in range(lados):
            b = math.tau * j / lados
            p = c + rad * (e * math.cos(b)) + Vector((0, e * 1.15 * math.sin(b), 0))
            anel.append(bm.verts.new(p * U))
        aneis.append(anel)
    for i in range(passos):
        A, B = aneis[i], aneis[i + 1]
        for j in range(lados):
            k = (j + 1) % lados
            bm.faces.new((A[j], A[k], B[k], B[j]))
    bm.faces.new(list(reversed(aneis[0])))
    bm.faces.new(aneis[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=True, angulo=0)


def escama(nome, r, x, y, z, material, lado):
    """Escama: meia lente achatada encostada na lateral (lado = -1 frente, 1 fundo)."""
    ob = esfera(nome, r, material=material, seg=6, achatar=0.38)
    girar(ob, 'x', 90)
    ob.data.transform(Matrix.Translation(Vector((x, y + lado * r * 0.1, z)) * U))
    return ob


def lamina(nome, pontos, d, x, y, z, graus, material, chanfro=0.6):
    """Barbatana: polígono fino no plano da tela, girado em volta do pé e posto em (x, y, z)."""
    ob = prisma(nome, pontos, d, material=material, chanfro=chanfro, seg=1)
    girar(ob, 'y', -graus)
    ob.data.transform(Matrix.Translation(Vector((x, y, z)) * U))
    return ob


@peca('chiwen', tris=5000, tex=512, ao=0.5)
def chiwen():
    """Chiwen (鸱吻), ponta de cumeeira chinesa: peixe-dragão de cerâmica vidrada. A boca aberta (virada para +x) morde a
    cumeeira embaixo, com dentes e presas; o corpo curto sobe na vertical coberto de escamas, com a crista de barbatanas
    nas costas e o cabo de espada (剑把) espetado; no alto a cauda se enrola para dentro, por cima da cabeça, com o leque
    de barbatanas por fora. Pé em z = 0 (o topo da cumeeira), ~150 de altura."""
    ouro = M.ceramica('vidrado', '#e8b13e', craquele=0.25)
    ouro2 = M.ceramica('vidrado2', '#b9832a', craquele=0.2)
    verde = M.ceramica('verde', '#3f8c66', craquele=0.3)
    verde2 = M.ceramica('verde2', '#2c6a4e', craquele=0.3)
    boca = M.ceramica('boca', '#8c2a22', craquele=0.1)
    dente = M.ceramica('dente', '#f4ead0', craquele=0.2)
    preto = mat('pupila', '#1a1414')
    cumeeira = M.ceramica('cumeeira', '#2f7458', craquele=0.35)
    # pedaço da cumeeira que entra na boca (o resto é o telhado do cenário)
    caixa('cumeeira', 56, 16, 22, x=34, z=10, material=cumeeira, chanfro=1.2)
    caixa('base', 70, 6, 30, x=-10, z=0, material=ouro2, chanfro=1.2)
    # corpo curto e vertical, atrás da cabeça, afinando para cima até a cauda
    corpo = [(-38, 6), (-6, 6), (2, 40), (4, 66), (8, 90), (8, 108), (-2, 120), (-22, 128), (-36, 124), (-44, 104),
             (-46, 76), (-44, 46), (-42, 22)]
    prisma('corpo', corpo, 26, material=ouro, chanfro=2.6, seg=2, cone=0.16)
    # cauda: voluta que sai das costas, passa por cima e se enrola para dentro sobre a cabeça
    cx, cz = -8, 136
    espiral('cauda', cx, cz, math.pi * 1.22, -math.pi * 1.25, 22, 4, 10.5, 3.2, material=ouro, passos=56)
    # leque de barbatanas por fora da voluta: lâminas curtas que seguem a volta, deitadas para trás (chama)
    for i, g in enumerate((176, 150, 124)):
        a = math.radians(g)
        lamina(f'leque{i}', [(0, -6), (10, -6), (19, -1), (13, 2), (17, 6), (0, 6)], 3.0, cx + 24 * math.cos(a), 0,
               cz + 24 * math.sin(a), g + 38, verde if i % 2 else verde2)
    # crista de barbatanas nas costas (lado de fora, -x): curtas, varridas para cima
    for i, (x, z) in enumerate(((-42, 30), (-45, 50), (-46, 70), (-45, 90), (-40, 108))):
        lamina(f'crista{i}', [(0, -8), (9, -7), (16, -2), (11, 1), (14, 7), (0, 8)], 3.2, x + 3, 0, z, 128 - i * 4,
               verde2 if i % 2 else verde)
    # cabo de espada espetado nas costas
    tubo('espada', (-30, 0, 96), (-50, 0, 132), 3.2, 3.0, material=ouro2, lados=8)
    caixa('guarda', 16, 4, 10, x=-31, z=94, material=verde2, chanfro=0.8)
    esfera('pomo', 5, x=-51, z=134, material=verde2, seg=10)
    # cabeça: mandíbula embaixo, maxilar em cima com o focinho virado, boca aberta (vermelha por dentro)
    prisma('mandibula', [(-20, 0), (40, 0), (48, 4), (46, 10), (32, 12), (-20, 16)], 28, material=ouro, chanfro=1.8, cone=0.1)
    prisma('maxilar', [(-22, 26), (34, 27), (46, 29), (54, 34), (55, 42), (48, 46), (34, 48), (18, 56), (0, 62), (-22, 62)],
           30, material=ouro, chanfro=2.2, cone=0.1)
    caixa('goela', 34, 18, 20, x=18, z=10, material=boca, chanfro=0)
    toro('focinho', 6, 3, x=50, z=48, eixo='y', material=ouro2, lados=14, seg=8, arco=(-math.pi * 0.2, math.pi * 1.1))
    for s in (-1, 1):
        # dentes de cima e de baixo, e a presa da frente
        for k, x in enumerate((18, 26, 34)):
            tubo(f'denteC{s}{k}', (x, s * 11, 28), (x + 1, s * 11, 21), 2.4, 0.2, material=dente, lados=6)
            tubo(f'denteB{s}{k}', (x + 3, s * 10, 11), (x + 3, s * 10, 17), 2.2, 0.2, material=dente, lados=6)
        tubo(f'presa{s}', (44, s * 10, 30), (46, s * 10, 16), 3.2, 0.3, material=dente, lados=6)
        # bochecha redonda (tira a cara de caixa) e narina
        ob = esfera(f'bochecha{s}', 11, material=ouro, seg=12, achatar=0.8)
        girar(ob, 'x', 90)
        ob.data.transform(Matrix.Translation(Vector((2, s * 10, 40)) * U))
        esfera(f'narina{s}', 2.4, x=50, y=s * 6, z=44, material=ouro2, seg=8)
        # olho saltado com a sobrancelha em arco e o chifre para trás
        esfera(f'olho{s}', 5.5, x=14, y=s * 14, z=50, material=ouro2, seg=12)
        esfera(f'pupila{s}', 2.8, x=16, y=s * 18.6, z=51, material=preto, seg=8)
        toro(f'sobrancelha{s}', 7.5, 2, x=13, y=s * 14, z=52, eixo='y', material=verde, lados=12, seg=6,
             arco=(math.pi * 0.1, math.pi * 0.95))
        tubo(f'chifre{s}', (-4, s * 10, 58), (-24, s * 12, 74), 3.4, 1.0, material=verde2, lados=8)
        # bigode enrolado que sai do focinho
        espiral(f'bigode{s}', 40, 30, math.pi * 0.5, math.pi * 1.6, 9, 3, 1.6, 1.0, y=s * 15, material=verde2, passos=16, lados=6)
        # escamas em fileiras desencontradas nas laterais do corpo
        for row in range(6):
            z = 110 - row * 8
            for col in range(5):
                x = -36 + col * 9 + (4.5 if row % 2 else 0)
                if x > 2:
                    continue
                escama(f'esc{s}{row}{col}', 6.4, x, s * 11.4, z, ouro2, s)
    return {'tris': 5000}


@peca('bambuColmo', tris=900, tex=128, ao=0.3)
def bambu():
    """Colmo de bambu de 600 de altura: gomos com nó saliente e anel claro, afinando para o topo, e uma lança de folhas."""
    verde = M.bambu('verde', '#5f8a3e')
    no = M.bambu('no', '#c9c47a')
    folha = M.folhagem('folha', '#4f7a34')
    z, r = 0.0, 9.0
    i = 0
    while z < 600:
        h = 52 + 10 * math.sin(i * 1.7)
        cilindro(f'gomo{i}', r, h, z=z, lados=10, material=verde, chanfro=0, r2=r * 0.97)
        toro(f'no{i}', r * 0.98, 1.6, z=z + h, eixo='z', material=no, lados=10, seg=5)
        z += h
        r *= 0.95
        i += 1
    for k in range(4):
        f = prisma(f'folha{k}', [(0, 0), (8, 10), (4, 60), (0, 70), (-4, 60), (-8, 10)], 1.2, material=folha, chanfro=0)
        girar(f, 'y', -60 + k * 38)
        girar(f, 'z', k * 70)
        f.location = (0, 0, (z - 30 - k * 40) * 0.1)
    return {'tris': 900}


@peca('fengduo', tris=2400, tex=256, ao=0.5)
def fengduo():
    """Sino de vento de bronze (风铎) das pontas de beiral chinesas, pendurado pela argola na origem (tudo para baixo de
    z = 0, então o pivô do balanço é o gancho): corrente curta, coroa, corpo de bronze com faixas e cravos (乳钉), boca
    aberta em sino, badalo e a placa de vento em forma de nuvem (风摆) que pega o vento e faz o sino bater."""
    bronze = M.bronze('bronze', '#b07c3c', quanto=0.55)
    bronze2 = M.bronze('bronze2', '#7a5228', quanto=0.4)
    patina = M.bronze('patina', '#5a9a84', patina='#8ac8b0', quanto=0.3)
    escuro = mat('dentro', '#2a1c12')
    toro('argola', 3.2, 0.9, z=-3.2, eixo='y', material=bronze2, lados=12, seg=6)
    for i in range(3):
        toro(f'elo{i}', 2.6, 0.75, z=-8.5 - i * 4.4, eixo='x' if i % 2 == 0 else 'y', material=bronze2, lados=10, seg=5,
             esc=(1.0, 1.0))
    # coroa: botão e ombro
    torno('coroa', [(0, -26), (6, -26), (4, -23.5), (4.5, -21), (0, -20.5)], lados=12, material=bronze2)
    # corpo: perfil de fora até a boca e de volta por dentro (oco)
    torno('corpo', [(0, -50), (12, -52.5), (14.8, -57.6), (17.6, -59.2), (18, -57.8), (14.6, -51), (13.2, -44),
                    (12.4, -36), (11, -29.5), (8, -26.4), (0, -26)], lados=20, material=bronze)
    torno('boca', [(0, -51.2), (12.2, -53), (14.6, -57.8), (0, -57.8)], lados=20, material=escuro)
    toro('faixa1', 12.6, 1.1, z=-36.5, eixo='z', material=patina, lados=20, seg=6)
    toro('faixa2', 14.4, 1.2, z=-51.5, eixo='z', material=patina, lados=20, seg=6)
    toro('labio', 17.8, 1.0, z=-58.6, eixo='z', material=bronze2, lados=24, seg=6)
    # cravos em duas fileiras desencontradas entre as faixas
    for fila, (z, r) in enumerate(((-40.5, 13.1), (-46.5, 13.9))):
        for k in range(8):
            a = math.tau * (k + 0.5 * fila) / 8
            esfera(f'cravo{fila}{k}', 1.5, x=r * math.cos(a), y=r * math.sin(a), z=z, material=bronze2, seg=6)
    # badalo e placa de vento em nuvem (ruyi)
    tubo('haste', (0, 0, -30), (0, 0, -63), 0.7, material=bronze2, lados=6)
    esfera('badalo', 3.2, z=-56, material=bronze2, seg=8)
    nuvem = [(0, 0), (5, -2), (9, -7), (8, -12), (4, -13), (7, -17), (6, -23), (0, -29), (-6, -23), (-7, -17), (-4, -13),
             (-8, -12), (-9, -7), (-5, -2)]
    placa = prisma('placa', nuvem, 1.8, material=patina, chanfro=0.4, seg=1)
    placa.data.transform(Matrix.Translation(Vector((0, 0, -63)) * U))
    toro('furo', 1.6, 0.5, z=-63.5, eixo='y', material=bronze2, lados=8, seg=4)
    return {'tris': 2400}
