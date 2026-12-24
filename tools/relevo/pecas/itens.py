# Peças 3D da fase 4 (itens novos, eventos e clima; simulação em src/engine/itens-novos.js): guarda-chuva de papel
# fechado e aberto, cesto de bao, vaporeira de bambu, gancho com corrente, croque de abordagem, bomba de fumaça, rede
# enrolada e aberta, pedra-pomes, coco, a caixa de carga que cai do mastro e o lampião de rua (aceso e quebrado).
# As mesmas funções desenham os sprites dos itens (tools/props/modelos/itens.py → assets/props/itens/): a peça da mão
# e a peça do cenário saem da mesma geometria. Unidades do jogo (lutador ≈ 230), pé em z = 0, x à direita, y para o
# fundo. Malhas enxutas e atlas 128: o pacote (assets/relevo/modelos.js) tem teto para todas as fases.
import math

import materiais as M
from comum import caixa, cilindro, esfera, girar, mat, mat_emissao, mover, pintar_se, prisma, rocha, torno, toro, tronco, tubo
from pecas._formas import caminho_tubo, elipsoide
from registro import peca


# ---------------------------------------------------------------- qualidade

_Q = {'k': 1.0}   # 1 nos sprites (render de 6 px por unidade); as peças do pacote 3D baixam para caber no teto


def L(n, minimo=5):
    """Lados/segmentos de uma volta na qualidade atual."""
    return max(minimo, int(round(n * _Q['k'])))


def C(ch):
    """Chanfro de peça pequena: some nas peças do pacote (o contorno de tinta já marca a quina)."""
    return ch if _Q['k'] >= 1 else 0


def _leve(fn, k=0.55):
    _Q['k'] = k
    try:
        return fn()
    finally:
        _Q['k'] = 1.0


# ---------------------------------------------------------------- materiais

def _papel_oleado(nome='papel_oleado', cor='#c4432c'):
    return M.papel_arroz(nome, cor)


def _bambu_claro(nome='bambu_claro', cor='#c8a466'):
    return M.bambu(nome, cor, escala=1.6)


def _ferro(nome='ferro_item', cor='#3a3c44', quanto=0.45):
    return M.ferro(nome, cor, quanto=quanto, escorrido=0.2)


# ---------------------------------------------------------------- ajudantes

def _cabo_curvo(nome, material, x=0.0, z=0.0, r=2.2, giro=1):
    """Cabo de guarda-chuva em J: desce reto de z + 26 até z + 8 e faz a curva por baixo (fundo em z + 2) subindo
    do lado `giro` (+1 = direita)."""
    R, cx, cz = 6.0, x + giro * 6.0, z + 8.0
    pts = [(x, 0, z + 26), (x, 0, z + 17), (x, 0, cz)]
    for k in range(1, 10):
        a = math.pi + math.pi * 1.1 * k / 9
        pts.append((cx + giro * R * math.cos(a), 0, cz + R * math.sin(a)))
    return caminho_tubo(nome, pts, [r] * len(pts), material=material, lados=8)


def _gancho_j(nome, material, z0, z1, larg, r0=3.2, r1=1.2, lados=8):
    """Gancho forjado em J: haste descendo de z1, curva com o fundo em z0 e a ponta subindo em +x, afinando."""
    R = larg / 2
    cx, cz = R, z0 + R
    pts = [(0, 0, z1), (0, 0, (z1 + cz) / 2), (0, 0, cz)]
    raios = [r0, r0, r0]
    for k in range(1, 12):
        t = k / 11
        a = math.pi + math.pi * 1.25 * t
        pts.append((cx + R * math.cos(a), 0, cz + R * math.sin(a)))
        raios.append(r0 + (r1 - r0) * t)
    return caminho_tubo(nome, pts, raios, material=material, lados=lados)


def _elo(nome, z, material, vira=False, R=4.2, r=1.25):
    """Elo oval da corrente (8,4 de largura × 12 de altura), centro em z; vira = 90° em volta de z."""
    ob = toro(nome, R, r, z=z, eixo='y', material=material, lados=L(10), seg=6, esc=(1.0, 1.45))
    if vira:
        girar(ob, 'z', 90, centro=(0, 0, z))
    return ob


# ---------------------------------------------------------------- guarda-chuva

