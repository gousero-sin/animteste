# Peças 3D do mar e da indústria (Convés, Quebra-Mar, Recife, Fundição, Beco) e do deserto (Necrópole).
# Unidades do mundo do jogo (lutador ≈ 230 de altura), pé em z = 0. Ver tools/relevo/exportar.py.
import math
import random

import materiais as M
from comum import caixa, cilindro, esfera, faixas, girar, mat, mat_emissao, mover, prisma, torno, toro, tronco, tubo
from pecas._formas import caminho_tubo, chanfrar, cone_eixo, elipsoide
from registro import peca


@peca('tetrapode', tris=1600, tex=256, ao=0.55)
def tetrapode():
    """Tetrápode de quebra-mar: quatro pernas de concreto em tronco de cone com a ponta chata chanfrada, saindo do
    centro nos ângulos do tetraedro (três no chão, uma no ar). Concreto com furinhos, escorridos e limo verde na base
    e nas frestas entre as pernas."""
    concreto = M.concreto('concreto', '#b3b0a6', musgo='#62704e', altura_agua=26)
    c = (0, 0, 34)
    pernas = [(0, 0, 1), (0.943, 0, -0.333), (-0.471, 0.816, -0.333), (-0.471, -0.816, -0.333)]
    for i, d in enumerate(pernas):
        cone_eixo(f'perna{i}', c, d, 66 if d[2] > 0 else 70, 22, 12.5, material=concreto, lados=16, ponta=3)
    esfera('nucleo', 24.5, z=34, material=concreto, seg=18)
    return {'tris': 1600}


@peca('farol', tris=3400, tex=256, ao=0.45)
def farol():
    """Farol listrado de vermelho e branco com galeria de grade, sala da lanterna acesa e cúpula."""
    branco = M.tinta('branco', '#ece8de', base='#9a958a', lascas=0.25)
    vermelho = M.tinta('vermelho', '#b8322c', base='#d8d2c6', lascas=0.25)
    ferro = M.ferro('ferro', '#2a2a30', quanto=0.3)
    pedra = M.pedra('pedra', '#9c968c', liquen='#6e7a58')
    porta = M.madeira('porta', '#5a3a26', veio='z')
    luz = mat_emissao('luz', '#fff2b0', 6)
    chanfrar(torno('base', [(0, 0), (70, 0), (70, 24), (60, 30), (0, 30)], lados=24, material=pedra, suave=False), 1.2)
    # porta e janelinhas de frente (para a câmera, -y), com a verga de pedra
    caixa('porta', 22, 40, 6, y=-50.5, z=30, material=porta, chanfro=0.6)
    caixa('verga', 28, 5, 7, y=-50.8, z=70, material=pedra, chanfro=0.6)
    for k, z in enumerate((150, 255, 345)):
        r = 52 - (z - 30) / 370 * 18
        caixa(f'janela{k}', 9, 15, 4, y=-(r - 1), z=z, material=ferro, chanfro=0.4)
        caixa(f'peitoril{k}', 13, 2.4, 5, y=-(r - 0.6), z=z - 2.4, material=pedra, chanfro=0.3)
    torre = torno('torre', [(0, 30), (52, 30), (34, 400), (0, 400)], lados=28, material=branco,
                  cortes=(80, 130, 180, 230, 280, 330, 380))
    faixas(torre, [(80, 130, vermelho), (180, 230, vermelho), (280, 330, vermelho)])
    cilindro('galeria', 48, 6, z=400, lados=28, material=ferro, chanfro=0.4)
    for i in range(12):
        a = math.tau * (i + 0.5) / 12
        tubo(f'mao{i}', (35 * math.cos(a), 35 * math.sin(a), 376), (46 * math.cos(a), 46 * math.sin(a), 400), 1.8,
             material=ferro, lados=5)
    for i in range(16):
        a = math.tau * i / 16
        tubo(f'grade{i}', (46 * math.cos(a), 46 * math.sin(a), 406), (46 * math.cos(a), 46 * math.sin(a), 424), 1, material=ferro, lados=4)
    toro('corrimao', 46, 1.4, z=424, eixo='z', material=ferro, lados=28, seg=5)
    cilindro('lanterna', 26, 44, z=406, lados=12, material=luz, chanfro=0)
    for i in range(6):
        a = math.tau * i / 6
        caixa(f'montante{i}', 3, 44, 3, x=27 * math.cos(a), y=27 * math.sin(a), z=406, material=ferro, chanfro=0)
    torno('cupula', [(0, 450), (32, 450), (28, 462), (16, 476), (3, 488), (0, 492)], lados=16, material=vermelho)
    toro('para-raio', 2, 0.8, z=496, eixo='y', material=ferro, lados=8, seg=4)
    return {'tris': 3400}


