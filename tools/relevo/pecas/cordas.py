# Peças 3D da fase 2 (cordas, tirolesa e pêndulos; simulação em src/engine/cordas.js): gomos de corda, cipó e
# corrente que o jogo empilha seguindo o estado da simulação (InstancedMesh), os pontos de amarração de cada corda
# (moitão do Convés, colmo do Bambuzal, carro da ponte rolante da Fundição, rocha flutuante do Abismo), as peças da
# tirolesa (suporte de cima, estaca de baixo, batente e carrinho com guidão) e os pesos dos pêndulos (gancho da
# Fundição, sino do Templo e a viga dele; a âncora do Convés é a de tools/relevo/pecas/mar.py).
# Unidades do jogo (lutador ≈ 230), x direita, y para o fundo, z para cima. A origem de cada modelo é o ponto por onde
# o jogo o posiciona (ponta de corda, ponto de amarração, linha do cabo), descrita em cada peça.
import math

import bmesh
from mathutils import Vector

from comum import U, _obj, caixa, cilindro, esfera, girar, mat, mat_emissao, mover, prisma, rocha, torno, toro, tubo
from registro import peca
from pecas._formas import caminho_tubo, elipsoide
import materiais as M


# ---------------------------------------------------------------- ajudantes

def ferro(nome='ferro', cor='#3a3c44', quanto=0.45):
    return M.ferro(nome, cor, quanto=quanto)