def guarda_chuva_fechado(papel=None, haste=None, cabo=None, metal=None):
    """Fechado, de pé (24 × 104): cabo em J embaixo, haste de bambu, a copa de papel oleado enrolada (pregas) com a
    fita de amarrar e a ponteira de latão no alto. A mão pega perto do cabo."""
    papel = papel or _papel_oleado()
    haste = haste or _bambu_claro()
    cabo = cabo or M.laca('cabo_laca', '#5a2a1c', base='#2a1810', desgaste=0.35)
    metal = metal or M.latao('ponteira', '#b8904a', polido=0.6)
    fita = M.tecido('fita_guarda', '#2a3a5a', manchas=0.2)
    _cabo_curvo('cabo', cabo, x=0, z=0, r=2.3)
    tubo('haste', (0, 0, 24), (0, 0, 100), 1.5, material=haste, lados=8)
    torno('copa', [(1.6, 32), (4.2, 36), (8.4, 46), (9.6, 56), (8.8, 68), (6.2, 82), (3.4, 93), (1.4, 97)], lados=L(24),
          material=papel, ondas=(8, 0.9), cortes=(60, 64))
    torno('fita', [(9.7, 59.5), (9.9, 60.5), (9.9, 63.5), (9.7, 64.5)], lados=L(24), material=fita, tampa=(False, False))
    torno('ponteira', [(1.8, 96), (1.6, 100), (0.8, 104), (0, 104.5)], lados=L(10), material=metal)
    torno('anel', [(2.6, 30), (3.0, 31), (3.0, 33), (2.6, 34)], lados=L(12), material=metal)
    return {'pega': [0, -14], 'brilhos': []}


def guarda_chuva_aberto(papel=None, haste=None, cabo=None, metal=None):
    """Aberto (124 × 112): copa rasa de papel oleado com 16 gomos, barra pintada perto da borda e o anel do miolo,
    varetas de bambu por baixo, haste e cabo em J. É o que a mão segura no planar (pega no cabo)."""
    papel = papel or _papel_oleado()
    barra = M.papel_arroz('barra_guarda', '#e8b44a')
    haste = haste or _bambu_claro()
    cabo = cabo or M.laca('cabo_laca', '#5a2a1c', base='#2a1810', desgaste=0.35)
    metal = metal or M.latao('ponteira', '#b8904a', polido=0.6)
    copa = torno('copa', [(0, 88), (20, 87.4), (40, 85), (57, 81), (61.5, 80.4), (62, 81.6), (52, 88.6), (36, 97),
                          (18, 104), (6, 107.4), (0, 108)], lados=L(48), material=papel, ondas=(16, 1.4), cortes=(84, 86))
    pintar_se(copa, lambda x, y, z: 82.6 < z < 85.8 and math.hypot(x, y) > 38, barra)
    pintar_se(copa, lambda x, y, z: math.hypot(x, y) < 9, barra)
    for i in range(10):
        a = math.tau * (i + 0.5) / 10
        c, s = math.cos(a), math.sin(a)
        tubo(f'vareta{i}', (1.5 * c, 1.5 * s, 70), (40 * c, 40 * s, 84.4), 0.7, material=haste, lados=4)
    torno('miolo', [(2.4, 66), (3.4, 68), (3.4, 72), (2.4, 74)], lados=L(10), material=haste)
    tubo('haste', (0, 0, 24), (0, 0, 108), 1.5, material=haste, lados=8)
    _cabo_curvo('cabo', cabo, x=0, z=0, r=2.3)
    torno('ponteira', [(2.2, 107.6), (1.8, 110), (0.8, 112.5), (0, 113)], lados=L(10), material=metal)
    return {'pega': [0, -14], 'brilhos': []}


# ---------------------------------------------------------------- cestos de comida

def _aro(nome, r, z, material):
    """Aro de bambu dobrado em volta do cesto: faixa de 2,4 de altura, 1,2 para fora, quinas arredondadas."""
    if _Q['k'] >= 1:
        perfil = [(r - 0.2, z), (r + 0.8, z), (r + 1.2, z + 0.5), (r + 1.2, z + 1.9), (r + 0.8, z + 2.4), (r - 0.2, z + 2.4)]
    else:
        perfil = [(r - 0.2, z), (r + 1.2, z), (r + 1.2, z + 2.4), (r - 0.2, z + 2.4)]
    return torno(nome, perfil, lados=_volta(), material=material, tampa=(False, False))


