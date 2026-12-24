# Santuário Arcano: candelabro de latão, astrolábio místico e pedestal de grimório.
import math

from comum import caixa, cilindro, esfera, girar, mat, mat_emissao, prop, torno, toro, tronco, tubo


@prop('sntCandelabra')
def candelabro(w, h):
    latao = mat('latao', '#c89e44', rug=0.28, metal=1.0, ruido=0.12, escala=0.15, cor2='#a88234')
    vela = mat('vela', '#f2e8cc', rug=0.5, emis='#ffd8a0', emis_forca=0.15)
    chama = mat_emissao('chama', '#ffd060', 2.0)
    torno('pe', [(0, 0), (14, 0), (14, 1.6), (9, 4), (5, 8), (3, 10), (0, 10)], lados=40, material=latao)
    torno('haste', [(0, 9.8), (2.4, 9.8), (2.2, 22), (4.2, 24), (2.2, 26), (2.0, 44), (0, 44)], lados=24, material=latao)
    toro('bracos', 28, 1.6, z=67, eixo='y', material=latao, arco=(-math.pi / 2 - 0.61, -math.pi / 2 + 0.61), seg=10)
    for i, x in enumerate((-15.5, 0, 15.5)):
        zc = 43 if x else 42.5
        torno(f'copo{i}', [(0, zc), (2.6, zc), (4.0, zc + 2.4), (4.0, zc + 3.2), (0, zc + 3.2)], lados=20, x=x, material=latao)
        cilindro(f'vela{i}', 2.5, 10, x=x, z=zc + 3, lados=16, material=vela, chanfro=0.3)
        esfera(f'chama{i}', 1.7, x=x, z=zc + 15.4, material=chama, seg=12, achatar=1.7)
    return {'pega': [0, -30], 'brilhos': [{'x': x, 'y': -61.5, 'r': 8, 'rgb': [255, 204, 96], 'a': 0.5, 'f': 8} for x in (-15.5, 0, 15.5)]}


@prop('sntRelic')
def astrolabio(w, h):
    latao = mat('latao', '#d4aa52', rug=0.26, metal=1.0, ruido=0.12, escala=0.15, cor2='#b08a3c')
    escuro = mat('latao_escuro', '#8c6828', rug=0.35, metal=1.0)
    nucleo = mat_emissao('nucleo', '#ffd876', 1.8)
    # pé, coluna, esfera armilar: meridiano de frente, horizonte deitado, eclíptica inclinada e o sol aceso no meio
    torno('pe', [(0, 0), (14, 0), (14, 1.8), (9, 5), (6, 12), (3, 14), (0, 14)], lados=40, material=escuro)
    tubo('coluna', (0, 0, 13.5), (0, 0, 15.5), 2.2, material=escuro)
    toro('meridiano', 17.2, 1.5, z=32.5, eixo='y', material=latao, seg=12)
    toro('horizonte', 19.6, 1.3, z=32.5, eixo='z', material=latao, seg=12)
    e = toro('ecliptica', 15, 1.2, z=32.5, eixo='z', material=latao, seg=12)
    girar(e, 'x', 62, (0, 0, 32.5))
    girar(e, 'z', 25, (0, 0, 32.5))
    esfera('sol', 5.2, z=32.5, material=nucleo, seg=24)
    esfera('ponta', 2.0, z=51.6, material=latao, seg=14)
    return {'pega': [0, -32], 'brilhos': [{'x': 0, 'y': -32.5, 'r': 14, 'rgb': [255, 216, 118], 'a': 0.45, 'f': 5}]}


@prop('sntLectern')
def pedestal(w, h):
    madeira = mat('nogueira', '#5e3a2e', rug=0.5, veio='z', veio_escala=0.12, cor2='#46281e', coat=0.3)
    escura = mat('nogueira_escura', '#4a2c24', rug=0.55, veio='x', veio_escala=0.12, cor2='#36201a', coat=0.3)
    couro = mat('couro', '#7a1c2e', rug=0.55, ruido=0.2, escala=0.3, relevo=0.3, cor2='#5e1422')
    folhas = mat('folhas', '#efe2c2', rug=0.8)
    ouro = mat('ouro', '#d8b05a', rug=0.3, metal=1.0)
    # base em degrau, coluna torneada, tampo inclinado e o grimório fechado de couro com cantoneiras de ouro
    tronco('base', 32, 26, 18, 16, 10, z=0, material=escura, chanfro=0.8)
    torno('coluna', [(0, 9.8), (5.5, 9.8), (4, 13), (3.6, 20), (5, 25), (3.6, 30), (3.8, 38), (6, 40), (0, 40)], lados=24, material=madeira)
    t = caixa('tampo', 44, 2.6, 26, z=40, material=escura, chanfro=0.6)
    girar(t, 'y', -9, (0, 0, 41))
    for nome, dz, cw, ch, m in (('capa', 2.6, 34, 1.4, couro), ('miolo', 4.0, 32.5, 3.2, folhas), ('capa2', 7.2, 34, 1.4, couro)):
        b = caixa(nome, cw, ch, 22, x=-1, z=40 + dz, material=m, chanfro=0.35)
        girar(b, 'y', -9, (0, 0, 41))
    for s in (-1, 1):
        c = caixa(f'canto{s}', 4, 1.0, 4, x=-1 + s * 15.2, y=-9.2, z=48.5, material=ouro, chanfro=0.2)
        girar(c, 'y', -9, (0, 0, 41))
    return {'pega': [0, -44], 'brilhos': []}
