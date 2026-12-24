# Peças 3D dos elementos fixos novos (src/engine/fixos-novos.js): para-raios e biruta (Tempestade), canhão naval
# (Convés), arco de portal (Abismo, Acreção), espelho de pé e cristal refletor (Lux, Santuário, Abismo), borda da areia
# movediça (Necrópole), placa de gelo (Templo), pilar de gravidade (Lunar, Acreção), esteira com motor (Fundição),
# alavanca (Fundição, Lux, Quebra-Mar) e comporta do dreno (Quebra-Mar).
# Unidades do jogo (lutador ≈ 230 de altura), pé em z = 0, y para o fundo. As partes que se mexem no jogo (cano do
# canhão, manga da biruta, braço da alavanca) são modelos à parte, com o pivô na origem.
# Materiais procedurais (veio de madeira, ruído de ferrugem, relevo de pedra): hoje o exportador guarda a cor base;
# quando ele passar a assar textura, o detalhe vem junto sem mexer aqui.
import math

from comum import caixa, cilindro, esfera, girar, mat, mat_emissao, mover, prisma, rocha, torno, toro, tronco, tubo
from registro import peca
import materiais as M


# ---------------------------------------------------------------- materiais (tools/relevo/materiais.py, assados)

def ferro(nome='ferro', cor='#3c3e46'):
    return M.ferro(nome, cor, quanto=0.45)


def madeira(nome='madeira', cor='#7a5234', veio='z'):
    return M.madeira(nome, cor, veio=veio)


def pedra(nome='pedra', cor='#8a8478', cor2=None):
    return M.pedra(nome, cor, escura=cor2, salpico=0.4)


def cobre(nome='cobre'):
    return M.bronze(nome, '#b8703e', patina='#4f8f78', quanto=0.35)


def latao(nome='latao'):
    return M.latao(nome)


# ---------------------------------------------------------------- Tempestade

@peca('para-raios', tris=3000, tex=256)
def para_raios():
    """Para-raios do campo: base de pedra em degraus, mastro de ferro com isoladores de porcelana, bola de vidro azul,
    coroa de pontas de cobre no topo, cata-vento em seta e o cabo de cobre descendo em espiral até a estaca."""
    pd = pedra()
    fe = ferro()
    cu = cobre()
    porc = mat('porcelana', '#e8e4da', rug=0.2, coat=0.6)
    vidro = mat('vidro', '#4a86c8', rug=0.05, transm=0.4, coat=1.0)
    tronco('base1', 120, 120, 104, 104, 26, material=pd, chanfro=2.5)
    tronco('base2', 92, 92, 74, 74, 34, z=26, material=pd, chanfro=2.5)
    caixa('chapa', 60, 6, 60, z=60, material=fe, chanfro=1)
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        esfera(f'parafuso{sx}{sy}', 3.2, x=sx * 22, y=sy * 22, z=66, material=fe, seg=10, achatar=0.6)
    torno('mastro', [(0, 66), (9, 66), (8, 120), (6.5, 300), (5, 420), (0, 420)], lados=16, material=fe, cortes=(140, 240, 340))
    for z in (150, 260, 360):
        torno(f'isolador{z}', [(0, z - 12), (7, z - 12), (14, z - 8), (9, z - 4), (15, z), (9, z + 4), (13, z + 8), (7, z + 12), (0, z + 12)],
              lados=18, material=porc)
    esfera('bola', 19, z=392, material=vidro, seg=24)
    toro('gola_bola', 7.5, 2.2, z=374, eixo='z', material=cu, lados=16, seg=6)
    toro('gola_bola2', 7.5, 2.2, z=410, eixo='z', material=cu, lados=16, seg=6)
    torno('ponta', [(0, 420), (6, 420), (4.5, 450), (2.5, 488), (0, 508)], lados=12, material=cu)
    for i in range(5):
        a = math.tau * i / 5
        tubo(f'coroa{i}', (0, 0, 456), (math.cos(a) * 20, math.sin(a) * 20, 482), 1.6, 0.6, material=cu, lados=6)
    # cata-vento em seta: haste, ponta e cauda de chapa
    tubo('haste_seta', (-44, 0, 438), (44, 0, 438), 1.8, material=fe, lados=8)
    prisma('seta', [(44, 432), (62, 438), (44, 444)], 2.5, material=cu, chanfro=0.3)
    prisma('cauda', [(-30, 438), (-46, 452), (-58, 452), (-48, 438), (-58, 424), (-46, 424)], 2.5, material=cu, chanfro=0.3)
    for k, (dx, dy) in enumerate(((1, 0), (0, 1), (-1, 0), (0, -1))):
        tubo(f'rumo{k}', (0, 0, 428), (dx * 22, dy * 22, 428), 1.1, material=fe, lados=6)
    # cabo de cobre descendo reto pelo lado da câmera, preso por braçadeiras, até a estaca no chão
    for z0, z1 in ((404, 300), (300, 200), (200, 100), (100, 60)):
        tubo(f'cabo{z0}', (11, -6, z0), (11, -6, z1), 1.7, material=cu, lados=6, tampa=False)
    for z in (380, 290, 210, 120):
        toro(f'bracadeira{z}', 9.5, 1.4, z=z, eixo='z', material=fe, lados=14, seg=4)
        esfera(f'clipe{z}', 2.6, x=11, y=-6, z=z, material=cu, seg=8)
    tubo('cabo_desce', (11, -6, 60), (34, -40, 22), 1.7, material=cu, lados=6, tampa=False)
    tubo('cabo_chao', (34, -40, 22), (40, -58, 4), 1.7, material=cu, lados=6, tampa=False)
    tubo('estaca', (40, -58, -4), (40, -58, 14), 4, 3, material=cu, lados=8)
    return {'tris': 3000}