@peca('ancora', tris=1800, tex=256, ao=0.5)
def ancora():
    """Âncora de almirantado: haste, cepo de madeira atravessado, braços em arco com patas e argola."""
    ferro = M.ferro('ferro', '#3a3c44', quanto=0.6, escorrido=0.7)
    madeira = M.madeira('madeira', '#7a5032', veio='y')
    tubo('haste', (0, 0, 14), (0, 0, 150), 5.5, material=ferro, lados=10)
    for k in (-1, 1):
        toro(f'cinta{k}', 6.6, 1.6, y=k * 30, z=136.5, eixo='y', material=ferro, lados=12, seg=6)
    toro('arco', 46, 5, z=58, eixo='y', material=ferro, lados=24, seg=8, arco=(math.radians(200), math.radians(340)))
    for s in (-1, 1):
        a = math.radians(200 if s < 0 else 340)
        px, pz = 46 * math.cos(a), 58 + 46 * math.sin(a)
        p = prisma(f'pata{s}', [(0, 0), (14, 6), (10, 26), (-2, 12)], 5, material=ferro, chanfro=0.8)
        girar(p, 'y', 40 if s > 0 else -130)
        p.location = (px * 0.1, 0, pz * 0.1)
    caixa('cepo', 9, 9, 120, z=132, material=madeira, chanfro=1)
    toro('argola', 13, 3, z=166, eixo='y', material=ferro, lados=18, seg=8)
    esfera('coroa', 8, z=14, material=ferro, seg=12)
    return {'tris': 1800}


@peca('leme', tris=2000, tex=256, ao=0.45)
def leme():
    """Roda de leme de navio: aro duplo de madeira com cubo de latão e oito raios que viram pegadores."""
    madeira = M.madeira('madeira', '#8a5a34', veio='x')
    escura = M.madeira('madeira2', '#5e3c22', veio='z')
    latao = M.latao('latao', '#d0a04a')
    c = (0, 0, 60)
    toro('aro', 44, 4.5, z=60, eixo='y', material=madeira, lados=32, seg=8)
    toro('aro2', 34, 2.5, z=60, eixo='y', material=escura, lados=32, seg=6)
    cilindro('cubo', 10, 12, z=60, eixo='y', lados=16, material=latao, chanfro=0.8)
    toro('aroLatao', 39, 1.4, y=-4.6, z=60, eixo='y', material=latao, lados=40, seg=6)
    for i in range(8):
        a = math.tau * (i + 0.5) / 8
        esfera(f'cravo{i}', 1.5, x=39 * math.cos(a), y=-6, z=60 + 39 * math.sin(a), material=latao, seg=8, achatar=0.7)
    for i in range(8):
        a = math.tau * i / 8
        d = (math.cos(a), 0, math.sin(a))
        tubo(f'raio{i}', (c[0] + d[0] * 9, 0, c[2] + d[2] * 9), (d[0] * 62, 0, 60 + d[2] * 62), 2.6, 2.0, material=madeira, lados=8)
        ob = torno(f'pega{i}', [(0, 0), (3.4, 2), (4.2, 8), (3, 14), (0, 16)], lados=8, material=escura)
        girar(ob, 'y', -math.degrees(a) + 90)
        ob.location = (d[0] * 6.0, 0, (60 + d[2] * 60) * 0.1)
    centralizar(0, 0, -60)   # pivô no cubo: a roda gira em volta da origem
    return {'tris': 2000}


def centralizar(dx, dy, dz):
    import bpy
    from mathutils import Matrix
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH':
            ob.data.transform(Matrix.Translation((dx * 0.1, dy * 0.1, dz * 0.1)))


