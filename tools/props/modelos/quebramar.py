# Quebra-Mar: cabeço de ferro, barril cintado e boia do cais (noite de porto, lampiões).
import math

from comum import cilindro, esfera, faixas, mat, prop, torno, toro, tubo


def barril(madeira, ferro, tampo, w=46, h=56):
    """Barril de aduelas (gomos rasos em volta) com dois aros de ferro e o tampo de tábuas aparecendo por cima."""
    r0, r1 = 17.0, 22.2
    perfil = [(0, 0), (r0 - 0.6, 0), (r0, 1.2)]
    for i in range(1, 12):
        z = h * i / 12
        perfil.append((r0 + (r1 - r0) * math.sin(math.pi * z / h), z))
    perfil += [(r0, h - 1.2), (r0 - 0.6, h), (r0 - 1.6, h), (r0 - 1.6, h - 1.6), (0, h - 1.6)]
    torno('barril', perfil, lados=60, material=madeira, ondas=(20, 0.35), angulo=70)
    for z0 in (11.5, 38.5):
        perf = []
        for z in (z0, z0 + 1.6, z0 + 3.4, z0 + 5.0):
            rr = r0 + (r1 - r0) * math.sin(math.pi * z / h) + 0.7
            perf.append((rr, z))
        torno(f'aro{z0}', [(perf[0][0] - 0.7, perf[0][1])] + perf + [(perf[-1][0] - 0.7, perf[-1][1])], lados=60,
              material=ferro, tampa=(False, False), angulo=40)
    torno('tampo', [(0, h - 1.7), (r0 - 1.5, h - 1.7)], lados=60, material=tampo, tampa=(False, False))


@prop('quebraBollard')
def cabeco(w, h):
    ferro = mat('ferro_pintado', '#5c6672', rug=0.55, metal=0.7, ruido=0.35, escala=0.15, relevo=0.35, cor2='#4a3a32')
    base = mat('ferro_base', '#454c56', rug=0.6, metal=0.7, ruido=0.25, escala=0.15, cor2='#383e46')
    topo = mat('ferro_topo', '#76828f', rug=0.4, metal=0.8, ruido=0.2, escala=0.15)
    # chapa de base com parafusos, corpo de cintura fina e chapéu largo arredondado
    torno('base', [(0, 0), (20.5, 0), (20.5, 3.4), (18.5, 5), (14, 6.5), (0, 6.5)], lados=48, material=base, angulo=50)
    for i in range(6):
        a = math.radians(30 + 60 * i)
        esfera(f'parafuso{i}', 1.7, x=17 * math.cos(a), y=17 * math.sin(a), z=4.2, material=topo, seg=10, achatar=0.7)
    torno('corpo', [(0, 6), (13.6, 6), (12.4, 18), (12.0, 30), (12.8, 40), (14.6, 44), (0, 44)], lados=48, material=ferro, angulo=50)
    torno('chapeu', [(0, 43.5), (15.5, 43.5), (18.2, 45.5), (18.4, 48.5), (16.4, 51.6), (11, 53.4), (0, 54)], lados=48, material=topo, angulo=50)
    return {'pega': [0, -50], 'brilhos': []}


@prop('quebraBarrel')
def barril_cintado(w, h):
    madeira = mat('carvalho', '#8a5e3a', rug=0.6, veio='z', veio_escala=0.1, cor2='#6a442a', relevo=0.2, coat=0.15)
    ferro = mat('aro', '#3a424e', rug=0.4, metal=0.9, ruido=0.25, escala=0.2, cor2='#2a3038')
    tampo = mat('tampo', '#7a5232', rug=0.7, veio='x', veio_escala=0.12, cor2='#5a3c24')
    barril(madeira, ferro, tampo, w, h)
    return {'pega': [0, -54], 'brilhos': []}


@prop('quebraBuoy')
def boia(w, h):
    vermelho = mat('vermelho', '#e0483a', rug=0.38, coat=0.4, ruido=0.1, escala=0.15)
    branco = mat('branco', '#f2f0e8', rug=0.38, coat=0.4)
    ferro = mat('olhal', '#4a525e', rug=0.45, metal=0.9)
    from comum import torno as _t
    # esfera em gomos de lona pintada, faixa branca no meio, olhal de ferro no alto para a amarra
    perfil = [(19.6 * math.sin(math.pi * i / 24), 20.6 - 19.6 * math.cos(math.pi * i / 24)) for i in range(25)]
    b = _t('boia', perfil, lados=48, material=vermelho, angulo=60, cortes=(17.5, 24.5))
    faixas(b, [(17.5, 24.5, branco)])
    toro('olhal', 2.8, 0.9, z=42.8, eixo='y', material=ferro, seg=10)
    cilindro('pino', 1.6, 2.2, z=39.8, lados=12, material=ferro, chanfro=0.2)
    return {'pega': [0, -43], 'brilhos': []}
