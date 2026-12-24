# Penhasco da Tempestade: para-raios partido, caixa ferrada e rocha do penhasco (tudo molhado de chuva).
import math

from comum import caixa, cilindro, esfera, mat, prisma, prop, torno, toro, tubo


@prop('stormRod')
def para_raios(w, h):
    ferro = mat('ferro', '#4a5262', rug=0.55, metal=0.9, ruido=0.2, escala=0.2, cor2='#383e4a')
    haste = mat('haste', '#8a9bb0', rug=0.32, metal=1.0, ruido=0.15, escala=0.1, cor2='#6c7c90')
    cobre = mat('cobre', '#d9a85a', rug=0.3, metal=1.0)
    isolador = mat('isolador', '#e6dcc8', rug=0.25, coat=0.6)
    # base de ferro fundido presa num pedaço de telhado, haste com isoladores e a argola de cobre no alto, torta
    caixa('base', 24, 6, 18, z=0, material=ferro, chanfro=1.0)
    torno('colar', [(0, 6), (7, 6), (6, 10), (4, 11), (0, 11)], lados=24, material=ferro)
    tubo('haste', (0, 0, 10), (0.8, 0, 60), 3.0, 2.6, material=haste)
    for i, z in enumerate((26, 42)):
        torno(f'isolador{i}', [(0, z), (4.6, z), (5.6, z + 1.6), (4.6, z + 3.2), (3.4, z + 3.6), (0, z + 3.6)], lados=24, material=isolador)
    tubo('ponta', (0.8, 0, 60), (1.2, 0, 66), 2.0, 0.6, material=cobre)
    toro('argola', 6.2, 1.3, x=1.0, z=66.4, eixo='y', material=cobre)
    return {'pega': [0, -40], 'brilhos': [{'x': 1, 'y': -68, 'r': 11, 'rgb': [180, 236, 255], 'a': 0.32, 'f': 14}]}


@prop('stormCrate')
def caixa_ferrada(w, h):
    madeira = mat('madeira', '#7b5838', rug=0.6, veio='x', veio_escala=0.12, cor2='#5e4028', relevo=0.15, coat=0.25)
    ferro = mat('ferro', '#3c434f', rug=0.45, metal=0.85, ruido=0.25, escala=0.25, cor2='#2c3038')
    rebite = mat('rebite', '#6c7484', rug=0.35, metal=1.0)
    caixa('corpo', 47, 45, 38, z=0.5, material=madeira, chanfro=0.8)
    f = -19.6
    # moldura de ferro na frente e no tampo, cinta diagonal e rebites
    for nome, cw, ch, cx, cz in (('baixo', 50, 4, 0, 0), ('cima', 50, 4, 0, 44), ('esq', 4, 48, -23, 0), ('dir', 4, 48, 23, 0)):
        caixa(f'cinta_{nome}', cw, ch, 2.2, y=f, x=cx, z=cz, material=ferro, chanfro=0.4)
    for nome, cx in (('esq', -23), ('dir', 23)):
        caixa(f'tampo_{nome}', 4, 1.6, 40, x=cx, z=46.4, material=ferro, chanfro=0.3)
    diag = caixa('diagonal', 58, 3.6, 1.6, y=f - 0.4, z=21.2, material=ferro, chanfro=0.3)
    from comum import girar
    girar(diag, 'y', -42, (0, f, 23))
    for i, (rx, rz) in enumerate([(-23, 2), (23, 2), (-23, 46), (23, 46), (-23, 24), (23, 24), (0, 2), (0, 46)]):
        esfera(f'rebite{i}', 1.3, x=rx, y=f - 1.2, z=rz, material=rebite, seg=12)
    return {'pega': [0, -48], 'brilhos': []}


@prop('stormRock')
def rocha_penhasco(w, h):
    ardosia = mat('ardosia', '#5a6270', rug=0.42, ruido=0.35, escala=0.12, relevo=0.6, cor2='#444a56', coat=0.35)
    veio = mat('quartzo', '#c8d4e2', rug=0.3, coat=0.5)
    # lasca de ardósia com a silhueta do canvas, lapidada (faces de trás e da frente mais estreitas)
    prisma('rocha', [(-22, 0), (-20.5, 24), (-6, 38.5), (14, 32.5), (22.5, 14), (18, 0)], 32, material=ardosia, chanfro=1.4, seg=2, cone=0.22)
    # um veio de quartzo claro atravessando a pedra, como o risco do canvas
    tubo('veio', (-7, -13.2, 32.5), (10, -12.6, 27.5), 0.9, 0.6, material=veio, lados=8)
    return {'pega': [0, -38], 'brilhos': []}