def _volta():
    """Lados de um cesto: 32 no sprite, 12 na peça do pacote (sem redução depois: a redução amassa os aros)."""
    return 32 if _Q['k'] >= 1 else 12


def _cesto(nome, r, z, h, bam, aro, tampa_bao=False):
    """Um andar de vaporeira: parede de bambu trançado (pregas finas), aro de cima e de baixo."""
    torno(f'{nome}_parede', [(r, z), (r, z + h)], lados=_volta(), material=bam, tampa=(True, False), ondas=(32, 0.35) if _Q['k'] >= 1 else None)
    _aro(f'{nome}_aro0', r, z, aro)
    _aro(f'{nome}_aro1', r, z + h - 2.4, aro)


def cesto_bao():
    """Cesto de bao (42 × 30): vaporeira baixa de bambu com três baos brancos de prega torcida por cima. É o que cura."""
    bam = _bambu_claro('bambu_cesto', '#cfae6e')
    aro = M.bambu('aro_cesto', '#a8804a', escala=2.0)
    massa = M.tecido('massa_bao', '#f4ecdc', escala=0.6, manchas=0.15)
    _cesto('cesto', 20.4, 0, 13, bam, aro)
    # a esteira de dentro, onde os baos assentam
    torno('esteira', [(19.6, 6.4), (19.6, 7.0)], lados=_volta(), material=bam)
    for i, (x, y, s) in enumerate(((-9.5, 2.0, 1.0), (9.0, 3.0, 0.96), (0.0, -5.0, 1.04))):
        elipsoide(f'bao{i}', 9.2 * s, 9.2 * s, 7.6 * s, x=x, y=y, z=6.6 + 7.2 * s, material=massa, seg=L(14))
        torno(f'prega{i}', [(2.4 * s, 0), (1.2 * s, 2.0 * s), (0, 2.8 * s)], lados=8, x=x, y=y, z=6.6 + 14.2 * s, material=massa)
    return {'pega': [0, -14], 'brilhos': []}


def vaporeira():
    """Vaporeira de bambu (46 × 34): dois andares e a tampa abaulada com pegador, amarrada com uma cordinha."""
    bam = _bambu_claro('bambu_vapor', '#c09a5c')
    aro = M.bambu('aro_vapor', '#946c3a', escala=2.0)
    cord = M.corda('cordinha', '#a8323a', escala=2.0)
    _cesto('andar0', 22.6, 0, 11, bam, aro)
    _cesto('andar1', 22.6, 11.2, 11, bam, aro)
    torno('tampa', [(22.8, 22.2), (22.4, 24.4), (19, 28), (12, 30.6), (4, 31.6), (0, 31.8)], lados=_volta(), material=bam,
          ondas=(32, 0.25) if _Q['k'] >= 1 else None)
    _aro('aro_tampa', 22.6, 22.0, aro)
    torno('pegador', [(3.2, 31), (3.6, 32.4), (2.6, 34.4), (0, 34.6)], lados=8, material=aro)
    for s in (-1, 1):
        tubo(f'corda{s}', (s * 23.4, -1, 2), (s * 23.4, -1, 24), 0.8, material=cord, lados=5)
    return {'pega': [0, -16], 'brilhos': []}


# ---------------------------------------------------------------- gancho e croque

def gancho_corrente():
    """Gancho de içar com corrente (30 × 70): gancho forjado em J embaixo (ponta para +x), olhal, cinco elos subindo
    e a argola grande do alto, por onde a mão segura e gira a corrente."""
    fe = _ferro('ferro_gancho_item', '#3a3c44', 0.5)
    fe2 = _ferro('ferro_corrente_item', '#4a4c54', 0.35)
    _gancho_j('gancho', fe, 0, 26, 18, r0=3.0, r1=1.0)
    toro('olhal', 3.6, 1.6, z=29.5, eixo='y', material=fe, lados=L(12), seg=6)
    for k in range(4):
        _elo(f'elo{k}', 36 + k * 7.6, fe2, vira=bool(k % 2))
    toro('argola', 6.8, 1.6, z=63.5, eixo='y', material=fe, lados=L(16), seg=6)
    return {'pega': [0, -60], 'brilhos': []}