@peca('biruta-mastro', tris=1400, tex=256)
def biruta_mastro():
    """Mastro da biruta: poste de madeira estaiado, braço de ferro com o anel giratório no alto (pivô da manga em
    x = 0, z = 300) e lanterna de aviso apagada."""
    md = madeira('madeira_mastro', '#6e5038')
    fe = ferro()
    tronco('pe', 40, 40, 26, 26, 20, material=pedra('pedra_pe', '#7c776c'), chanfro=2)
    torno('poste', [(0, 18), (8, 18), (7, 160), (5.5, 292), (0, 292)], lados=12, material=md)
    for a in (0, 120, 240):
        r = math.radians(a)
        tubo(f'estai{a}', (0, 0, 220), (math.cos(r) * 110, math.sin(r) * 70, 0), 0.9, material=fe, lados=5)
    cilindro('mancal', 6, 14, z=288, lados=12, material=fe, chanfro=0.6)
    toro('anel', 12, 2.4, z=300, eixo='x', material=fe, lados=20, seg=6)
    tubo('braco', (0, 0, 300), (12, 0, 300), 2.2, material=fe, lados=8)
    esfera('lampada', 7, z=312, material=mat('vidro_lamp', '#d84a2a', rug=0.1, coat=1), seg=14)
    return {'tris': 1400}


@peca('biruta-manga', tris=1500, tex=256)
def biruta_manga():
    """Manga da biruta (pivô no anel, abrindo para +x): cone de lona listrado de vermelho e branco, aro de arame na
    boca e um leve caimento. No jogo ela gira para o lado do vento e infla na rajada."""
    verm = M.tecido('lona_verm', '#c23a2a', manchas=0.3)
    bran = M.tecido('lona_bran', '#ece6d8', manchas=0.3)
    fe = ferro()
    n = 5
    comp = 150
    for i in range(n):
        x0, x1 = 14 + comp * i / n, 14 + comp * (i + 1) / n
        r0, r1 = 13 - 7 * i / n, 13 - 7 * (i + 1) / n
        cai = lambda x: -((x - 14) / comp) ** 2 * 10
        ob = tubo(f'gomo{i}', (x0, 0, cai(x0)), (x1, 0, cai(x1)), r0, r1, material=verm if i % 2 == 0 else bran, lados=20, tampa=False)
    toro('boca', 13, 1.4, x=14, eixo='x', material=fe, lados=20, seg=5)
    tubo('alca', (0, 0, 0), (14, 0, 0), 1.5, material=fe, lados=6)
    return {'tris': 1500}


# ---------------------------------------------------------------- Convés