def helice(nome, rh, rs, z0, z1, giro, fase, material=None, passos=6, lados=7, raio=None):
    """Perna de corda: tubo de raio rs cujo centro anda numa hélice de raio rh em volta do eixo z, de z0 a z1,
    girando `giro` radianos a partir de `fase`. O anel de cada passo usa o raio e a binormal da hélice (simétrico
    em volta de z): gomos iguais emendados casam ponta com ponta. raio(t) muda o raio do tubo ao longo (0..1)."""
    bm = bmesh.new()
    aneis = []
    for i in range(passos + 1):
        t = i / passos
        a = fase + giro * t
        z = z0 + (z1 - z0) * t
        c = Vector((rh * math.cos(a), rh * math.sin(a), z))
        rad = Vector((math.cos(a), math.sin(a), 0))
        tang = Vector((-rh * math.sin(a) * giro, rh * math.cos(a) * giro, z1 - z0)).normalized()
        bi = tang.cross(rad).normalized()
        r = rs * (raio(t) if raio else 1.0)
        aneis.append([bm.verts.new((c + (rad * math.cos(b) + bi * math.sin(b)) * r) * U)
                      for b in (math.tau * j / lados for j in range(lados))])
    for A, B in zip(aneis, aneis[1:]):
        for j in range(lados):
            k = (j + 1) % lados
            bm.faces.new((A[j], A[k], B[k], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=True, angulo=0)


def tubo_plano(nome, pts, raios, material=None, lados=10, y=0.0):
    """Tubo ao longo de uma curva no plano x-z (pts = [(x, z)]), seção redonda com raios[i]; o referencial é o
    normal no plano e o eixo y (sem torção). Pontas fechadas."""
    bm = bmesh.new()
    aneis = []
    n = len(pts)
    for i, (x, z) in enumerate(pts):
        xa, za = pts[max(0, i - 1)]
        xb, zb = pts[min(n - 1, i + 1)]
        tx, tz = xb - xa, zb - za
        L = math.hypot(tx, tz) or 1.0
        nx, nz = -tz / L, tx / L
        r = raios[i]
        aneis.append([bm.verts.new(((x + nx * math.cos(b) * r) * U, (y + math.sin(b) * r) * U, (z + nz * math.cos(b) * r) * U))
                      for b in (math.tau * j / lados for j in range(lados))])
    for A, B in zip(aneis, aneis[1:]):
        for j in range(lados):
            k = (j + 1) % lados
            bm.faces.new((A[j], A[k], B[k], B[j]))
    bm.faces.new(list(reversed(aneis[0])))
    bm.faces.new(aneis[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(nome, bm, material, suave=True, angulo=50)


def folha(nome, comp, larg, material, base=(0, 0, 0), dirx=0.0, dirz=-1.0, giro=0.0, curva=0.25, esp=0.8):
    """Folha lanceolada fina (lâmina com espessura), da base para a direção (dirx, dirz) no plano x-z, girada em
    volta do próprio eixo (giro, graus) e um pouco curvada."""
    pts = []
    n = 6
    for i in range(n + 1):
        t = i / n
        w = larg * math.sin(math.pi * min(1.0, t * 1.1)) * (1 - t * 0.35)
        pts.append((t * comp, w / 2 + curva * comp * t * t))
    pts += [(t * comp, -w / 2 + curva * comp * t * t) for t, w in
            ((i / n, larg * math.sin(math.pi * min(1.0, i / n * 1.1)) * (1 - i / n * 0.35)) for i in range(n - 1, 0, -1))]
    ob = prisma(nome, pts, esp, material=material, chanfro=0)
    girar(ob, 'x', giro)
    ang = math.degrees(math.atan2(dirz, dirx))
    girar(ob, 'y', -ang)
    mover(ob, *base)
    return ob


def elo(nome, x=0, y=0, z=0, plano='xz', material=None, comp=20, larg=12, r=2.4, lados=12, seg=6):
    """Elo oval: comprimento externo `comp` em z, largura externa `larg`; (x, y, z) = centro. plano 'xz' ou 'yz'."""
    ob = toro(nome, 1.0, r, eixo='y', material=material, lados=lados, seg=seg, esc=((larg - 2 * r) / 2, (comp - 2 * r) / 2))
    if plano == 'yz':
        girar(ob, 'z', 90)
    mover(ob, x, y, z)
    return ob


# ---------------------------------------------------------------- gomos (o jogo empilha seguindo a simulação)

@peca('corda-gomo', tris=260, tex=128, ao=0.6)
def corda_gomo():
    """Gomo de corda de cânhamo, três pernas torcidas de z = 0 a z = 20 (120° de torção por gomo: emendado no
    seguinte, cada perna continua na vizinha). Origem no centro da ponta de baixo."""
    cd = M.corda('corda', '#b08a5a', escala=1.4)
    for i in range(3):
        helice(f'perna{i}', 2.05, 2.3, 0, 20, math.tau / 3, math.tau * i / 3, material=cd, passos=7, lados=6)
    return {'tris': 260}


@peca('cipo-gomo', tris=320, tex=128, ao=0.5)
def cipo_gomo():
    """Gomo de cipó, z = 0 a 20, raio 3,6 nas pontas (centradas, para emendar), nodoso no meio, com uma folhinha num
    talo fino. Origem no centro da ponta de baixo."""
    cs = M.casca('casca_cipo', '#4a4a30')
    fl = M.folhagem('folha_cipo', '#4f7a34', clara='#86a858')
    perfil = [(3.6, 0), (3.75, 3.5), (4.3, 7.5), (4.7, 10), (4.4, 12.5), (3.9, 16), (3.6, 20)]
    torno('cipo', perfil, lados=9, material=cs, tampa=(False, False), ondas=(3, 0.22), fase=0.7)
    for k, (a, z, r) in enumerate(((2.2, 6.0, 1.5), (4.4, 13.5, 1.3))):
        esfera(f'no{k}', r, x=4.1 * math.cos(a), y=4.1 * math.sin(a), z=z, material=cs, seg=6, achatar=0.8)
    tubo('talo', (3.6, -1.0, 10.5), (7.0, -2.2, 12.5), 0.6, 0.45, material=cs, lados=4)
    folha('folha', 14, 6, fl, base=(6.8, -2.2, 12.4), dirx=1.0, dirz=-0.25, giro=-25, curva=-0.18)
    return {'tris': 320}


@peca('corrente-elo', tris=160, tex=128, ao=0.5)
def corrente_elo():
    """Elo oval de ferro no plano x-z, de z = -3 a 17 (comprimento 20, largura 12, fio 2,4). No jogo os elos vão a
    cada 14 unidades, alternando 90° em volta de z. Origem (0, 0, 0)."""
    fe = ferro('ferro_elo', '#34363e', 0.55)
    elo('elo', z=7, material=fe, lados=12, seg=6)
    return {'tris': 160}


# ---------------------------------------------------------------- pontos de amarração

@peca('moitao', tris=1500, tex=256)
def moitao():
    """Moitão de madeira dura do Convés: duas bochechas arredondadas (28 × 18 × 44, z de 6 a 50) com a roldana de
    bronze entre elas, cinta de ferro em volta, olhal em cima até z ≈ 78 e o sapatilho por onde a corda sai embaixo,
    em (0, 0, 0)."""
    md = M.madeira('madeira_moitao', '#6a4a2e', veio='z', escala=1.6)
    fe = ferro('ferro_moitao')
    br = M.bronze('bronze_roldana', '#9a6a34', patina='#3f6e5a', quanto=0.3)
    cd = M.corda('corda_moitao', '#b08a5a', escala=1.4)
    # contorno de estádio no plano x-z
    out = []
    for i in range(10):
        a = math.pi * i / 9
        out.append((14 * math.cos(a), 36 + 14 * math.sin(a)))
    for i in range(10):
        a = math.pi + math.pi * i / 9
        out.append((14 * math.cos(a), 20 + 14 * math.sin(a)))
    for s in (-1, 1):
        prisma(f'bochecha{s}', out, 6, y=s * 6, material=md, chanfro=1.6)
    prisma('miolo', [(x * 0.55, (z - 28) * 0.9 + 28) for x, z in out], 6.2, material=md, chanfro=0)
    cilindro('roldana', 11, 7, z=28, eixo='y', lados=20, material=br, chanfro=0.6)
    toro('canal', 11, 1.2, z=28, eixo='y', material=br, lados=20, seg=4)
    for s in (-1, 1):
        cilindro(f'pino{s}', 4, 3, y=s * 10, z=28, eixo='y', lados=12, material=fe, chanfro=0.5)
    # cinta de ferro em volta (no plano x-z) e o olhal no alto
    toro('cinta', 1.0, 1.7, z=28, eixo='y', material=fe, lados=28, seg=6, esc=(15.6, 23.6))
    tubo('haste', (0, 0, 51), (0, 0, 60), 3.0, material=fe, lados=10)
    cilindro('colar', 4.6, 3, z=58, lados=12, material=fe, chanfro=0.5)
    toro('olhal', 8, 2.4, z=69, eixo='y', material=fe, lados=18, seg=6)
    # sapatilho embaixo com a ponta da corda
    toro('sapatilho', 3.6, 1.3, z=3.2, eixo='y', material=fe, lados=12, seg=5)
    tubo('alca', (0, 0, 5), (0, 0, 7.5), 1.6, material=fe, lados=8)
    tubo('corda_volta', (0, -1.5, 3), (0, -1.5, -1), 2.2, material=cd, lados=8)
    return {'tris': 1500}


@peca('cipo-galho', tris=2200, tex=256)
def cipo_galho():
    """Colmo grosso de bambu deitado em x (300 de comprimento, raio 10, nós a cada 50, eixo em z = 16), um cipó
    dando 4 voltas no meio e descendo até terminar em (0, 0, 0); folhas no cipó e raminhos de bambu nas pontas."""
    bb = M.bambu('bambu_galho', '#6a8a3e')
    no = M.bambu('bambu_no', '#7c8e48')
    cs = M.casca('casca_cipo', '#4a4a30')
    fl = M.folhagem('folha_cipo', '#4f7a34', clara='#86a858')
    flb = M.folhagem('folha_bambu', '#5d8a3a', clara='#9cbc62')
    perfil = [(9.2, -150), (10, -148)]
    for k in range(6):
        z = -150 + 50 * k
        perfil += [(10, z + 2), (10.9, z + 50 - 1.5), (10.2, z + 50)] if k < 5 else [(10, z + 2), (10, z + 48), (9.2, z + 50)]
    perfil = [p for p in perfil if p[1] <= 150]
    ob = torno('colmo', perfil, lados=14, material=bb, cortes=tuple(-100 + 50 * k for k in range(5)))
    girar(ob, 'y', 90)
    mover(ob, 0, 0, 16)
    for k in range(5):
        x = -100 + 50 * k
        toro(f'anel{k}', 10.6, 1.0, x=x, z=16, eixo='x', material=no, lados=14, seg=4)
    # cipó: 4 voltas apertadas em volta do colmo, depois desce até a origem
    pts, rr = [], []
    n = 40
    for i in range(n + 1):
        t = i / n
        a = -math.pi / 2 + math.tau * 4 * t
        x = -22 + 44 * t
        pts.append((x, 12.4 * math.cos(a) * 0.95, 16 + 12.4 * math.sin(a)))
        rr.append(2.3)
    pts += [(23, -1.5, 2.0), (12, -0.8, -1.2), (3, -0.2, -0.6), (0, 0, 0)]
    rr += [2.4, 2.6, 3.0, 3.4]
    caminho_tubo('cipo', pts, rr, material=cs, lados=6, tampa=False)
    for k, (x, y, z, dx, dz, g) in enumerate(((-18, -12, 9, -0.6, -1, 20), (6, -12, 4, 0.4, -1, -30), (19, -11, 22, 1, 0.3, 40))):
        folha(f'folha_cipo{k}', 15, 7, fl, base=(x, y, z), dirx=dx, dirz=dz, giro=g, curva=0.15)
    # raminhos com folhas de bambu nas pontas
    for s in (-1, 1):
        x0 = s * 128
        tubo(f'rama{s}', (x0, -2, 24), (x0 + s * 26, -6, 44), 1.4, 0.8, material=no, lados=5)
        for k, (dx, dz, g) in enumerate(((1.0, -0.4, 10), (0.7, -0.9, -20), (0.2, -1.0, 40), (1.0, 0.1, -50))):
            folha(f'fb{s}{k}', 34, 6, flb, base=(x0 + s * (14 + k * 3), -6 - k, 36 + k * 2), dirx=s * dx, dirz=dz, giro=g, curva=0.1)
    return {'tris': 2200}


@peca('guindaste-carro', tris=2600, tex=256)
def guindaste_carro():
    """Carro de ponte rolante da Fundição: trecho de viga I em x (360, mesa 26, altura 34, z 56..90), quatro rodas
    com friso na mesa de baixo, chapas laterais amarelas penduradas, tambor do guincho com voltas de corrente e a
    corrente saindo pela guia embaixo, em (0, 0, 0)."""
    fe = ferro('ferro_viga', '#3e4048', 0.4)
    fe2 = ferro('ferro_roda', '#2e3036', 0.35)
    am = M.tinta('amarelo', '#d8a020', base='#4a4a50', lascas=0.45, sujeira=0.5)
    pr = mat('borracha', '#1c1c20', rug=0.9)
    # viga I
    caixa('mesa_baixo', 360, 4, 26, z=56, material=fe, chanfro=0.6)
    caixa('alma', 360, 26, 4, z=60, material=fe, chanfro=0.4)
    caixa('mesa_cima', 360, 4, 26, z=86, material=fe, chanfro=0.6)
    for x in (-150, -75, 0, 75, 150):
        for s in (-1, 1):
            caixa(f'enrijecedor{x}{s}', 3, 26, 10, x=x, y=s * 7, z=60, material=fe, chanfro=0.3)
    # rodas na mesa de baixo (um de cada lado da alma) e eixos até as chapas
    for x in (-24, 24):
        for s in (-1, 1):
            cilindro(f'roda{x}{s}', 7, 6, x=x, y=s * 8.5, z=67, eixo='y', lados=16, material=fe2, chanfro=0.5)
            cilindro(f'friso{x}{s}', 8.6, 1.6, x=x, y=s * 5.6, z=67, eixo='y', lados=16, material=fe2, chanfro=0.2)
            tubo(f'eixo{x}{s}', (x, s * 11.5, 67), (x, s * 17, 67), 2.2, material=fe, lados=8)
    # chapas laterais amarelas com parafusos
    for s in (-1, 1):
        prisma(f'chapa{s}', [(-38, 14), (38, 14), (38, 64), (30, 76), (-30, 76), (-38, 64)], 3, y=s * 18.5, material=am, chanfro=0.8)
        for x, z in ((-24, 67), (24, 67), (-30, 22), (30, 22), (0, 22)):
            cilindro(f'porca{s}{x}{z}', 2.2, 2, x=x, y=s * 20.5, z=z, eixo='y', lados=6, material=fe, chanfro=0)
        caixa(f'faixa{s}', 76, 4, 0.6, y=s * 20.3, z=40, material=pr, chanfro=0)
    caixa('travessa', 76, 6, 34, z=12, material=am, chanfro=0.8)
    # tambor do guincho (eixo y, entre as chapas) com voltas de corrente
    cilindro('tambor', 10, 32, z=38, eixo='y', lados=18, material=fe2, chanfro=0.6)
    for s in (-1, 1):
        cilindro(f'aba{s}', 13, 2, y=s * 15, z=38, eixo='y', lados=18, material=fe, chanfro=0.4)
    for k in range(6):
        toro(f'volta{k}', 11.6, 1.8, y=-11 + k * 4.4, z=38, eixo='y', material=fe, lados=16, seg=4)
    caixa('motor', 22, 22, 18, x=-50, y=0, z=26, material=am, chanfro=1.2)
    cilindro('motor_tampa', 8, 4, x=-63, z=37, eixo='x', lados=12, material=fe, chanfro=0.4)
    # guia da corrente e a corrente descendo até a origem
    torno('guia', [(4.2, 0), (7.4, 0), (6.4, 4), (6, 8), (6.6, 12), (0, 12)], lados=12, material=fe, tampa=(False, True))
    tubo('corrente_tambor', (0, 0, 27), (0, 0, 12), 1.6, material=fe2, lados=6)
    for k, z in enumerate((14.5, 21.5)):
        elo(f'elo{k}', z=z, plano='xz' if k % 2 else 'yz', material=fe2, comp=10, larg=7, r=1.5, lados=10, seg=5)
    return {'tris': 2600}


@peca('ancora-rocha', tris=1800, tex=256)
def ancora_rocha():
    """Rocha flutuante do Abismo (~150 × 90 × 80, z 18..110), escura e violeta, com lascas de cristal aceso e um olhal
    de ferro embaixo, pendurado em (0, 0, 0)."""
    rc = M.basalto('basalto_abismo', '#2a2233', polido=0.5)
    rc2 = M.pedra('pedra_abismo', '#3a3046', escura='#1e1826', salpico=0.3)
    cr = mat_emissao('cristal_aceso', '#b070ff', 4)
    fe = ferro('ferro_olhal', '#3a3846', 0.3)
    ob = rocha('rocha', 150, 92, 80, semente=5, ruido=0.24, material=rc, sub=3, base=0.0)
    mover(ob, 0, 0, 18)
    # ponta pendente embaixo (a rocha afina para baixo) e lascas menores grudadas
    torno('ponta_baixo', [(0, 4), (10, 10), (24, 22), (0, 30)], lados=7, material=rc2, suave=False)
    for k, (x, y, z, w) in enumerate(((-58, 6, 34, 30), (60, -4, 40, 26))):
        r2 = rocha(f'lasca{k}', w, w * 0.8, w * 0.7, semente=k + 11, material=rc2, sub=1, base=0.0)
        mover(r2, x, y, z)
    # cristais acesos (pequenos): pirâmides finas saindo da pedra
    for k, (x, y, z, ix, iz, h) in enumerate(((-40, -26, 70, -0.5, 1, 22), (-22, -34, 52, -0.2, 0.4, 14), (30, -30, 84, 0.4, 1, 18),
                                               (52, -18, 60, 1, 0.5, 15), (8, -38, 40, 0.1, -0.3, 11), (-60, -10, 88, -1, 0.8, 12))):
        d = Vector((ix, -0.5, iz)).normalized()
        tubo(f'cristal{k}', (x, y, z), (x + d.x * h, y + d.y * h, z + d.z * h), 3.2, 0.0, material=cr, lados=5)
    # olhal de ferro: chapa cravada e o anel
    tubo('cravo', (0, 0, 30), (0, 0, 10), 3.4, 2.6, material=fe, lados=8)
    cilindro('arruela', 7, 2, z=18, lados=12, material=fe, chanfro=0.4)
    toro('anel', 5.4, 1.8, z=5.4, eixo='y', material=fe, lados=14, seg=5)
    return {'tris': 1800}


# ---------------------------------------------------------------- tirolesa

@peca('tirolesa-ancora', tris=900, tex=128)
def tirolesa_ancora():
    """Ponta de cima da tirolesa: chapa de ferro aparafusada atrás (y = 24, x -20..20, z -40..40), braço vindo para
    a frente, esticador e o sapatilho do cabo em (0, 0, 0); o cabo sai da origem ao longo de +x."""
    fe = ferro('ferro_suporte', '#3c3e46', 0.5)
    ga = M.ferro('galvanizado', '#8a9096', ferrugem='#7a5a42', quanto=0.25)
    caixa('chapa', 40, 80, 4, y=24, z=-40, material=fe, chanfro=0.8)
    for x in (-13, 13):
        for z in (-30, 30):
            cilindro(f'parafuso{x}{z}', 3, 3, x=x, y=20.5, z=z, eixo='y', lados=6, material=ga, chanfro=0.3)
    # braço (cantoneira) e mão-francesa até a frente
    caixa('braco', 8, 8, 22, x=-18, y=11, z=-4, material=fe, chanfro=0.6)
    tubo('mao_francesa', (-18, 22, -32), (-18, 4, -4), 2.2, material=fe, lados=8)
    toro('olhal_braco', 3.6, 1.4, x=-18, y=0, z=0, eixo='z', material=fe, lados=12, seg=5)
    # esticador (dois olhais e o corpo aberto) entre o braço e o sapatilho
    for z in (-1.6, 1.6):
        tubo(f'esticador{z}', (-13.5, 0, z), (-5, 0, z), 0.9, material=ga, lados=6)
    cilindro('rosca_a', 1.6, 3, x=-14.5, z=0, eixo='x', lados=8, material=ga, chanfro=0)
    cilindro('rosca_b', 1.6, 3, x=-4, z=0, eixo='x', lados=8, material=ga, chanfro=0)
    toro('sapatilho', 2.8, 1.1, x=-0.6, z=0, eixo='y', material=ga, lados=12, seg=5)
    # ponta do cabo com dois grampos
    tubo('cabo', (0, 0, 0), (16, 0, 0), 1.2, material=ga, lados=6)
    for x in (6, 12):
        caixa(f'grampo{x}', 3, 4, 4, x=x, z=-2, material=fe, chanfro=0.4)
    return {'tris': 900}


@peca('tirolesa-estaca', tris=700, tex=128)
def tirolesa_estaca():
    """Ponta de baixo da tirolesa: bloco de concreto no chão (50 × 36 × 16), olhal de ferro em cima em (0, 0, 24)
    com uma volta de cabo e grampos; o cabo sai do olhal para -x e para cima. Origem no chão, no centro."""
    cc = M.concreto('concreto_estaca', '#9c988e', escorrido=0.3)
    fe = ferro('ferro_estaca', '#3c3e46', 0.55)
    ga = M.ferro('galvanizado', '#8a9096', ferrugem='#7a5a42', quanto=0.25)
    caixa('bloco', 50, 16, 36, material=cc, chanfro=2)
    cilindro('chapa', 9, 2, z=16, lados=12, material=fe, chanfro=0.4)
    tubo('haste', (0, 0, 17), (0, 0, 20), 2.6, material=fe, lados=10)
    toro('olhal', 4.4, 1.6, z=24, eixo='y', material=fe, lados=14, seg=5)
    toro('volta_cabo', 3.0, 1.1, z=24.6, eixo='x', material=ga, lados=12, seg=5)
    tubo('cabo', (-1, 0, 26), (-20, 0, 37), 1.2, material=ga, lados=6)
    for k, t in enumerate((0.35, 0.7)):
        x, z = -1 - 19 * t, 26 + 11 * t
        caixa(f'grampo{k}', 3.4, 4, 4, x=x, z=z - 2, material=fe, chanfro=0.4)
    return {'tris': 700}


@peca('tirolesa-batente', tris=520, tex=128)
def tirolesa_batente():
    """Batente onde o passageiro solta: corda enrolada no cabo (eixo x, raio 9, comprimento 26) com duas braçadeiras
    de ferro. Origem no centro; o cabo passa ao longo de x."""
    cd = M.corda('corda_batente', '#a8865a', escala=1.4)
    fe = ferro('ferro_batente', '#3c3e46', 0.4)
    perfil = [(0, -13), (7.5, -13)]
    for k in range(7):
        z = -13 + 26 * (k + 0.5) / 7
        perfil += [(8.2, z - 1.6), (9.0, z), (8.2, z + 1.6)]
    perfil += [(7.5, 13), (0, 13)]
    ob = torno('rolo', perfil, lados=12, material=cd)
    girar(ob, 'y', 90)
    for x in (-10.5, 10.5):
        toro(f'bracadeira{x}', 9.4, 1.2, x=x, eixo='x', material=fe, lados=12, seg=4)
    return {'tris': 520}


@peca('tirolesa-roldana', tris=1000, tex=128)
def tirolesa_roldana():
    """Carrinho da tirolesa: duas roldanas com canal (raio 9, eixo y) em x = ±10, apoiadas em cima do cabo (centros em
    z = 9; o cabo é a linha z = 0 ao longo de x), chapas laterais em y = ±5, fita e mosquetão descendo até o guidão em
    T em z = -42 com punhos de borracha. Origem na linha do cabo."""
    ac = M.ferro('aco', '#8c9298', ferrugem='#6a5a4a', quanto=0.15)
    al = M.latao('roldana', '#b8a888', polido=0.5)
    fi = M.tecido('fita', '#c23a2a', manchas=0.25)
    bo = mat('borracha', '#222226', rug=0.95)
    for x in (-10, 10):
        ob = torno(f'roda{x}', [(0, -2.6), (8.6, -2.6), (9, -1.6), (7.6, 0), (9, 1.6), (8.6, 2.6), (0, 2.6)], lados=16, material=al)
        girar(ob, 'x', 90)
        mover(ob, x, 0, 9)
        cilindro(f'eixo{x}', 2.2, 13, x=x, z=9, eixo='y', lados=8, material=ac, chanfro=0.3)
    for s in (-1, 1):
        prisma(f'chapa{s}', [(-20, -14), (20, -14), (20, 1), (7, 22), (-7, 22), (-20, 1)], 1.6, y=s * 5, material=ac, chanfro=0.4)
    caixa('ponte', 10, 4, 11.6, z=-14, material=ac, chanfro=0.4)
    caixa('fita', 4.4, 10, 1.4, z=-24, material=fi, chanfro=0.2)
    toro('mosquetao', 1.0, 1.2, z=-28, eixo='y', material=ac, lados=12, seg=4, esc=(3.2, 4.6))
    tubo('haste', (0, 0, -32.5), (0, 0, -40), 1.6, material=ac, lados=8)
    tubo('guidao', (-22, 0, -42), (22, 0, -42), 2.6, material=ac, lados=10)
    for s in (-1, 1):
        cilindro(f'punho{s}', 3.4, 12, x=s * 15, z=-42, eixo='x', lados=10, material=bo, chanfro=0.5)
    return {'tris': 1000}


# ---------------------------------------------------------------- pesos dos pêndulos

@peca('gancho-guindaste', tris=2600, tex=256)
def gancho_guindaste():
    """Peso do pêndulo da Fundição: manilha no alto em (0, 0, 0) (onde a corrente prende), caixa da roldana amarela
    gasta (z -12..-70, 62 × 30) e o gancho forjado de ferro com trava, de z -70 a -140."""
    am = M.tinta('amarelo_gancho', '#d8a020', base='#3e3e44', lascas=0.5, sujeira=0.55)
    fe = ferro('ferro_gancho', '#3a3c44', 0.5)
    fe2 = ferro('ferro_forjado', '#2e3036', 0.4)
    pr = mat('faixa_preta', '#1c1c20', rug=0.8)
    # manilha: arco + pernas + pino
    toro('manilha', 6.0, 2.2, z=-8.2, eixo='y', material=fe, lados=14, seg=6, arco=(0.0, math.pi))
    for s in (-1, 1):
        tubo(f'perna{s}', (s * 6, 0, -8.2), (s * 6, 0, -17), 2.2, material=fe, lados=8)
    cilindro('pino', 2.6, 34, z=-17, eixo='y', lados=10, material=fe, chanfro=0.3)
    # caixa: duas bochechas arredondadas e a roldana entre elas
    out = []
    for i in range(8):
        a = math.pi * i / 7
        out.append((31 * math.cos(a), -42 + 30 * math.sin(a) * 0.95))
    out += [(-31, -62), (-24, -70), (24, -70), (31, -62)]
    for s in (-1, 1):
        prisma(f'bochecha{s}', out, 8, y=s * 11, material=am, chanfro=1.6, seg=1)
        caixa(f'faixa{s}', 56, 6, 0.8, y=s * 15.2, z=-62, material=pr, chanfro=0)
        cilindro(f'cubo{s}', 7, 3, y=s * 16, z=-42, eixo='y', lados=14, material=fe, chanfro=0.5)
        for x, z in (((-20, -26), (20, -26), (-22, -60), (22, -60)) if s < 0 else ()):
            cilindro(f'rebite{s}{x}{z}', 1.8, 1.4, x=x, y=s * 15.4, z=z, eixo='y', lados=6, material=fe, chanfro=0)
    cilindro('roldana', 20, 12, z=-42, eixo='y', lados=20, material=fe2, chanfro=0.8)
    for k in range(5):
        a = math.pi * (0.15 + 0.7 * k / 4)
        caixa(f'corrente_rold{k}', 4, 3, 5, x=21 * math.cos(a), z=-42 + 21 * math.sin(a) - 1.5, material=fe, chanfro=0.4)
    # porca de baixo, haste e o gancho (curva em J com a ponta para cima em +x)
    caixa('travessa', 34, 7, 24, z=-77, material=fe, chanfro=1.0)
    cilindro('porca', 8, 5, z=-82, lados=6, material=fe, chanfro=0.5)
    cx, cz, R = 13.0, -116.0, 16.0
    pts = [(0, -82), (0, -92), (-1.5, -102)]
    rr = [6.2, 6.4, 6.9]
    for k in range(14):
        t = k / 13
        a = math.radians(188 + (400 - 188) * t)
        pts.append((cx + R * math.cos(a), cz + R * math.sin(a)))
        rr.append(7.4 if t < 0.4 else 7.4 * (1 - (t - 0.4) / 0.6) + 2.2 * ((t - 0.4) / 0.6))
    tubo_plano('gancho', pts, rr, material=fe2, lados=10)
    tubo('trava', (2.5, 0, -97), (23.6, 0, -104.2), 1.1, material=fe, lados=6)
    return {'tris': 2600}


@peca('sino-templo', tris=2800, tex=256)
def sino_templo():
    """Peso do pêndulo do Templo: sino de bronze (bonshō), alça de dragão simplificada com a origem no alto dela
    (onde a corda prende), corpo de z -14 a -140 (raio 34 em cima, 46 na boca), faixas em relevo, mamilos (chi) na
    parte de cima e o disco de bater em lótus virado para a câmera (lado -y)."""
    br = M.bronze('bronze_sino', '#a8783a', patina='#4f8f78', quanto=0.45)
    br2 = M.bronze('bronze_alca', '#8e6430', patina='#4f8f78', quanto=0.6)
    perfil = [(0, -14), (16, -14.5), (27, -16.5), (33, -20), (34.6, -24), (36.4, -26), (36.4, -29), (34.8, -31),
              (35.2, -56), (36.8, -58), (36.8, -61), (35.4, -63), (36.6, -92), (38.6, -94), (38.6, -98), (36.8, -100),
              (39.5, -118), (42.5, -128), (45, -134), (46.4, -137.5), (46, -140), (42.5, -140), (40.5, -136), (37, -126), (0, -122)]
    torno('corpo', perfil, lados=28, material=br, angulo=30)
    # costuras verticais da grade (4, nas diagonais), entre as faixas de cima e do meio
    def raio(z):
        for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
            if min(z0, z1) <= z <= max(z0, z1) and z0 != z1:
                return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return 36
    for k in range(4):
        a = math.radians(45 + 90 * k)
        pts = [((raio(z) + 0.6) * math.cos(a), (raio(z) + 0.6) * math.sin(a), z) for z in (-31, -45, -63, -80, -100)]
        caminho_tubo(f'costura{k}', pts, [1.5] * 5, material=br, lados=5, tampa=False)
    # mamilos (chi): 3 × 3 nos dois painéis virados para a câmera
    for k, base in enumerate((225, 315)):
        for i in range(3):
            for j in range(3):
                a = math.radians(base - 30 + 30 * j)
                z = -36 - 9 * i
                r = raio(z) + 1.0
                esfera(f'chi{k}{i}{j}', 2.6, x=r * math.cos(a), y=r * math.sin(a), z=z, material=br, seg=6, achatar=1.0)
    # disco de bater em lótus (lado -y)
    z0 = -110
    r0 = raio(z0)
    cilindro('disco', 9, 2.2, y=-r0 - 0.6, z=z0, eixo='y', lados=14, material=br2, chanfro=0.4)
    for i in range(8):
        a = math.tau * i / 8
        elipsoide(f'petala{i}', 3.2, 1.3, 6.0, x=13 * math.cos(a), y=-raio(z0 + 13 * math.sin(a)) - 0.2, z=z0 + 13 * math.sin(a),
                  material=br2, seg=8, giro=0, incl=-math.degrees(a) + 90)
    # alça: argola com duas cabeças de dragão mordendo o topo
    toro('argola', 7.6, 3.0, z=-10.6, eixo='y', material=br2, lados=16, seg=6, arco=(-0.25, math.pi + 0.25))
    for s in (-1, 1):
        elipsoide(f'cabeca{s}', 7.0, 5.0, 5.0, x=s * 9, z=-14, material=br2, seg=10, giro=0, incl=s * 25)
        tubo(f'chifre{s}', (s * 10, 0, -10), (s * 16, 1.5, -2), 1.4, 0.4, material=br2, lados=5)
        esfera(f'olho{s}', 1.3, x=s * 12, y=-4.4, z=-13, material=br2, seg=6)
    return {'tris': 2800}


@peca('sino-trave', tris=1400, tex=256)
def sino_trave():
    """Viga do sino (pivô do pêndulo do Templo): viga de madeira em x (240, seção 26 × 26, z 20..46), ponteiras de
    bronze, amarração de corda grossa e a ferragem no meio descendo até o anel em (0, 0, 0)."""
    md = M.madeira('madeira_trave', '#5a3a26', veio='x', escala=1.2)
    br = M.bronze('bronze_ponteira', '#a8783a', patina='#4f8f78', quanto=0.45)
    fe = ferro('ferro_trave', '#34363e', 0.4)
    cd = M.corda('corda_trave', '#c8b080', escala=1.0)
    caixa('viga', 240, 26, 26, z=20, material=md, chanfro=2.0)
    for s in (-1, 1):
        caixa(f'ponteira{s}', 12, 30, 30, x=s * 116, z=18, material=br, chanfro=1.4)
        cilindro(f'cravo{s}', 3, 2, x=s * 116, y=-15.5, z=33, eixo='y', lados=8, material=br, chanfro=0.3)
        for k in range(5):
            toro(f'amarra{s}{k}', 18.8, 2.4, x=s * (20 + k * 4.4), z=33, eixo='x', material=cd, lados=16, seg=5, esc=(1.0, 1.0))
    # cinta de ferro no meio, a alça e o anel
    for y, d in ((-14, 2), (14, 2)):
        caixa(f'cinta{y}', 10, 30, d, y=y, z=18, material=fe, chanfro=0.3)
    caixa('cinta_base', 10, 2, 30, z=17, material=fe, chanfro=0.3)
    tubo('alca', (0, 0, 17), (0, 0, 12), 2.6, material=fe, lados=8)
    toro('anel', 5.6, 2.2, z=7.8, eixo='y', material=fe, lados=14, seg=6)
    return {'tris': 1400}