def croque():
    """Croque de abordagem (26 × 96): vara de madeira com empunhadura de corda e a cabeça de ferro com a ponta reta e o
    gancho virado para trás."""
    md = M.madeira('vara_croque', '#8a6038', veio='z', escala=2.0, desgaste=0.5)
    fe = _ferro('ferro_croque', '#40424a', 0.45)
    cd = M.corda('corda_croque', '#b89a68', escala=2.2)
    cilindro('vara', 2.3, 80, z=0, lados=L(10), material=md, chanfro=C(0.4))
    cilindro('empunhadura', 2.9, 16, z=8, lados=L(10), material=cd, chanfro=C(0.3))
    torno('ponteira_baixo', [(2.5, -0.5), (2.6, 3), (2.3, 4)], lados=L(10), material=fe)
    torno('alvado', [(2.8, 74), (3.3, 76), (3.0, 84), (2.2, 86)], lados=L(10), material=fe)
    torno('espeto', [(2.2, 85.5), (1.6, 90), (0.2, 96)], lados=8, material=fe)
    pts = [(0, 0, 82), (4, 0, 84), (8.6, 0, 88.6), (11, 0, 93), (10.4, 0, 96), (8.2, 0, 96.6)]
    caminho_tubo('gancho', pts, [2.2, 2.1, 1.9, 1.6, 1.2, 0.6], material=fe, lados=8)
    return {'pega': [0, -16], 'brilhos': []}


# ---------------------------------------------------------------- bomba de fumaça

def bomba_fumaca():
    """Bomba de fumaça (30 × 32): bola de barro escuro com o gargalo, amarrada em cruz com cordão, o selo de papel
    vermelho e o pavio torcido no alto."""
    barro = M.ceramica('barro_bomba', '#4a4440', escura='#2a2624', craquele=0.6)
    cd = M.corda('cordao_bomba', '#c8b08a', escala=3.0)
    selo = M.papel_arroz('selo_bomba', '#c42e2a')
    pav = M.corda('pavio', '#6a5a44', escala=4.0)
    esfera('bola', 12.6, z=12.6, material=barro, seg=L(20))
    torno('gargalo', [(4.6, 23), (3.6, 25.6), (3.8, 27), (0, 27.2)], lados=L(12), material=barro)
    toro('cordao0', 12.9, 0.8, z=12.6, eixo='y', material=cd, lados=L(24), seg=5)
    ob = toro('cordao1', 12.9, 0.8, z=12.6, eixo='y', material=cd, lados=L(24), seg=5)
    girar(ob, 'z', 90, centro=(0, 0, 12.6))
    toro('cordao2', 4.0, 0.7, z=24.4, eixo='z', material=cd, lados=L(12), seg=4)
    prisma('selo', [(-4, 6), (4, 6), (4.6, 15), (-4.6, 15)], 0.6, y=-12.4, material=selo, chanfro=C(0.1))
    caminho_tubo('pavio', [(0, 0, 26.6), (0.4, 0, 28.6), (1.8, 0, 30.4), (3.6, 0, 31.4)], [0.9, 0.9, 0.8, 0.7], material=pav, lados=5)
    return {'pega': [0, -14], 'brilhos': []}


# ---------------------------------------------------------------- rede

def rede_enrolada():
    """Rede de pesca enrolada (46 × 34): rolo deitado de malha de fio (pregas), três boias de cortiça presas no rolo e
    duas amarras de corda."""
    fio = M.corda('fio_rede', '#7a8a6a', escala=3.5)
    cor = M.madeira('cortica', '#c8925a', veio='x', escala=3.0, nos=False, desgaste=0.3)
    cd = M.corda('amarra_rede', '#b89a68', escala=2.4)
    ob = torno('rolo', [(0, -20), (10.6, -20), (12.6, -17), (13, 0), (12.6, 17), (10.6, 20), (0, 20)], lados=L(16),
               material=fio, ondas=(10, 0.8))
    girar(ob, 'y', 90)
    mover(ob, 0, 0, 13)
    for s in (-1, 1):
        ob = toro(f'amarra{s}', 13.3, 0.9, x=s * 11, z=13, eixo='x', material=cd, lados=L(18), seg=5)
    for i, (x, a) in enumerate(((-15, -0.4), (2, 0.25), (16, -0.15))):
        c = cilindro(f'boia{i}', 3.6, 7, x=x, y=-12.4, z=25.6, eixo='x', lados=L(10), material=cor, chanfro=C(0.6))
        girar(c, 'y', math.degrees(a), centro=(x, -12.4, 25.6))
    caminho_tubo('aba', [(-20, -9, 4), (-23, -8, 2), (-25, -6, 0.8)], [1.6, 1.4, 1.0], material=fio, lados=5)
    return {'pega': [0, -16], 'brilhos': []}


