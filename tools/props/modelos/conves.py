# Convés: pilha de balas de canhão, lampião de latão e barril do convés (alcatroado).
import math

from comum import caixa, cilindro, esfera, mat, mat_emissao, prop, torno, toro, tubo
from modelos.quebramar import barril


@prop('convesCannonball')
def balas(w, h):
    ferro = mat('ferro_fundido', '#5a5e6a', rug=0.42, metal=0.7, ruido=0.25, escala=0.25, relevo=0.3, cor2='#40444e')
    r = 9.6
    # duas na frente, uma atrás no meio e uma em cima: a pirâmide do canvas, de verdade
    esfera('bala1', r, x=-r, y=-3, z=r, material=ferro, seg=32)
    esfera('bala2', r, x=r, y=-3, z=r, material=ferro, seg=32)
    esfera('bala3', r, x=0, y=13.6, z=r, material=ferro, seg=32)
    esfera('bala4', r, x=0, y=3.4, z=r + 15.8, material=ferro, seg=32)
    return {'pega': [0, -30], 'brilhos': []}


@prop('convesLantern')
def lampiao(w, h):
    latao = mat('latao', '#b08a3a', rug=0.3, metal=1.0, ruido=0.15, escala=0.15, cor2='#8a6a2a')
    vidro = mat('vidro', '#ffd890', rug=0.1, transm=0.3, emis='#ffc05a', emis_forca=1.4)
    chama = mat_emissao('chama', '#fff0c0', 2.2)
    # base de latão, globo de vidro aceso com grade, chapéu cônico e alça
    torno('base', [(0, 0), (13, 0), (13, 2.4), (11.5, 4.2), (10.5, 8), (0, 8)], lados=40, material=latao)
    torno('globo', [(0, 7.8), (8.6, 7.8), (10.4, 14), (11, 23), (10.2, 32), (8.6, 38.2), (0, 38.2)], lados=40, material=vidro, angulo=60)
    esfera('chama', 2.4, z=20, y=-2, material=chama, seg=14, achatar=1.8)
    for i in range(5):
        a = math.radians(-90 + (i - 2) * 38)
        tubo(f'grade{i}', (11.2 * math.cos(a), 11.2 * math.sin(a), 8), (11.6 * math.cos(a), 11.6 * math.sin(a), 38), 0.75, material=latao, lados=8)
    torno('chapeu', [(0, 37.8), (15, 37.8), (15, 39.4), (9, 44.5), (3, 47.4), (0, 47.6)], lados=40, material=latao, angulo=50)
    toro('alca', 4.0, 0.9, z=47.4, eixo='y', material=latao, arco=(0.1, math.pi - 0.1), seg=10)
    return {'pega': [0, -48], 'brilhos': [{'x': 0, 'y': -23, 'r': 17, 'rgb': [255, 208, 108], 'a': 0.42, 'f': 6}]}


@prop('convesBarrel')
def barril_conves(w, h):
    madeira = mat('alcatroada', '#6a4a30', rug=0.5, veio='z', veio_escala=0.1, cor2='#4e3420', relevo=0.2, coat=0.3)
    ferro = mat('aro', '#2e343c', rug=0.4, metal=0.9, ruido=0.2, escala=0.2)
    tampo = mat('tampo', '#5e4028', rug=0.65, veio='x', veio_escala=0.12, cor2='#44301e')
    barril(madeira, ferro, tampo, w, h)
    return {'pega': [0, -54], 'brilhos': []}