def furar(alvo, cortador):
    """Booleano: tira o volume do cortador do alvo e apaga o cortador."""
    import bpy
    md = alvo.modifiers.new('furo', 'BOOLEAN')
    md.operation = 'DIFFERENCE'
    md.object = cortador
    md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = alvo
    for m in list(alvo.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(cortador)


def bpy_last():
    import bpy
    return bpy.context.scene.objects[-1]


@peca('engrenagem', tris=2600, tex=256, ao=0.55)
def engrenagem():
    """Engrenagem de ferro fundido de 240 de diâmetro: 24 dentes, aro, seis raios curvos, cubo com chaveta e rebites."""
    ferro = M.ferro('ferro', '#4a4a52', quanto=0.4)
    escuro = M.ferro('ferro2', '#2e2e34', quanto=0.25)
    cobre = M.latao('cobre', '#b06a3a')
    R0, R1, n = 112, 124, 24
    pts = []
    for i in range(n):
        for k, (fa, r) in enumerate(((-0.30, R0), (-0.18, R1), (0.18, R1), (0.30, R0))):
            a = math.tau * (i + 0.5 + fa) / n
            pts.append((r * math.cos(a), r * math.sin(a)))
    # o prisma desenha no plano x-z: disco dentado, depois o miolo sai por booleano e fica o aro
    dentes = prisma('dentes', pts, 18, material=ferro, chanfro=0)
    furar(dentes, cilindro('miolo', 94, 40, eixo='y', lados=48, chanfro=0))
    for i in range(6):
        a = math.tau * i / 6
        tubo(f'raio{i}', (math.cos(a) * 20, 0, math.sin(a) * 20), (math.cos(a + 0.18) * 100, 0, math.sin(a + 0.18) * 100), 8, 6,
             material=ferro, lados=8)
    cilindro('cubo', 26, 30, eixo='y', lados=20, material=escuro, chanfro=1.2)
    cilindro('eixo', 9, 40, eixo='y', lados=12, material=cobre, chanfro=0.6)
    for i in range(12):
        a = math.tau * i / 12
        esfera(f'rebite{i}', 3, x=104 * math.cos(a), y=-9.5, z=104 * math.sin(a), material=cobre, seg=8, achatar=0.6)
    return {'tris': 2600}   # centrada na origem: gira em volta do eixo y (de frente para a câmera)


@peca('ganchoGuindaste', tris=1900, tex=256, ao=0.5)
def gancho():
    """Moitão com polia e gancho de guindaste, pendurado (topo em z = 0, corpo para baixo)."""
    ferro = M.ferro('ferro', '#3e3f46', quanto=0.45)
    amarelo = M.tinta('amarelo', '#d6a428', base='#4a4448', lascas=0.45, sujeira=0.5)
    caixa('moitao', 34, 46, 18, z=-60, material=amarelo, chanfro=2)
    # chapas laterais do moitão com a borda e os parafusos
    for s in (-1, 1):
        caixa(f'chapa{s}', 28, 40, 2, y=s * 9.6, z=-57, material=amarelo, chanfro=0.6)
        for px, pz in ((-10, -51), (10, -51), (-10, -23), (10, -23)):
            esfera(f'paraf{s}{px}{pz}', 2, x=px, y=s * 10.8, z=pz, material=ferro, seg=8, achatar=0.6)
    caixa('trava', 3, 14, 3, x=-17, z=-126, material=ferro, chanfro=0.4)
    cilindro('polia', 13, 22, z=-38, eixo='y', lados=20, material=ferro, chanfro=0.6)
    tubo('haste', (0, 0, -60), (0, 0, -84), 5, material=ferro, lados=10)
    torno('colar', [(0, -92), (9, -92), (9, -84), (0, -84)], lados=14, material=ferro)
    toro('gancho', 20, 6, z=-112, eixo='y', material=ferro, lados=24, seg=8, arco=(math.radians(-10), math.radians(250)))
    torno('bico', [(0, 0), (6, 0), (0, 12)], lados=10, material=ferro)
    b = bpy_last()
    girar(b, 'y', -80)
    b.location = (2.0, 0, -11.6)
    for s in (-1, 1):
        tubo(f'cabo{s}', (s * 6, 0, -14), (s * 4, 0, 0), 1.6, material=ferro, lados=6)
    return {'tris': 1900}


@peca('obelisco', tris=1200, tex=256, ao=0.5)
def obelisco():
    """Obelisco de granito com faixas de hieróglifos em relevo e piramidião dourado sobre pedestal."""
    granito = M.granito('granito', '#c9a46a')
    sombra = M.granito('granito2', '#a8844e')
    ouro = M.ouro('ouro', '#f0c040')
    caixa('pedestal', 90, 30, 90, material=sombra, chanfro=1.5)
    caixa('pedestal2', 74, 12, 74, z=30, material=granito, chanfro=1)
    tronco('fuste', 50, 50, 34, 34, 360, z=42, material=granito, chanfro=0.8)
    tronco('pira', 34, 34, 0, 0, 34, z=402, material=ouro, chanfro=0.4)
    random.seed(3)
    for i in range(14):
        z = 70 + i * 22
        w = 50 - (z - 42) / 360 * 16
        for s in (-1, 1):
            kind = random.choice(['olho', 'barra', 'circ'])
            if kind == 'circ':
                cilindro(f'g{i}{s}', 4.5, 2.4, x=random.uniform(-6, 6), y=s * (w / 2 + 0.2), z=z, eixo='y', lados=10, material=sombra, chanfro=0)
            else:
                caixa(f'g{i}{s}', 14 if kind == 'barra' else 9, 5, 2.4, x=random.uniform(-6, 6), y=s * (w / 2 + 0.2), z=z, material=sombra, chanfro=0)
    return {'tris': 1200}


@peca('chacalSentado', tris=2500, tex=256, ao=0.5)
def chacal():
    """Estátua do chacal guardião (Anúbis) deitado sobre o santuário: pedestal de arenito com cornija e friso de ouro;
    corpo de basalto polido em volumes arredondados (ancas, dorso, ombro), patas dianteiras esticadas, patas de trás
    recolhidas ao lado, pescoço erguido, cabeça de focinho longo, orelhas altas com o miolo dourado, colar e olhos de
    ouro e a cauda caindo pela borda de trás. Frente para +x."""
    basalto = M.basalto('basalto', '#26242a')
    ouro = M.ouro('ouro', '#e8b848')
    pedra = M.arenito('pedra', '#c29e64', faixas=0.35)
    # santuário: caixa, rodapé e cornija em gola (o perfil egípcio), friso dourado
    chanfrar(caixa('pedestal', 150, 30, 56, material=pedra, chanfro=0), 1.0)
    caixa('rodape', 156, 4, 62, material=pedra, chanfro=0.6)
    caixa('friso', 152, 4, 58, z=24, material=ouro, chanfro=0.4)
    chanfrar(tronco('cornija', 152, 58, 160, 66, 5, z=28, material=pedra, chanfro=0), 0.6)
    caixa('tampo', 160, 2, 66, z=33, material=pedra, chanfro=0.4)
    z0 = 35
    # corpo: dorso comprido e baixo, ancas redondas atrás, ombro e peito na frente
    elipsoide('dorso', 44, 17, 14, x=-14, z=z0 + 17, material=basalto, seg=16)
    elipsoide('anca', 22, 19, 18, x=-46, z=z0 + 17, material=basalto, seg=14)
    elipsoide('ombro', 18, 15, 19, x=22, z=z0 + 21, material=basalto, seg=14, incl=-10)
    elipsoide('peito', 13, 12, 16, x=32, z=z0 + 20, material=basalto, seg=12)
    for s in (-1, 1):
        # patas dianteiras esticadas sobre o tampo, com a pata chata na ponta
        caminho_tubo(f'braco{s}', [(26, s * 9, z0 + 18), (40, s * 10, z0 + 7), (70, s * 10, z0 + 4.5)], [7.5, 5.2, 4.6],
                     material=basalto, lados=10)
        elipsoide(f'mao{s}', 8, 5.4, 4, x=74, y=s * 10, z=z0 + 4, material=basalto, seg=10)
        # coxa de trás e a pata recolhida ao lado do corpo
        elipsoide(f'coxa{s}', 17, 6, 13, x=-42, y=s * 15, z=z0 + 14, material=basalto, seg=12, incl=-14)
        caminho_tubo(f'pe{s}', [(-52, s * 17, z0 + 5), (-30, s * 18, z0 + 4), (-12, s * 17, z0 + 4)], [4.6, 4.2, 4],
                     material=basalto, lados=8)
        elipsoide(f'pata{s}', 7, 4.6, 3.6, x=-10, y=s * 17, z=z0 + 3.6, material=basalto, seg=8)
    # pescoço erguido, cabeça e focinho
    caminho_tubo('pescoco', [(30, 0, z0 + 28), (40, 0, z0 + 50), (44, 0, z0 + 70)], [11, 8.6, 7.4], material=basalto,
                 lados=12)
    elipsoide('cranio', 11, 8.5, 9.5, x=46, z=z0 + 76, material=basalto, seg=14)
    caminho_tubo('focinho', [(50, 0, z0 + 76), (66, 0, z0 + 72), (80, 0, z0 + 70)], [7, 4.6, 2.6], material=basalto,
                 lados=10)
    elipsoide('nariz', 2.6, 2.6, 2.2, x=81, z=z0 + 70.5, material=basalto, seg=8)
    for s in (-1, 1):
        o = prisma(f'orelha{s}', [(-5, 0), (5, 0), (1, 24)], 3, material=basalto, chanfro=0.5)
        girar(o, 'x', s * 8)
        girar(o, 'y', 8)
        mover(o, 42, s * 6.5, z0 + 82)
        i = prisma(f'miolo{s}', [(-3, 2), (3, 2), (0.6, 18)], 1.2, material=ouro, chanfro=0.2)
        girar(i, 'x', s * 8)
        girar(i, 'y', 8)
        mover(i, 41, s * 6.5 - 1.4, z0 + 82)
        elipsoide(f'olho{s}', 2.4, 1, 1.4, x=55, y=s * 6.6, z=z0 + 78, material=ouro, seg=8, giro=s * 20)
    toro('colar', 9.6, 2.4, x=38, z=z0 + 46, eixo='z', material=ouro, lados=18, seg=6, esc=(1.0, 0.95))
    caminho_tubo('cauda', [(-64, 0, z0 + 14), (-72, 0, z0 + 6), (-79, 0, z0 - 2), (-80, 0, z0 - 20)], [4.5, 4, 3.6, 3],
                 material=basalto, lados=8)
    return {'tris': 2500}


@peca('coralGalhos', tris=1900, tex=256, ao=0.55)
def coral():
    """Coral ramificado (chifre-de-veado): galhos que se dividem três vezes, pontas claras."""
    random.seed(11)
    rosa = M.coral('coral', '#e8766a')
    ponta = M.coral('ponta', '#ffd0b8', poros=0.3)
    base = M.pedra('base', '#8a6a5a', liquen='#6a7a5a')
    esfera('base', 24, material=base, seg=14, achatar=0.4)

    def galho(p, d, r, n, i):
        L = 26 + r * 3
        fim = (p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L)
        tubo(f'g{i}', p, fim, r, r * 0.72, material=rosa, lados=8)
        if n == 0:
            esfera(f'p{i}', r * 0.85, x=fim[0], y=fim[1], z=fim[2], material=ponta, seg=8)
            return
        for k in range(2 if n < 3 else 3):
            a = random.uniform(0, math.tau)
            ab = random.uniform(0.35, 0.7)
            nd = (d[0] * 0.7 + math.cos(a) * ab, d[1] * 0.7 + math.sin(a) * ab, d[2] * 0.9 + 0.25)
            m = math.sqrt(sum(x * x for x in nd))
            galho(fim, tuple(x / m for x in nd), r * 0.74, n - 1, f'{i}{k}')

    for k in range(3):
        a = math.tau * k / 3
        galho((math.cos(a) * 6, math.sin(a) * 6, 6), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.95), 7, 3, str(k))
    return {'tris': 1900}


