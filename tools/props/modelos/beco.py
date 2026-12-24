# Beco do Pacto: lata de lixo, hidrante de ferro e caixote de madeira.
import math

from comum import caixa, cilindro, esfera, girar, mat, prop, torno, toro, tubo


@prop('becoTrash')
def lata(w, h):
    zinco = mat('zinco', '#8a94a2', rug=0.42, metal=0.9, ruido=0.25, escala=0.12, relevo=0.25, cor2='#6c7684')
    tampa = mat('tampa', '#a2acba', rug=0.38, metal=0.9, ruido=0.2, escala=0.12, cor2='#8a94a2')
    # lata de chapa ondulada (gomos verticais), tampa larga com puxador
    torno('lata', [(0, 0), (17.5, 0), (18, 1.5), (18.4, 8), (19.6, 30), (20.6, 46), (20.9, 47.5), (0, 47.5)], lados=72,
          material=zinco, ondas=(18, 0.55), angulo=80)
    torno('tampa', [(0, 46.8), (22.6, 46.8), (23, 48.4), (22, 50.6), (16, 53.4), (6, 54.6), (0, 54.8)], lados=72, material=tampa, angulo=70)
    toro('puxador', 4.6, 1.1, z=54.6, eixo='y', material=tampa, arco=(0.15, math.pi - 0.15))
    for s in (-1, 1):
        toro(f'alca{s}', 3.6, 0.9, x=s * 20.8, z=40, eixo='x', material=tampa, arco=(-math.pi / 2, math.pi / 2))
    return {'pega': [0, -57], 'brilhos': []}


@prop('becoHydrant')
def hidrante(w, h):
    tinta = mat('tinta_vermelha', '#b23a34', rug=0.45, ruido=0.18, escala=0.2, relevo=0.2, cor2='#8a2a26', coat=0.2)
    ferro = mat('ferro', '#5a606c', rug=0.6, metal=0.8, ruido=0.25, escala=0.2, cor2='#444a54')
    latao = mat('latao', '#c89a4a', rug=0.35, metal=1.0)
    torno('base', [(0, 0), (18, 0), (18, 3.2), (14, 4.4), (12.2, 6.2), (0, 6.2)], lados=48, material=ferro)
    torno('corpo', [(0, 6), (11.6, 6), (11.2, 24), (12.6, 25), (12.6, 28.6), (11, 29.4), (0, 29.4)], lados=48, material=tinta)
    torno('cupula', [(0, 29), (11.2, 29), (10.4, 33), (7.5, 36.4), (3.5, 37.8), (0, 38)], lados=48, material=tinta)
    cilindro('porca', 2.6, 3.2, z=37.2, lados=5, material=latao, chanfro=0.3)
    for s in (-1, 1):
        cilindro(f'bocal{s}', 4.6, 7.0, x=s * 14.4, z=19, eixo='x', lados=32, material=tinta, chanfro=0.4)
        cilindro(f'tampa{s}', 5.0, 2.0, x=s * 18.8, z=19, eixo='x', lados=6, material=latao, chanfro=0.3)
    cilindro('bocal_frente', 5.0, 4.0, y=-12.5, z=14, eixo='y', lados=32, material=tinta, chanfro=0.4)
    cilindro('tampa_frente', 5.4, 1.8, y=-15.2, z=14, eixo='y', lados=6, material=latao, chanfro=0.3)
    return {'pega': [0, -36], 'brilhos': []}


@prop('becoCrate')
def caixote(w, h):
    pinho = mat('pinho', '#9a6c40', rug=0.75, veio='x', veio_escala=0.16, cor2='#7a5230', relevo=0.2)
    pinho_v = mat('pinho_v', '#8a6038', rug=0.75, veio='z', veio_escala=0.16, cor2='#6a4828', relevo=0.2)
    oco = mat('oco', '#2a1e16', rug=1.0)
    caixa('miolo', 44, 42, 36, z=1.5, material=oco, chanfro=0)
    # quatro esteios, ripas com fresta na frente, no tampo e dos lados, e a travessa diagonal
    for sx in (-1, 1):
        for sy in (-1, 1):
            caixa(f'esteio{sx}{sy}', 4.5, 46, 4.5, x=sx * 22.5, y=sy * 18.5, z=0, material=pinho_v, chanfro=0.6)
    for i, z in enumerate((1.0, 15.5, 30.0)):
        caixa(f'ripa_frente{i}', 41, 13.5, 2, y=-19.8, z=z, material=pinho, chanfro=0.5)
        caixa(f'ripa_tras{i}', 41, 13.5, 2, y=19.8, z=z, material=pinho, chanfro=0.5)
        caixa(f'ripa_lado_e{i}', 2, 13.5, 33, x=-23.4, z=z, material=pinho, chanfro=0.5)
        caixa(f'ripa_lado_d{i}', 2, 13.5, 33, x=23.4, z=z, material=pinho, chanfro=0.5)
    for i, y in enumerate((-12, 0, 12)):
        caixa(f'ripa_tampo{i}', 41, 2, 10.5, y=y, z=44, material=pinho, chanfro=0.5)
    d = caixa('travessa', 58, 4.5, 1.6, y=-21.4, z=21, material=pinho_v, chanfro=0.4)
    girar(d, 'y', -40, (0, -21.4, 23))
    return {'pega': [0, -46], 'brilhos': []}