@peca('canhao-carreta', tris=3200, tex=256)
def canhao_carreta():
    """Carreta naval de madeira (dois flancos em degrau, eixo e quatro rodas maciças com aro de ferro), argolas e talha
    de corda. O cano entra à parte, com o munhão em x = 0, z = 68."""
    md = madeira('madeira_carreta', '#6a4428', veio='x')
    md2 = madeira('madeira_roda', '#5a3820', veio='z')
    fe = ferro()
    corda = M.corda('corda', '#a8926a')
    for s in (-1, 1):
        prisma(f'flanco{s}', [(-62, 14), (62, 14), (62, 46), (24, 46), (24, 62), (-20, 62), (-20, 78), (-62, 78)], 6, y=s * 27, material=md, chanfro=1.6)
        cilindro(f'munhao{s}', 9, 10, y=s * 31, z=68, eixo='y', lados=16, material=fe, chanfro=0.6)
        caixa(f'capa{s}', 24, 4, 12, y=s * 26, z=76, material=fe, chanfro=0.5)
    caixa('soalho', 120, 8, 50, z=16, material=md, chanfro=1.2)
    for x in (-44, 44):
        cilindro(f'eixo{x}', 5, 76, x=x, z=20, eixo='y', lados=12, material=md, chanfro=0.5)
        for s in (-1, 1):
            cilindro(f'roda{x}{s}', 20, 8, x=x, y=s * 36, z=20, eixo='y', lados=20, material=md2, chanfro=1.2)
            toro(f'aro{x}{s}', 20, 1.8, x=x, y=s * 36, z=20, eixo='y', material=fe, lados=24, seg=5)
            esfera(f'cubo{x}{s}', 4.5, x=x, y=s * 41, z=20, material=fe, seg=10)
    for s in (-1, 1):
        toro(f'argola{s}', 6, 1.4, x=-58, y=s * 31, z=40, eixo='y', material=fe, lados=14, seg=5)
    # cunha de pontaria e a talha (corda enrolada) atrás
    prisma('cunha', [(-56, 46), (-26, 46), (-56, 58)], 30, material=md2, chanfro=0.8)
    for i in range(4):
        toro(f'rolo{i}', 7, 2.2, x=-66, y=-14 + i * 9, z=30, eixo='y', material=corda, lados=16, seg=5)
    return {'tris': 3200}


@peca('canhao-cano', tris=2600, tex=256)
def canhao_cano():
    """Cano de bronze de 24 libras (pivô no munhão): culatra com botão, reforços em anel, faixa de friso, munhões e boca
    alargada apontando para +x."""
    br = M.bronze('bronze', '#9a6a34', patina='#3f6e5a', quanto=0.45)
    escuro = mat('alma', '#141414', rug=0.9)
    perfil = [(0, -46), (9, -44), (16, -40), (20, -34), (20, -24), (18, -22), (18, -6), (17, 0), (16.5, 10), (15, 12), (15, 60),
              (13.5, 64), (13.5, 98), (12.5, 104), (15, 112), (16, 118), (12, 120), (9, 120)]
    ob = torno('corpo', perfil, lados=32, material=br, cortes=(-34, -22, -6, 12, 64, 104, 112))
    girar(ob, 'y', 90)
    torno('alma_tampa', [(0, 119), (9, 119), (9, 121), (0, 121)], lados=20, material=escuro)
    girar(bpy_last(), 'y', 90)
    esfera('botao', 6, x=-52, material=br, seg=14)
    tubo('pescoco', (-46, 0, 0), (-50, 0, 0), 3.5, material=br, lados=10)
    for s in (-1, 1):
        cilindro(f'munhao{s}', 5.5, 10, y=s * 18, eixo='y', lados=14, material=br, chanfro=0.4)
    for x in (-22, 10, 62):
        toro(f'friso{x}', 18.5 if x < 0 else 16.2 if x < 60 else 14.3, 1.3, x=x, eixo='x', material=br, lados=28, seg=5)
    return {'tris': 2600}


def bpy_last():
    import bpy
    return bpy.context.scene.objects[-1]


# ---------------------------------------------------------------- Abismo / Acreção

