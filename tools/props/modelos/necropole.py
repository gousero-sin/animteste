# Necrópole das Areias: vaso canópico, escudo de bronze com escaravelho e bloco de arenito entalhado.
import math

from comum import caixa, esfera, faixas, girar, mat, mover, prisma, prop, torno, toro, tronco, tubo


@prop('necroUrn')
def canopico(w, h):
    alabastro = mat('alabastro', '#e6d8b4', rug=0.35, coat=0.3, ruido=0.12, escala=0.08, cor2='#d4c49c')
    ouro = mat('ouro', '#d8a632', rug=0.28, metal=1.0)
    lapis = mat('lapis', '#2c4a8a', rug=0.35, coat=0.3)
    # corpo de alabastro com faixas de ouro e lápis-lazúli; tampa dourada em forma de cabeça com nemes
    corpo = torno('corpo', [(0, 0), (10.5, 0), (11.4, 1.2), (14.8, 10), (16.2, 22), (15.2, 33), (12.4, 41), (11.4, 43.2), (0, 43.2)],
                  lados=56, material=alabastro, angulo=70, cortes=(23, 25, 27, 29))
    faixas(corpo, [(23, 25, ouro), (25, 27, lapis), (27, 29, ouro)])
    torno('colar', [(0, 42.8), (12.4, 42.8), (12.4, 44.6), (0, 44.6)], lados=56, material=ouro)
    torno('cabeca', [(0, 44.4), (11.6, 44.4), (12, 46), (10.6, 49.6), (7.6, 52.4), (4, 53.6), (0, 53.8)], lados=48, material=ouro, angulo=60)
    # orelhas de chacal (Duamutef), um pouco abertas
    for s in (-1, 1):
        ob = prisma(f'orelha{s}', [(-2.0, 0), (2.0, 0), (0.3, 7.5)], 2.6, material=ouro, chanfro=0.4)
        girar(ob, 'y', -s * 14)
        mover(ob, s * 5.2, 0.5, 49.5)
    tubo('olho_e', (-3.6, -11.2, 50.5), (-1.4, -11.6, 50.5), 0.75, material=lapis, lados=8)
    tubo('olho_d', (1.4, -11.6, 50.5), (3.6, -11.2, 50.5), 0.75, material=lapis, lados=8)
    return {'pega': [0, -50], 'brilhos': []}


@prop('necroScarab')
def escudo(w, h):
    bronze = mat('bronze', '#b4872c', rug=0.32, metal=1.0, ruido=0.15, escala=0.1, cor2='#94701e')
    claro = mat('ouro_claro', '#f0cc6a', rug=0.22, metal=1.0)
    lapis = mat('lapis', '#2c4a8a', rug=0.25, metal=0.2, coat=0.6)
    # escudo hexagonal em pé sobre a ponta, com aro em relevo e escaravelho de lápis no centro
    prisma('escudo', [(-20, 6), (-22, 30), (0, 48), (22, 30), (20, 6), (0, 0)], 6, material=bronze, chanfro=1.6, seg=3, cone=0.12)
    toro('aro', 9.2, 1.4, y=-3.4, z=24, eixo='y', material=claro)
    esfera('corpo', 5.0, y=-3.2, z=22.5, material=lapis, seg=24, achatar=1.0)
    esfera('cabeca', 2.4, y=-3.2, z=28.6, material=lapis, seg=16)
    for s in (-1, 1):
        tubo(f'pata{s}a', (s * 3.5, -4, 24), (s * 7, -4.2, 26.5), 0.6, material=claro, lados=6)
        tubo(f'pata{s}b', (s * 3.8, -4, 21), (s * 7.4, -4.2, 18.6), 0.6, material=claro, lados=6)
    for i, (rx, rz) in enumerate([(-15, 10), (15, 10), (-16, 30), (16, 30), (0, 42)]):
        esfera(f'cravo{i}', 1.3, x=rx, y=-3.2, z=rz, material=claro, seg=12)
    return {'pega': [0, -28], 'brilhos': []}


@prop('necroBlock')
def bloco(w, h):
    arenito = mat('arenito', '#cbac74', rug=0.95, ruido=0.3, escala=0.14, relevo=0.7, cor2='#b0905a')
    entalhe = mat('entalhe', '#7e6032', rug=1.0)
    caixa('bloco', 46, 40, 34, z=0, material=arenito, chanfro=2.2, seg=3)
    # ankh entalhado na face da frente (linhas escuras rasas, como os riscos do canvas)
    f = -17.15
    toro('ankh_alca', 3.6, 1.0, y=f, z=29.5, eixo='y', material=entalhe, esc=(0.8, 1.0), seg=8)
    caixa('ankh_braco', 15, 2.0, 0.5, y=f, z=24.5, material=entalhe, chanfro=0)
    caixa('ankh_haste', 2.2, 15.5, 0.5, y=f, z=8.5, material=entalhe, chanfro=0)
    for i, (x, z) in enumerate([(-15, 30), (-15, 22), (-15, 14), (15, 30), (15, 22), (15, 14)]):
        caixa(f'glifo{i}', 5 if i % 2 else 3, 1.6, 0.5, x=x, y=f, z=z, material=entalhe, chanfro=0)
    return {'pega': [0, -40], 'brilhos': []}