@peca('anemona', tris=1600, tex=128, ao=0.45)
def anemona():
    """Anêmona: coluna macia e coroa de tentáculos curvos com pontas roxas."""
    random.seed(5)
    corpo = M.pele_macia('corpo', '#5aa89a')
    tent = M.pele_macia('tent', '#8fe0c8', listras=0.2)
    ponta = M.pele_macia('ponta', '#b070d0', listras=0.1)
    torno('coluna', [(0, 0), (16, 0), (14, 10), (12, 22), (17, 30), (0, 31)], lados=16, material=corpo)
    for i in range(18):
        a = math.tau * i / 18
        r0 = 10 + (i % 2) * 4
        p0 = (math.cos(a) * r0, math.sin(a) * r0, 30)
        p1 = (math.cos(a) * (r0 + 12), math.sin(a) * (r0 + 12), 50 + random.uniform(-4, 6))
        p2 = (math.cos(a) * (r0 + 24), math.sin(a) * (r0 + 24), 58 + random.uniform(-6, 8))
        tubo(f't{i}a', p0, p1, 2.4, 1.9, material=tent, lados=6)
        tubo(f't{i}b', p1, p2, 1.9, 1.2, material=tent, lados=6)
        esfera(f'p{i}', 1.8, x=p2[0], y=p2[1], z=p2[2], material=ponta, seg=6)
    return {'tris': 1600}