@peca('portal-arco', tris=3200, tex=256)
def portal_arco():
    """Arco de portal em pedra: dois pés com base, aduelas em ogiva com fresta entre elas, pedra de fecho com olho
    e runas que brilham (luz). Vão de 120 de largura e 260 de altura; o véu da fenda é desenhado no jogo."""
    pd = pedra('pedra_arco', '#6a6478', '#3e3a4a')
    pd2 = pedra('pedra_base', '#585466', '#34303c')
    runa = mat_emissao('runa', '#c890ff', 5)
    for s in (-1, 1):
        tronco(f'base{s}', 56, 56, 46, 46, 22, x=s * 82, material=pd2, chanfro=2.5)
        for k, z in enumerate((22, 70, 118)):
            caixa(f'pe{s}{k}', 38 - k * 2, 46, 34, x=s * 82, z=z, material=pd, chanfro=3)
            caixa(f'runa_pe{s}{k}', 4, 22, 2, x=s * 82 - s * 0, y=-17.6, z=z + 12, material=runa, chanfro=0)
    # aduelas em ogiva de z = 164 até o topo
    n = 9
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        seg = []
        for t in (t0, t1):
            a = math.pi * t
            # ogiva: duas curvas que se encontram no alto
            x = -math.cos(a) * 82
            z = 164 + math.sin(a) * 96 + (1 - abs(1 - 2 * t)) * 30
            seg.append((x, z))
        (xa, za), (xb, zb) = seg
        mx, mz = (xa + xb) / 2, (za + zb) / 2
        ang = math.degrees(math.atan2(zb - za, xb - xa))
        L = math.hypot(xb - xa, zb - za) - 3
        ob = caixa(f'aduela{i}', L, 40, 34, z=-20, material=pd if i != n // 2 else pd2, chanfro=2.5)
        girar(ob, 'y', -ang)
        mover(ob, mx, 0, mz)
        if i != n // 2:
            r = caixa(f'runa_ad{i}', L * 0.4, 4, 2, z=-2, material=runa, chanfro=0)
            girar(r, 'y', -ang)
            mover(r, mx, -17.6, mz)
    # pedra de fecho saliente com um olho de cristal
    prisma('fecho', [(-18, 272), (18, 272), (24, 318), (0, 334), (-24, 318)], 44, material=pd2, chanfro=2)
    esfera('olho', 8, y=-22, z=300, material=runa, seg=14)
    # entulho aos pés
    for k, (x, y, w) in enumerate(((-118, -20, 22), (126, 12, 26), (104, -34, 14), (-100, 30, 18))):
        rocha(f'entulho{k}', w, w * 0.6, w * 0.8, semente=k + 3, material=pd2, sub=1)
        mover(bpy_last(), x, y, 0)
    return {'tris': 3200}


@peca('cristal-refletor', tris=2200, tex=256)
def cristal_refletor():
    """Cristal refletor do Abismo: uma lâmina grande de faces planas (o espelho) cercada de cristais menores, numa
    base de rocha escura. Face plana virada para a câmera."""
    rc = pedra('rocha_cristal', '#3a3446', '#24202c')
    cr = mat('cristal', '#b8a0ff', rug=0.05, transm=0.5, coat=1.0)
    cr2 = mat('cristal2', '#8a6ad8', rug=0.1, transm=0.3, coat=1.0)
    brilho = mat_emissao('veio_cristal', '#e2d0ff', 3)
    rocha('base', 120, 40, 70, semente=4, material=rc, sub=2)
    prisma('lamina', [(-30, 20), (28, 20), (36, 200), (12, 270), (-22, 236), (-38, 120)], 20, material=cr, chanfro=1.5, cone=0.35)
    prisma('veio', [(-4, 40), (4, 40), (10, 220), (2, 240), (-6, 200)], 21.5, material=brilho, chanfro=0)
    for k, (x, h, inc, rr) in enumerate(((-52, 110, 18, 13), (50, 140, -14, 15), (64, 80, -30, 10), (-70, 70, 34, 9), (22, 60, -8, 8))):
        ob = torno(f'ponta{k}', [(0, 0), (rr, 0), (rr * 0.92, h * 0.8), (0, h)], lados=6, material=cr2 if k % 2 else cr, suave=False)
        girar(ob, 'y', inc)
        mover(ob, x, (k % 3 - 1) * 12, 14)
    return {'tris': 2200}


@peca('gravidade-pilar', tris=2600, tex=256)
def gravidade_pilar():
    """Emissor de gravidade: pilar de metal claro com aletas, três anéis que brilham (luz) e uma lente no topo, num
    pé de três apoios. Dois deles marcam as bordas da faixa de gravidade baixa."""
    ch = mat('chapa', '#c8ccd4', rug=0.35, metal=0.8, ruido=0.12, escala=0.1)
    es = mat('chapa_escura', '#4a4e58', rug=0.5, metal=0.8)
    luz = mat_emissao('luz_grav', '#8ae8ff', 5)
    for k in range(3):
        a = math.tau * k / 3 + 0.4
        tubo(f'apoio{k}', (math.cos(a) * 12, math.sin(a) * 12, 40), (math.cos(a) * 46, math.sin(a) * 46, 0), 4, 3, material=es, lados=8)
        cilindro(f'sapata{k}', 8, 4, x=math.cos(a) * 46, y=math.sin(a) * 46, lados=10, material=es, chanfro=0.6)
    torno('corpo', [(0, 30), (16, 30), (20, 44), (18, 150), (14, 210), (16, 226), (10, 236), (0, 236)], lados=24, material=ch,
          cortes=(80, 120, 170))
    for k, z in enumerate((80, 120, 170)):
        toro(f'anel{k}', 22 - k * 2, 2.6, z=z, eixo='z', material=luz, lados=24, seg=6)
    for k in range(4):
        ob = prisma(f'aleta{k}', [(16, 70), (28, 78), (26, 170), (16, 182)], 2.4, material=ch, chanfro=0.4)
        girar(ob, 'z', 45 + 90 * k)
    esfera('lente', 11, z=240, material=luz, seg=18)
    toro('aro_lente', 12, 2, z=236, eixo='z', material=es, lados=20, seg=5)
    return {'tris': 2600}


# ---------------------------------------------------------------- Lux / Santuário

@peca('espelho-moldura', tris=3400, tex=256)
def espelho_moldura():
    """Espelho de pé (psiché): moldura dourada em arco com volutas e uma crista no alto, dois montantes torneados e
    pés em garra. O vidro (que racha no jogo) é desenhado à parte, no vão de 96 × 200 a partir de z = 40."""
    ouro = M.ouro('ouro', '#c9a24a')
    md = madeira('madeira_escura', '#3e2618', veio='z')
    # moldura: sequência de segmentos seguindo o contorno do vão (retângulo com topo em arco)
    def contorno(r_extra):
        pts = []
        w, h0, h1 = 48 + r_extra, 40 - r_extra, 210
        pts.append((-w, h0)); pts.append((w, h0)); pts.append((w, h1))
        for i in range(1, 12):
            a = math.pi * i / 12
            pts.append((math.cos(a) * w, h1 + math.sin(a) * w * 0.7))
        pts.append((-w, h1))
        return pts
    c = contorno(8)
    for i in range(len(c)):
        p0, p1 = c[i], c[(i + 1) % len(c)]
        tubo(f'friso{i}', (p0[0], 0, p0[1]), (p1[0], 0, p1[1]), 6.5, material=ouro, lados=10)
        esfera(f'no{i}', 6.5, x=p0[0], z=p0[1], material=ouro, seg=12)
    c2 = contorno(16)
    for i in range(len(c2)):
        p0, p1 = c2[i], c2[(i + 1) % len(c2)]
        tubo(f'friso_ext{i}', (p0[0], 3, p0[1]), (p1[0], 3, p1[1]), 3, material=md, lados=8)
    # crista e volutas
    prisma('crista', [(-22, 272), (0, 262), (22, 272), (14, 290), (0, 306), (-14, 290)], 8, material=ouro, chanfro=1.2)
    for s in (-1, 1):
        toro(f'voluta{s}', 10, 3, x=s * 40, z=262, eixo='y', material=ouro, lados=20, seg=6, arco=(0, math.pi * 1.6))
        torno(f'montante{s}', [(0, 0), (8, 0), (6, 20), (9, 60), (5, 100), (7, 140), (5, 180), (0, 180)], lados=12, x=s * 70, material=md)
        tubo(f'pino{s}', (s * 70, 0, 120), (s * 58, 0, 120), 3, material=ouro, lados=8)
        esfera(f'pinha{s}', 8, x=s * 70, z=186, material=ouro, seg=12)
        for d in (-1, 1):
            tubo(f'pe{s}{d}', (s * 70, 0, 10), (s * 70 + s * 8, d * 34, 0), 4, 3, material=md, lados=8)
            esfera(f'garra{s}{d}', 5, x=s * 70 + s * 8, y=d * 34, z=3, material=ouro, seg=10)
    return {'tris': 3400}


# ---------------------------------------------------------------- Necrópole / Templo

@peca('areia-borda', tris=2600, tex=256)
def areia_borda():
    """Borda da areia movediça: blocos de arenito meio enterrados em volta de uma bacia rasa de 260 × 120, um tambor de
    coluna tombado, um crânio de chacal e a ponta de um obelisco afundando. A areia que gira é do jogo."""
    ar = M.arenito('arenito', '#c8a068')
    ar2 = M.arenito('arenito_escuro', '#a07a48')
    osso = mat('osso', '#e6dcc4', rug=0.6, ruido=0.2, escala=0.3)
    for k in range(18):
        a = math.tau * k / 18 + 0.2
        x, y = math.cos(a) * 146, math.sin(a) * 70
        w = 34 + (k * 7) % 18
        rocha(f'bloco{k}', w, 16 + (k * 5) % 12, w * 0.8, semente=k + 11, material=ar if k % 3 else ar2, sub=1)
        mover(bpy_last(), x, y, -3)
    t = torno('tambor', [(0, 0), (22, 0), (22, 52), (0, 52)], lados=20, material=ar, ondas=(16, 1.4))
    girar(t, 'y', 84)
    girar(t, 'z', 20)
    mover(t, 118, 34, 8)
    ob = tronco('obelisco', 34, 34, 8, 8, 90, material=ar2, chanfro=1.2)
    girar(ob, 'y', -24)
    mover(ob, -40, 18, -30)
    caixa('glifo', 4, 22, 2, material=mat('glifo', '#4a3420'), chanfro=0)
    girar(bpy_last(), 'y', -24)
    mover(bpy_last(), -30, 0.5, 4)
    esfera('cranio', 11, x=60, y=-30, z=4, material=osso, seg=12, achatar=0.8)
    tubo('focinho', (60, -30, 4), (78, -36, 2), 6, 3, material=osso, lados=8)
    for s in (-1, 1):
        tubo(f'orelha{s}', (58, -30 + s * 5, 10), (52, -30 + s * 8, 26), 3, 0.6, material=osso, lados=6)
    return {'tris': 2600}


@peca('gelo-placa', tris=2400, tex=256)
def gelo_placa():
    """Lago congelado do Templo: placa de gelo de 340 × 120 com borda irregular e lascas levantadas, bancos de neve em
    volta e caniços secos presos no gelo."""
    gelo = mat('gelo', '#bfe2f0', rug=0.08, transm=0.3, coat=1.0, ruido=0.2, escala=0.05, cor2='#8ac4dc')
    neve = M.neve('neve')
    canico = mat('canico', '#8a7a52', rug=0.8)
    pts = []
    for i in range(28):
        a = math.tau * i / 28
        r = 1 + 0.08 * math.sin(a * 5 + 1) + 0.05 * math.cos(a * 9)
        pts.append((math.cos(a) * 172 * r, math.sin(a) * 62 * r))
    import bmesh
    import bpy
    from comum import U, _obj
    bm = bmesh.new()
    topo = [bm.verts.new((x * U, y * U, 3 * U)) for x, y in pts]
    base = [bm.verts.new((x * 0.97 * U, y * 0.97 * U, -2 * U)) for x, y in pts]
    bm.faces.new(topo)
    bm.faces.new(list(reversed(base)))
    for i in range(len(pts)):
        k = (i + 1) % len(pts)
        bm.faces.new((base[i], base[k], topo[k], topo[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _obj('placa', bm, gelo, chanfro=1.2)
    for k, (x, y, a) in enumerate(((-90, -20, 14), (60, 22, -10), (120, -30, 8))):
        ob = prisma(f'lasca{k}', [(-14, 0), (16, 0), (6, 12), (-8, 9)], 4, material=gelo, chanfro=0.6)
        girar(ob, 'x', 70)
        girar(ob, 'z', a * 3)
        mover(ob, x, y, 2)
    for i in range(0, 28, 2):
        x, y = pts[i]
        rocha(f'neve{i}', 34, 12 + (i % 5) * 3, 26, semente=i + 31, material=neve, sub=1, base=0.3)
        mover(bpy_last(), x * 1.1, y * 1.15, -2)
    for k in range(7):
        x = 150 + (k % 3) * 8
        y = -40 + k * 10
        tubo(f'canico{k}', (x, y, 0), (x + (k % 2) * 6 - 3, y, 46 + k * 4), 1.2, 0.5, material=canico, lados=5)
    return {'tris': 2400}


# ---------------------------------------------------------------- Fundição

@peca('esteira-corpo', tris=3400, tex=256)
def esteira_corpo():
    """Esteira de 300 de comprido: longarinas de ferro rebitado, pés em cavalete, dez roletes e os tambores das pontas;
    a lona de borracha com taliscas é desenhada no jogo (anda com o sentido da simulação)."""
    fe = ferro('ferro_esteira', '#4a4440')
    es = ferro('ferro_escuro', '#2a2826')
    amarelo = M.tinta('aviso', '#d8a838', base='#3a3a3e')
    for s in (-1, 1):
        caixa(f'longarina{s}', 300, 16, 6, y=s * 34, z=26, material=fe, chanfro=0.8)
        caixa(f'faixa{s}', 300, 4, 6.6, y=s * 34, z=38, material=amarelo, chanfro=0.2)
        for k in range(11):
            esfera(f'rebite{s}{k}', 1.8, x=-140 + k * 28, y=s * 37.4, z=34, material=es, seg=8, achatar=0.6)
        for x in (-130, 0, 130):
            tubo(f'perna{s}{x}a', (x - 12, s * 34, 26), (x - 20, s * 38, 0), 3, material=es, lados=6)
            tubo(f'perna{s}{x}b', (x + 12, s * 34, 26), (x + 20, s * 38, 0), 3, material=es, lados=6)
    for k in range(10):
        cilindro(f'rolete{k}', 5, 64, x=-126 + k * 28, z=34, eixo='y', lados=12, material=es, chanfro=0.4)
    for x in (-150, 150):
        cilindro(f'tambor{x}', 11, 66, x=x, z=30, eixo='y', lados=16, material=fe, chanfro=0.6)
        for s in (-1, 1):
            cilindro(f'mancal{x}{s}', 7, 8, x=x, y=s * 39, z=30, eixo='y', lados=12, material=es, chanfro=0.4)
    return {'tris': 3400}


@peca('esteira-motor', tris=2600, tex=256)
def esteira_motor():
    """Motor a vapor da esteira: caixa de ferro com aletas, volante com seis raios, manômetro de latão e um cano com
    válvula subindo para o fundo. Golpear aqui inverte a esteira."""
    fe = ferro('ferro_motor', '#3e4046')
    es = ferro('ferro_motor2', '#26262a')
    la = latao()
    vidro = mat('mostrador', '#efe8d2', rug=0.3)
    tronco('base', 66, 60, 58, 54, 12, material=es, chanfro=1)
    caixa('corpo', 54, 64, 46, z=12, material=fe, chanfro=2.5)
    for k in range(5):
        caixa(f'aleta{k}', 58, 2.5, 50, z=22 + k * 10, material=es, chanfro=0.3)
    toro('volante', 26, 3, x=0, y=-30, z=58, eixo='y', material=es, lados=28, seg=6)
    cilindro('cubo', 5, 10, y=-30, z=58, eixo='y', lados=12, material=la, chanfro=0.5)
    for k in range(6):
        a = math.tau * k / 6
        tubo(f'raio{k}', (0, -30, 58), (math.cos(a) * 25, -30, 58 + math.sin(a) * 25), 1.8, material=es, lados=6)
    cilindro('manometro', 9, 4, x=18, y=-25, z=96, eixo='y', lados=16, material=la, chanfro=0.4)
    cilindro('mostrador', 7, 1, x=18, y=-27.5, z=96, eixo='y', lados=16, material=vidro, chanfro=0)
    tubo('cano1', (-14, 0, 76), (-14, 0, 120), 4.5, material=la, lados=10)
    tubo('cano2', (-14, 0, 120), (-14, 40, 140), 4.5, material=la, lados=10)
    toro('valvula', 7, 1.6, x=-14, y=0, z=110, eixo='z', material=M.tinta('vermelho', '#b8322c'), lados=16, seg=5)
    return {'tris': 2600}


# ---------------------------------------------------------------- alavanca e comporta

@peca('alavanca-base', tris=1600, tex=256)
def alavanca_base():
    """Base da alavanca: quadrante de ferro fundido com dentes de trava, pé aparafusado e uma placa de latão.
    O braço gira em volta do eixo em z = 40 (y para o fundo)."""
    fe = ferro('ferro_alav', '#43444c')
    es = ferro('ferro_alav2', '#2a2a30')
    la = latao('latao_alav')
    tronco('pe', 56, 40, 44, 32, 12, material=es, chanfro=1.2)
    for sx in (-1, 1):
        esfera(f'parafuso{sx}', 3.4, x=sx * 20, y=-12, z=12, material=la, seg=10, achatar=0.5)
    for s in (-1, 1):
        pts = [(-8, 10)]
        for i in range(11):
            a = math.radians(30 + 120 * i / 10)
            pts.append((math.cos(a) * 46, 40 + math.sin(a) * 46))
        pts.append((8, 10))
        prisma(f'quadrante{s}', pts, 4, y=s * 8, material=fe, chanfro=0.8)
    for i in range(7):
        a = math.radians(40 + 100 * i / 6)
        ob = caixa(f'dente{i}', 5, 7, 20, z=-3.5, material=es, chanfro=0.4)
        girar(ob, 'y', 90 - math.degrees(a))
        mover(ob, math.cos(a) * 47, 0, 40 + math.sin(a) * 47)
    cilindro('eixo', 6, 26, z=40, eixo='y', lados=14, material=la, chanfro=0.6)
    caixa('placa', 20, 10, 1.5, y=-11, z=18, material=la, chanfro=0.3)
    return {'tris': 1600}


@peca('alavanca-braco', tris=900, tex=256)
def alavanca_braco():
    """Braço da alavanca (pivô na origem = eixo da base): barra de ferro afinando até a manopla de madeira vermelha
    com ponteira de latão. Em pé aponta para +z; no jogo gira entre −35° e +35°."""
    fe = ferro('ferro_braco', '#4a4c54')
    verm = M.laca('manopla', '#a8302a')
    la = latao('latao_braco')
    tubo('barra', (0, 0, 0), (0, 0, 92), 4.2, 3, material=fe, lados=10)
    torno('manopla', [(0, 92), (5.5, 92), (6.5, 100), (6.5, 120), (5, 126), (0, 126)], lados=14, material=verm)
    esfera('ponteira', 5, z=128, material=la, seg=12)
    toro('anel', 5, 1.3, z=94, eixo='z', material=la, lados=14, seg=5)
    return {'tris': 900}


@peca('comporta', tris=2600, tex=256)
def comporta():
    """Comporta do dreno do Quebra-Mar: grade de ferro no chão (140 × 60) num caixilho de concreto, com o volante da
    válvula de um lado e um tubo de saída com cracas. O jato de água é do jogo."""
    conc = M.concreto('concreto', '#9a9890')
    fe = ferro('ferro_grade', '#383a40')
    craca = mat('craca', '#d8d0c0', rug=0.8, ruido=0.4, escala=0.3)
    verm = M.tinta('volante', '#b03a2a')
    for s in (-1, 1):
        caixa(f'caixilho_x{s}', 160, 8, 12, y=s * 36, material=conc, chanfro=1.5)
        caixa(f'caixilho_y{s}', 12, 8, 84, x=s * 76, material=conc, chanfro=1.5)
    for k in range(9):
        caixa(f'barra{k}', 4, 4, 62, x=-64 + k * 16, z=2, material=fe, chanfro=0.4)
    caixa('travessa', 140, 3, 4, z=4, material=fe, chanfro=0.3)
    # coluna da válvula com volante
    torno('coluna', [(0, 0), (10, 0), (8, 8), (6, 56), (0, 56)], lados=14, x=96, y=20, material=fe)
    toro('volante', 15, 2.4, x=96, y=20, z=60, eixo='z', material=verm, lados=24, seg=6)
    for k in range(4):
        a = math.tau * k / 4
        tubo(f'raio{k}', (96, 20, 60), (96 + math.cos(a) * 15, 20 + math.sin(a) * 15, 60), 1.5, material=verm, lados=6)
    # tubo de saída saindo do fundo, com cracas
    tubo('tubo', (-96, 60, 26), (-96, 10, 10), 15, material=fe, lados=16)
    toro('flange', 15, 3, x=-96, y=10, z=10, eixo='y', material=fe, lados=20, seg=6)
    for k in range(8):
        a = k * 0.8
        esfera(f'craca{k}', 3 + (k % 3), x=-96 + math.cos(a) * 15, y=30 + k * 3, z=18 + math.sin(a) * 15, material=craca, seg=8, achatar=0.7)
    return {'tris': 2600}