def rede_aberta(n=7, m=6):
    """Rede aberta (130 × 100) no plano da tela: malha de fios com folga (cada fio cai um pouco entre os nós),
    boias de cortiça na corda de cima e chumbadas na de baixo. Cai sobre quem ela prende."""
    fio = M.corda('fio_rede', '#7a8a6a', escala=3.5)
    cor = M.madeira('cortica', '#c8925a', veio='x', escala=3.0, nos=False, desgaste=0.3)
    chumbo = _ferro('chumbo', '#5a5c64', 0.1)
    cd = M.corda('tralha', '#b89a68', escala=2.4)
    W, H, z0 = 124.0, 92.0, 4.0
    xs = [-W / 2 + W * i / n for i in range(n + 1)]
    zs = [z0 + H * j / m for j in range(m + 1)]

    def bojo(x, z):
        # a rede jogada não fica plana: bojo para a frente no meio e caída embaixo
        u, w = x / (W / 2), (z - z0) / H
        return -10 * (1 - u * u) * math.sin(math.pi * w), -3 * (1 - u * u) * math.sin(math.pi * w)

    for j, z in enumerate(zs):
        pts = []
        nk = L(15, 8)
        for k in range(nk):
            x = -W / 2 + W * k / (nk - 1)
            dy, dz = bojo(x, z)
            pts.append((x, dy, z + dz - (1.6 * math.sin(math.pi * ((x + W / 2) / (W / n) % 1.0)) if 0 < j < m else 0)))
        caminho_tubo(f'linha{j}', pts, [1.5 if j in (0, m) else 0.75] * len(pts), material=cd if j in (0, m) else fio, lados=4)
    for i, x in enumerate(xs):
        pts = []
        nk = L(11, 6)
        for k in range(nk):
            z = z0 + H * k / (nk - 1)
            dy, dz = bojo(x, z)
            pts.append((x + 1.2 * math.sin(math.pi * k / (nk - 1)) * (1 if i % 2 else -1), dy, z + dz))
        caminho_tubo(f'coluna{i}', pts, [0.75] * len(pts), material=fio, lados=4)
    for i in range(n):
        x = (xs[i] + xs[i + 1]) / 2
        dy, dz = bojo(x, z0 + H)
        cilindro(f'boia{i}', 3.4, 7.4, x=x, y=dy, z=z0 + H + dz, eixo='x', lados=8, material=cor, chanfro=C(0.6))
        dy, dz = bojo(x, z0)
        elipsoide(f'chumbada{i}', 2.6, 2.2, 3.4, x=x, y=dy, z=z0 + dz, material=chumbo, seg=6)
    return {'pega': [0, -50], 'brilhos': []}


# ---------------------------------------------------------------- bolas

def pedra_pomes():
    """Pedra-pomes lunar (34 × 34): bola de pedra clara e leve, cheia de poros (quica longe)."""
    pd = M.pedra('pomes', '#c9c4ba', escura='#7a766e', salpico=0.95, escala=2.2)
    ob = rocha('pomes', 33, 33, 33, semente=7, ruido=0.1, material=pd, sub=3, base=0.04)
    poro = mat('poro', '#4a4640', rug=1.0)
    for i in range(10):
        a, b = 0.9 + 0.62 * i, 0.55 + 0.21 * i
        R = 15.4
        x, y, z = R * math.sin(b) * math.cos(a), -R * math.sin(b) * abs(math.sin(a)) - 0.4, 16.5 + R * math.cos(b)
        esfera(f'poro{i}', 1.8 + (i % 3) * 0.6, x=x, y=y, z=z, material=poro, seg=8)
    return {'pega': [0, -17], 'brilhos': []}


def coco():
    """Coco com casca (32 × 32): fibra marrom em faixas, ponta mais escura e o resto do talo no alto."""
    cs = M.corda('fibra_coco', '#7a5430', escala=1.4)
    tl = M.casca('talo_coco', '#4a3624')
    elipsoide('coco', 15.6, 14.6, 15.4, z=15.6, material=cs, seg=L(16, 12), incl=8)
    torno('talo', [(4.2, 29.4), (3.2, 31.2), (1.6, 32.2), (0, 32.4)], lados=L(10), x=1.2, material=tl)
    return {'pega': [0, -16], 'brilhos': []}