@peca('escadaIncendio', tris=1500, tex=256, ao=0.5)
def escada_incendio():
    """Lance de escada de incêndio de ferro preso na parede: patamar com grade, degraus vazados e corrimão."""
    ferro = M.ferro('ferro', '#2c2e36', quanto=0.55, escorrido=0.8)
    ferrugem = M.ferro('ferrugem', '#5a3a2c', ferrugem='#8a5236', quanto=0.8)
    caixa('patamar', 160, 4, 60, z=200, material=ferro, chanfro=0.4)
    # grade do piso do patamar (barras finas por cima da chapa) e cantoneiras de borda
    for i in range(15):
        caixa(f'piso{i}', 1.6, 1.2, 58, x=-70 + i * 10, z=204, material=ferro, chanfro=0)
    for y in (-30, 30):
        caixa(f'cant{y}', 162, 7, 2, y=y, z=197, material=ferro, chanfro=0.3)
    for i in range(9):
        tubo(f'grade{i}', (-80 + i * 20, -30, 204), (-80 + i * 20, -30, 250), 1.3, material=ferro, lados=5)
    tubo('corrimao', (-80, -30, 250), (80, -30, 250), 2, material=ferrugem, lados=6)
    for s in (-1, 1):
        tubo(f'mao{s}', (s * 80, -30, 204), (s * 80, 30, 204), 1.5, material=ferro, lados=5)
    # lance diagonal descendo para a esquerda
    for i in range(10):
        z = 196 - i * 19
        caixa(f'degrau{i}', 50, 2.5, 12, x=-110 - i * 14, y=0, z=z, material=ferro, chanfro=0.3)
        caixa(f'espelho{i}', 50, 4, 1.2, x=-104 - i * 14, y=0, z=z + 2.5, material=ferro, chanfro=0)
    for y in (-26, 26):
        lg = caixa(f'longarina{y}', 9, 250, 2.4, y=y, z=-125, material=ferro, chanfro=0.3)
        girar(lg, 'y', math.degrees(math.atan2(150, 194)))
        mover(lg, -175, 0, 103)
        for k in range(4):
            u = (k + 0.5) / 4
            tubo(f'balaustre{y}{k}', (-100 - 150 * u, y, 200 - 194 * u + 2), (-100 - 150 * u, y, 246 - 194 * u), 1.1,
                 material=ferro, lados=5)
        tubo(f'corr{y}', (-100, y, 246), (-250, y, 52), 1.6, material=ferrugem, lados=6)
    for s in (-1, 1):
        tubo(f'suporte{s}', (s * 70, 30, 200), (s * 70, 30, 150), 2, material=ferro, lados=6)
    return {'tris': 1500}


