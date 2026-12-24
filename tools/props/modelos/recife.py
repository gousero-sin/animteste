# Recife Submerso: âncora enferrujada, coral calcificado e ânfora submersa.
import math

from comum import caixa, cilindro, esfera, faixas, girar, mat, prop, torno, toro, tronco, tubo


@prop('recifeAnchor')
def ancora(w, h):
    ferrugem = mat('ferrugem', '#6a5850', rug=0.85, metal=0.45, ruido=0.55, escala=0.12, relevo=0.6, cor2='#a8582c')
    # haste, cepo atravessado, braços em arco com patas e a argola de cima
    tubo('haste', (0, 0, 4), (0, 0, 46), 3.4, 3.0, material=ferrugem, lados=16)
    tubo('cepo', (-16, 0, 40), (16, 0, 40), 2.6, material=ferrugem, lados=14)
    for s in (-1, 1):
        esfera(f'cepo_bola{s}', 3.0, x=s * 16, z=40, material=ferrugem, seg=14)
    toro('bracos', 17.5, 3.0, z=21.5, eixo='y', material=ferrugem, arco=(math.pi + 0.28, 2 * math.pi - 0.28), seg=14)
    esfera('coroa', 4.6, z=4.4, material=ferrugem, seg=20)
    for s in (-1, 1):
        a = (2 * math.pi - 0.28) if s > 0 else (math.pi + 0.28)
        bx, bz = 17.5 * math.cos(a), 21.5 + 17.5 * math.sin(a)
        tronco(f'pata{s}', 7.5, 3.6, 0, 0, 9, x=bx, z=bz - 0.5, material=ferrugem, chanfro=0.4, dx1=s * 2.5)
    toro('argola', 5.0, 1.6, z=51, eixo='y', material=ferrugem, seg=12)
    return {'pega': [0, -46], 'brilhos': []}


@prop('recifeCoral')
def coral(w, h):
    coral = mat('coral', '#e07a68', rug=0.75, ruido=0.25, escala=0.4, relevo=1.0, cor2='#c45a4c')
    ponta = mat('ponta', '#f6b4a0', rug=0.7, relevo=0.6, escala=0.4)
    base = mat('base', '#c8a888', rug=0.95, ruido=0.3, relevo=0.8, escala=0.25)
    from comum import rocha
    rocha('base', 26, 7, 20, semente=3, ruido=0.25, material=base, sub=2, base=0.3)
    # galhos que abrem para cima, como a silhueta em forquilha do canvas
    galhos = [((0, 0, 4), (-9, -1, 30), 4.4, 3.0), ((-9, -1, 30), (-15, 0, 42), 3.0, 2.0), ((-9, -1, 30), (-4, -2, 46), 2.6, 1.8),
              ((0, 0, 4), (8, 1, 26), 4.2, 3.0), ((8, 1, 26), (17, 0, 36), 2.8, 1.9), ((8, 1, 26), (6, 0, 46), 2.6, 1.8),
              ((2, 2, 10), (0, 4, 34), 3.0, 2.2)]
    for i, (a, b, r0, r1) in enumerate(galhos):
        tubo(f'galho{i}', a, b, r0, r1, material=coral, lados=14)
        esfera(f'no{i}', r1 * 1.05, x=b[0], y=b[1], z=b[2], material=ponta if i in (1, 2, 4, 5, 6) else coral, seg=14)
    return {'pega': [0, -30], 'brilhos': []}


@prop('recifeAmphora')
def anfora(w, h):
    barro = mat('terracota', '#b8845e', rug=0.8, ruido=0.25, escala=0.15, relevo=0.4, cor2='#9a6a48')
    alga = mat('patina', '#5ca89a', rug=0.85, ruido=0.3, escala=0.3, relevo=0.6, cor2='#3e8a7c')
    oco = mat('oco', '#3a2a20', rug=1.0)
    corpo = torno('corpo', [(0, 0), (7.5, 0), (8.5, 1.5), (13, 10), (16.2, 22), (15.4, 32), (12, 40), (7, 44), (6, 50), (7.6, 52.4),
                            (7.6, 54), (5.4, 54), (5, 51), (0, 51)], lados=48, material=barro, angulo=60, cortes=(19, 25))
    faixas(corpo, [(19, 25, alga)])
    for s in (-1, 1):
        toro(f'alca{s}', 5.2, 1.4, x=s * 8.6, z=44.5, eixo='y', material=barro, arco=(-math.pi / 2 if s > 0 else math.pi / 2, math.pi / 2 if s > 0 else 3 * math.pi / 2), seg=10)
    esfera('craca1', 1.6, x=-9, y=-11.5, z=32, material=alga, seg=10, achatar=0.7)
    esfera('craca2', 1.2, x=6, y=-13.8, z=14, material=alga, seg=10, achatar=0.7)
    return {'pega': [0, -48], 'brilhos': []}