# ---------------------------------------------------------------- caixa de carga (Convés)

def caixa_carga(w=72, h=66, d=56):
    """Caixa de carga do Convés (72 × 66 × 56): tábuas grossas com moldura, as duas diagonais da frente, cantoneiras
    de ferro, o selo pintado (âncora num círculo) e a lingada de corda passando por cima com a alça do guindaste."""
    tb = M.madeira('tabua_carga', '#9a6c3e', veio='x', escala=1.4, desgaste=0.6)
    tv = M.madeira('moldura_carga', '#7a5230', veio='z', escala=1.4, desgaste=0.6)
    fe = _ferro('cantoneira_carga', '#34363c', 0.6)
    cd = M.corda('lingada', '#b89a68', escala=1.4)
    tinta = mat('selo_carga', '#2c3a52', rug=0.9)
    caixa('miolo', w - 4, h - 4, d - 4, z=2, material=tb, chanfro=C(0.4))
    for i in range(4):
        caixa(f'tabua{i}', w - 9, (h - 14) / 4 - 1.4, 2.6, y=-d / 2 + 0.6, z=6 + i * ((h - 14) / 4 + 0.4) + 1, material=tb, chanfro=C(0.4))
    for zz in (0, h - 6):
        caixa(f'trav{zz}', w, 6, d + 1.4, z=zz, material=tv, chanfro=C(0.6))
    for sx in (-1, 1):
        caixa(f'mont{sx}', 6, h, d + 1.4, x=sx * (w / 2 - 3), material=tv, chanfro=C(0.6))
        for zz in (0, h - 9):
            caixa(f'cant{sx}{zz}', 10, 9, 1.4, x=sx * (w / 2 - 5), y=-d / 2 - 1.2, z=zz, material=fe, chanfro=C(0.2))
    for s in (-1, 1):
        comp = math.hypot(w - 12, h - 12)
        ob = caixa(f'diag{s}', comp, 5, 2.4, y=-d / 2 - 1.0, z=h / 2 - 2.5, material=tv, chanfro=C(0.4))
        girar(ob, 'y', s * math.degrees(math.atan2(h - 12, w - 12)), centro=(0, -d / 2 - 1, h / 2))
    toro('selo', 9.6, 1.2, x=0, y=-d / 2 - 2.6, z=h / 2, eixo='y', material=tinta, lados=L(24), seg=4)
    tubo('selo_haste', (0, -d / 2 - 2.6, h / 2 - 6), (0, -d / 2 - 2.6, h / 2 + 7), 1.0, material=tinta, lados=4)
    tubo('selo_braco', (-5, -d / 2 - 2.6, h / 2 + 3.4), (5, -d / 2 - 2.6, h / 2 + 3.4), 0.9, material=tinta, lados=4)
    for s in (-1, 1):
        caminho_tubo(f'corda{s}', [(s * 18, -d / 2 - 2.0, 8), (s * 18, -d / 2 - 2.4, h - 4), (s * 16, -d / 4, h + 2.2),
                                   (s * 9, 0, h + 14), (0, 0, h + 20)], [1.8] * 5, material=cd, lados=6)
    toro('alca', 4.6, 1.6, z=h + 24, eixo='y', material=cd, lados=L(12), seg=5)
    return {'pega': [0, -h / 2], 'brilhos': []}


# ---------------------------------------------------------------- lampião de rua (Beco, Abismo)