@peca('pinhao', tris=1600, tex=256, ao=0.55)
def pinhao():
    """Pinhão de 12 dentes com o mesmo passo da engrenagem (raio primitivo 59 contra 118: na mesma escala as duas
    engatam e o pinhão gira o dobro). Alma cheia com quatro furos redondos, cubo de latão e chaveta."""
    ferro = M.ferro('ferro', '#55545c', quanto=0.35)
    escuro = M.ferro('ferro2', '#2e2e34', quanto=0.2)
    latao = M.latao('latao', '#c89a4a')
    R0, R1, n = 53, 65, 12
    pts = []
    for i in range(n):
        for fa, r in ((-0.30, R0), (-0.17, R1), (0.17, R1), (0.30, R0)):
            a = math.tau * (i + 0.5 + fa) / n
            pts.append((r * math.cos(a), r * math.sin(a)))
    disco = prisma('dentes', pts, 18, material=ferro, chanfro=0)
    for i in range(4):
        a = math.tau * (i + 0.5) / 4
        furar(disco, cilindro(f'furo{i}', 11, 40, x=31 * math.cos(a), z=31 * math.sin(a), eixo='y', lados=16, chanfro=0))
    toro('aro', 46, 2.4, eixo='y', y=-9, material=escuro, lados=36, seg=6)
    cilindro('cubo', 17, 28, eixo='y', lados=18, material=latao, chanfro=1)
    caixa('chaveta', 5, 4, 30, z=6, material=escuro, chanfro=0)
    cilindro('eixo', 7, 36, eixo='y', lados=12, material=escuro, chanfro=0.5)
    return {'tris': 1600}   # centrado na origem, como a engrenagem


