# Lux (cobertura art-déco): balde de champanhe, banqueta de veludo e mesa de cristal com decantador.
import math

from comum import caixa, cilindro, esfera, girar, mat, mat_emissao, prop, torno, toro, tronco, tubo


@prop('luxStand')
def balde(w, h):
    ouro = mat('ouro', '#d4aa52', rug=0.25, metal=1.0)
    prata = mat('prata', '#dfe6ee', rug=0.3, metal=0.72, ruido=0.06, escala=0.1, coat=0.6)
    garrafa = mat('garrafa', '#1e4a2e', rug=0.12, coat=0.8, spec=0.8)
    folha = mat('folha', '#e2c26a', rug=0.3, metal=1.0, relevo=0.6, escala=0.6)
    # pé dourado, haste fina, balde de prata com alças e a garrafa inclinada saindo do gelo
    torno('pe', [(0, 0), (14, 0), (14, 1.4), (8, 4), (4, 7.6), (0, 7.6)], lados=40, material=ouro)
    tubo('haste', (0, 0, 7), (0, 0, 38.5), 2.2, material=ouro)
    toro('anel', 3.4, 1.0, z=24, eixo='z', material=ouro, seg=10)
    torno('balde', [(0, 38), (9.6, 38), (10.2, 39.4), (13.6, 58.6), (14.4, 59.6), (13.2, 60.2), (12.4, 59.2), (0, 59.2)], lados=48,
          material=prata, angulo=60)
    for s in (-1, 1):
        toro(f'alca{s}', 3.0, 0.8, x=s * 13.6, z=53, eixo='y', material=prata, arco=(-math.pi / 2 if s > 0 else math.pi / 2, math.pi / 2 if s > 0 else 3 * math.pi / 2), seg=8)
    g = tubo('garrafa', (0, 2, 46), (0, 2, 60), 5.2, 5.2, material=garrafa, lados=24)
    tubo('ombro', (0, 2, 60), (0, 2, 63), 5.2, 2.2, material=garrafa, lados=24)
    tubo('gargalo', (0, 2, 63), (0, 2, 66.5), 2.2, 2.0, material=folha, lados=16)
    for ob in ('garrafa', 'ombro', 'gargalo'):
        import bpy
        girar(bpy.data.objects[ob], 'y', 12, (0, 2, 48))
    return {'pega': [0, -40], 'brilhos': []}


@prop('luxStool')
def banqueta(w, h):
    ouro = mat('ouro', '#d4aa52', rug=0.25, metal=1.0)
    veludo = mat('veludo', '#8c1a2e', rug=0.85, ruido=0.15, escala=0.3, cor2='#6a1222')
    b = veludo.node_tree.nodes['Principled BSDF']
    b.inputs['Sheen Weight'].default_value = 1.0
    b.inputs['Sheen Tint'].default_value = (1.0, 0.55, 0.6, 1)
    # quatro pernas abertas de latão, aro de descanso, assento estofado de veludo com friso dourado
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        tubo(f'perna{i}', (sx * 15.5, sy * 11, 0.6), (sx * 10, sy * 7, 40), 1.6, 1.3, material=ouro, lados=12)
        esfera(f'sapata{i}', 1.9, x=sx * 15.5, y=sy * 11, z=1.4, material=ouro, seg=12)
    toro('aro', 15.2, 1.1, z=17.5, eixo='z', material=ouro, esc=(1.0, 0.72), seg=10)
    torno('friso', [(0, 39.4), (17.5, 39.4), (18.6, 40.6), (18.6, 42), (0, 42)], lados=48, material=ouro)
    torno('assento', [(0, 41.6), (17.6, 41.6), (18.6, 44), (18.4, 49), (16.6, 52.4), (12, 54.4), (0, 55)], lados=48,
          material=veludo, angulo=70)
    return {'pega': [0, -54], 'brilhos': []}


@prop('luxDecanter')
def mesa(w, h):
    ouro = mat('ouro', '#c89e44', rug=0.25, metal=1.0)
    cristal = mat('cristal', '#e8f0f8', rug=0.04, transm=0.75, spec=0.9)
    vidro = mat('vidro', '#f6dcaa', rug=0.04, transm=0.55, spec=0.9)
    licor = mat('licor', '#e08a2a', rug=0.1, transm=0.35, emis='#f6a040', emis_forca=0.5)
    # pé e coluna dourados, tampo de cristal com aro de ouro, decantador facetado com licor âmbar
    torno('pe', [(0, 0), (15, 0), (15, 1.4), (9, 4), (4, 7.6), (0, 7.6)], lados=40, material=ouro)
    torno('coluna', [(0, 7.2), (3.2, 7.2), (2.4, 14), (3.6, 20), (2.4, 26), (2.6, 33.4), (5, 35), (0, 35)], lados=24, material=ouro)
    torno('tampo', [(0, 34.6), (20.5, 34.6), (20.5, 37.4), (0, 37.4)], lados=56, material=cristal, angulo=30)
    toro('aro', 20.6, 0.9, z=36, eixo='z', material=ouro, seg=8)
    torno('decantador', [(0, 37.4), (8, 37.4), (10.6, 40), (10.8, 44), (8.4, 48), (3.4, 50.6), (2.8, 52.4), (3.8, 53.2), (0, 53.2)],
          lados=8, material=vidro, suave=False)
    torno('licor', [(0, 38), (7.6, 38), (9.8, 40.4), (10.0, 43.4), (0, 43.4)], lados=8, material=licor, suave=False)
    torno('rolha', [(0, 53), (2.4, 53), (3.4, 55), (2.4, 56.8), (0, 57)], lados=8, material=vidro, suave=False)
    return {'pega': [0, -36], 'brilhos': [{'x': 0, 'y': -44, 'r': 12, 'rgb': [246, 184, 84], 'a': 0.28, 'f': 4}]}