def lampiao(aceso=True, w=44, h=70):
    """Lampião de rua pendurado (44 × 70 de corpo, haste até z ≈ 210): chapéu de ferro, quatro montantes, vidros
    (acesos ou quebrados), a base com pingadeira e a haste com argola. Origem embaixo do corpo."""
    fe = _ferro('ferro_lampiao', '#2e3036', 0.35)
    vidro = mat_emissao('vidro_aceso', '#ffd890', 2.2) if aceso else mat('vidro_apagado', '#2a2c34', rug=0.3)
    chama = mat_emissao('chama_lampiao', '#fff2c8', 3.2)
    torno('base', [(0, 0), (6, 0), (12, 3), (17, 8), (17, 11), (0, 11)], lados=8, material=fe, fase=math.pi / 8)
    tronco('chapeu', w, w * 0.8, 6, 5, 16, z=h - 16, material=fe, chanfro=C(0.6))
    tronco('aba', w + 6, w * 0.8 + 6, w + 2, w * 0.8 + 2, 3, z=h - 17, material=fe, chanfro=C(0.3))
    torno('topo', [(4, h), (4, h + 6), (2, h + 8)], lados=8, material=fe)
    for sx in (-1, 1):
        for sy in (-1, 1):
            tubo(f'mont{sx}{sy}', (sx * 15, sy * 12, 10), (sx * 19, sy * 15, h - 16), 1.3, material=fe, lados=5)
    if aceso:
        tronco('vidros', 30, 24, 37, 29, h - 27, z=10.5, material=vidro, chanfro=0)
        esfera('chama', 3.2, z=30, material=chama, seg=L(10), achatar=1.7)
    else:
        # cacos que ficaram presos na moldura e o pavio apagado
        for i, (x, z, a) in enumerate(((-12, 16, 20), (13, 40, -14), (-14, 44, 8), (10, 18, -30))):
            ob = prisma(f'caco{i}', [(-4, -6), (5, -4), (1, 7)], 0.6, y=-13.6, material=vidro, chanfro=0)
            girar(ob, 'y', a)
            mover(ob, x, 0, z)
        tubo('pavio', (0, 0, 11), (1.2, 0, 19), 0.9, material=fe, lados=4)
    tubo('haste', (0, 0, h + 7), (0, 0, h + 120), 1.8, material=fe, lados=6)
    for k in range(3):
        _elo(f'elo{k}', h + 126 + k * 7.6, fe, vira=bool(k % 2))
    toro('argola', 5.6, 1.4, z=h + 152, eixo='y', material=fe, lados=L(12), seg=5)
    return {'pega': [0, -h / 2], 'brilhos': []}


# ---------------------------------------------------------------- peças do Relevo (atlas 128, malhas enxutas)

@peca('guarda-chuva-fechado', tris=280, tex=128, ao=0.4)
def p_guarda_fechado():
    _leve(lambda: guarda_chuva_fechado())
    return {'tris': 280}


@peca('guarda-chuva-aberto', tris=640, tex=128, ao=0.4)
def p_guarda_aberto():
    _leve(lambda: guarda_chuva_aberto())
    return {'tris': 640}


@peca('cesto-bao', tris=500, tex=128, ao=0.5)
def p_cesto_bao():
    _leve(lambda: cesto_bao())
    return {'tris': 500}


@peca('vaporeira', tris=600, tex=128, ao=0.5)
def p_vaporeira():
    _leve(lambda: vaporeira())
    return {'tris': 600}


@peca('gancho-corrente', tris=320, tex=128, ao=0.5)
def p_gancho():
    _leve(lambda: gancho_corrente())
    return {'tris': 320}


@peca('croque', tris=300, tex=128, ao=0.45)
def p_croque():
    _leve(lambda: croque())
    return {'tris': 300}


@peca('bomba-fumaca', tris=280, tex=128, ao=0.45)
def p_bomba():
    _leve(lambda: bomba_fumaca())
    return {'tris': 280}


@peca('rede-enrolada', tris=400, tex=128, ao=0.55)
def p_rede_enrolada():
    _leve(lambda: rede_enrolada())
    return {'tris': 400}


@peca('rede-aberta', tris=520, tex=128, ao=0.3)
def p_rede_aberta():
    _leve(lambda: rede_aberta())
    return {'tris': 520}


@peca('pedra-pomes', tris=160, tex=128, ao=0.5)
def p_pomes():
    _leve(lambda: pedra_pomes())
    return {'tris': 160}


@peca('coco', tris=220, tex=128, ao=0.45)
def p_coco():
    _leve(lambda: coco())
    return {'tris': 220}


@peca('caixa-carga', tris=620, tex=128, ao=0.55)
def p_caixa_carga():
    _leve(lambda: caixa_carga())
    return {'tris': 620}


@peca('lampiao-rua', tris=380, tex=128, ao=0.45)
def p_lampiao():
    _leve(lambda: lampiao(True))
    return {'tris': 380}


@peca('lampiao-rua-quebrado', tris=380, tex=128, ao=0.45)
def p_lampiao_quebrado():
    _leve(lambda: lampiao(False))
    return {'tris': 380}