@peca('cilindroVapor', tris=2500, tex=256, ao=0.5)
def cilindro_vapor():
    """Cilindro da máquina a vapor deitado (eixo em x, centro na origem): corpo de ferro com cintas, tampas de latão
    aparafusadas, caixa de válvula em cima com volante de manobra, manômetro de mostrador claro e o cano de escape."""
    ferro = M.ferro('ferro', '#5a5054', quanto=0.35)
    escuro = M.ferro('ferro2', '#2c2a30', quanto=0.25)
    latao = M.latao('latao', '#c8964a')
    vermelho = M.tinta('vermelho', '#a8322a', base='#3a3436', lascas=0.5)
    mostrador = mat_emissao('mostrador', '#f4ecd0', 1.2)
    cilindro('corpo', 70, 170, eixo='x', lados=28, material=ferro, chanfro=1.5)
    for sx in (-1, 1):
        cilindro(f'tampa{sx}', 80, 16, x=sx * 92, eixo='x', lados=28, material=latao, chanfro=1.5)
        cilindro(f'cubo{sx}', 26, 14, x=sx * 106, eixo='x', lados=16, material=escuro, chanfro=1)
        for i in range(10):
            a = math.tau * i / 10
            esfera(f'parafuso{sx}{i}', 4.2, x=sx * 101, y=70 * math.cos(a), z=70 * math.sin(a), material=escuro, seg=8)
    for x in (-40, 40):
        cilindro(f'cinta{x}', 73, 10, x=x, eixo='x', lados=28, material=escuro, chanfro=0.6)
    # caixa de válvula e volante
    caixa('valvula', 70, 34, 56, z=60, material=ferro, chanfro=2)
    caixa('tampaValvula', 78, 8, 62, z=92, material=latao, chanfro=1)
    tubo('hasteVolante', (20, 0, 100), (20, 0, 136), 3.2, material=escuro, lados=8)
    toro('volante', 22, 3.2, x=20, z=138, eixo='z', material=vermelho, lados=24, seg=8)
    for i in range(4):
        a = math.tau * i / 4 + 0.4
        tubo(f'raioVolante{i}', (20, 0, 138), (20 + 21 * math.cos(a), 21 * math.sin(a), 138), 1.8, material=vermelho, lados=6)
    # manômetro: cano fino, caixa redonda de latão e mostrador claro virado para a câmera, com o ponteiro
    tubo('canoMan', (-24, 0, 100), (-24, 0, 128), 2.4, material=latao, lados=8)
    cilindro('caixaMan', 21, 10, x=-24, y=0, z=150, eixo='y', lados=24, material=latao, chanfro=0.8)
    cilindro('vidroMan', 17, 2, x=-24, y=-5.5, z=150, eixo='y', lados=24, material=mostrador, chanfro=0)
    for i in range(7):
        a = math.radians(220 - i * 43)
        caixa(f'marca{i}', 1.4, 1.4, 4.4, x=-24 + 14 * math.cos(a), y=-7, z=150 + 14 * math.sin(a) - 0.7, material=escuro, chanfro=0)
    p = caixa('ponteiro', 1.8, 1.2, 13, x=-24, y=-7.2, z=150, material=vermelho, chanfro=0)
    girar(p, 'y', 35, centro=(-24, -7.2, 150))
    # cano de escape saindo de trás e subindo
    tubo('escape1', (60, 10, 60), (60, 10, 130), 10, material=escuro, lados=12)
    toro('cotovelo', 14, 10, x=74, y=10, z=130, eixo='y', material=escuro, lados=12, seg=10, arco=(math.radians(90), math.radians(180)))
    tubo('escape2', (74, 10, 144), (110, 10, 144), 10, material=escuro, lados=12)
    cilindro('bocal', 13, 10, x=112, y=10, z=144, eixo='x', lados=14, material=latao, chanfro=0.6)
    # sapatas de apoio
    for x in (-60, 60):
        tronco(f'sapata{x}', 34, 70, 22, 50, 24, x=x, z=-88, material=escuro, chanfro=1)
    return {'tris': 2500}


def _obelisco_quebrado(fuste, ponta, pedestal, semente, lado):
    """Obelisco de granito com hieróglifos. fuste = altura do pedaço; ponta = tem o piramidião; pedestal = de pé na
    base de pedra (a quebra fica em cima); senão é o pedaço que caiu (a quebra fica embaixo). Cortes oblíquos fazem a
    pedra lascada. lado = sinal de x da segunda face com hieróglifos (a que fica à vista no jogo)."""
    granito = M.granito('granito', '#d2ac70')
    sombra = M.granito('granito2', '#a8844e')
    ouro = M.ouro('ouro', '#f0c040')
    random.seed(semente)
    W0, W1, H = 64, 44, 520           # o obelisco inteiro afina de 64 para 44 em 520
    base_h = 0
    if pedestal:
        caixa('pedestal', 104, 30, 104, material=sombra, chanfro=1.5)
        caixa('pedestal2', 86, 12, 86, z=30, material=granito, chanfro=1)
        base_h = 42
    # o pedaço guarda a fração [u0, u1] do obelisco inteiro (0 = pé, 1 = topo do fuste)
    u0, u1 = (0.0, fuste / H) if pedestal else (1 - fuste / H, 1.0)
    wa, wb = W0 + (W1 - W0) * u0, W0 + (W1 - W0) * u1
    pedra = tronco('fuste', wa, wa, wb, wb, fuste, z=base_h, material=granito, chanfro=0.8)
    if ponta:
        tronco('pira', wb, wb, 0, 0, wb * 0.9, z=base_h + fuste, material=ouro, chanfro=0.4)
    # a quebra: dois cortes oblíquos em cunha (pedra lascada), em cima do toco ou embaixo do pedaço
    zq = base_h + fuste if pedestal else base_h
    for k, (ang, dz, eixo) in enumerate(((22, 0, 'x'), (-32, -6, 'y'))):
        c = caixa(f'corte{k}', 200, 120, 200, z=0, chanfro=0)
        if pedestal:
            mover(c, dz=zq - 22 + dz)
        else:
            mover(c, dz=zq - 120 + 22 - dz)
        girar(c, eixo, ang, centro=(0, 0, zq))
        furar(pedra, c)
    # hieróglifos em relevo nas duas faces que aparecem (frente e lado)
    passo = 24
    z = base_h + (28 if pedestal else 60)
    while z < base_h + fuste - (52 if pedestal else 20):
        u = u0 + (z - base_h) / H
        w = W0 + (W1 - W0) * u
        for face in ('frente', 'lado'):
            kind = random.choice(['olho', 'barra', 'circ', 'ave'])
            dx = random.uniform(-w * 0.12, w * 0.12)
            if face == 'frente':
                x, y, eix = dx, -(w / 2 + 0.2), 'y'
            else:
                x, y, eix = lado * (w / 2 + 0.2), dx, 'x'
            if kind == 'circ':
                cilindro(f'g{z}{face}', 5, 2.4, x=x, y=y, z=z, eixo=eix, lados=10, material=sombra, chanfro=0)
            else:
                lw = {'barra': 16, 'olho': 10, 'ave': 8}[kind]
                lh = {'barra': 4, 'olho': 6, 'ave': 12}[kind]
                if face == 'frente':
                    caixa(f'g{z}{face}', lw, lh, 2.4, x=x, y=y, z=z - lh / 2, material=sombra, chanfro=0)
                else:
                    caixa(f'g{z}{face}', 2.4, lh, lw, x=x, y=y, z=z - lh / 2, material=sombra, chanfro=0)
        z += passo


@peca('obeliscoToco', tris=1600, tex=256, ao=0.5)
def obelisco_toco():
    """Pé de obelisco quebrado, de pé no pedestal: 150 de fuste com a quebra lascada em cima."""
    _obelisco_quebrado(150, False, True, 7, 1)
    return {'tris': 1600}


@peca('obeliscoTombado', tris=2000, tex=256, ao=0.5)
def obelisco_tombado():
    """O resto do mesmo obelisco (o que caiu): 360 de fuste com o piramidião de ouro e a quebra lascada no pé. Feito
    de pé (base em z = 0); no jogo, deitar com rot z = -π/2 (o topo aponta para +x)."""
    _obelisco_quebrado(360, True, False, 9, -1)
    return {'tris': 2000}
