# Templo da Montanha: lanterna de pedra, vaso do templo e incensário de bronze.
import math

from comum import caixa, cilindro, esfera, faixas, mat, mat_emissao, prop, torno, toro, tronco


@prop('templeLantern')
def lanterna(w, h):
    pedra = mat('pedra', '#8a857c', rug=0.88, ruido=0.35, escala=0.22, relevo=0.35, cor2='#6a665e')
    escura = mat('pedra_base', '#6e6a64', rug=0.9, ruido=0.3, escala=0.25, relevo=0.35, cor2='#57534e')
    telhado = mat('telhado', '#57534f', rug=0.8, ruido=0.3, escala=0.2, relevo=0.3, cor2='#433f3c')
    bronze = mat('bronze', '#d4a246', rug=0.32, metal=1.0)
    luz = mat_emissao('janela', '#ffb040', 1.9)
    # base em degrau, corpo com a janela acesa, telhado de quatro águas e argola de bronze no topo
    caixa('base', 28, 6, 22, z=0, material=escura, chanfro=0.8)
    caixa('base2', 22, 4, 18, z=6, material=escura, chanfro=0.6)
    caixa('corpo', 18, 30, 16, z=10, material=pedra, chanfro=0.7)
    caixa('janela', 12, 16, 0.6, y=-8.1, z=16, material=luz, chanfro=0)
    caixa('caixilho_v', 1.4, 16, 0.8, y=-8.5, z=16, material=telhado, chanfro=0)
    caixa('caixilho_h', 12, 1.4, 0.8, y=-8.5, z=23.3, material=telhado, chanfro=0)
    caixa('beiral', 42, 2.4, 30, z=40, material=telhado, chanfro=0.7)
    # telhado de quatro águas: o mesmo triângulo do canvas visto de lado
    tronco('telhado', 40, 28, 4, 3, 14, z=42.4, material=telhado, chanfro=0.5)
    esfera('joia', 2.6, z=57.5, material=pedra)
    toro('argola', 3.4, 1.0, z=60.2, eixo='y', material=bronze)
    return {'pega': [0, -60], 'brilhos': [{'x': 0, 'y': -24, 'r': 13, 'rgb': [255, 196, 90], 'a': 0.4, 'f': 5}]}


@prop('templeUrn')
def vaso(w, h):
    porcelana = mat('porcelana', '#e4d6bc', rug=0.3, coat=0.5, ruido=0.08, escala=0.1)
    azul = mat('azul', '#3b6a94', rug=0.3, coat=0.5)
    oco = mat('oco', '#4a3e30', rug=0.9)
    perfil = [(0, 0), (11.5, 0), (12.4, 1.2), (15.2, 8), (17.6, 16), (18.4, 22), (17.4, 29), (14.8, 36), (12.6, 41.5),
              (12.4, 45.5), (14.2, 48.6), (15.0, 50.4), (14.2, 52), (12.6, 52), (11.2, 50.5), (10.6, 46), (0, 46)]
    vaso = torno('vaso', perfil, lados=56, material=porcelana, angulo=70, cortes=(22, 26, 34, 38))
    faixas(vaso, [(22, 26, azul), (34, 38, azul)])
    # interior escuro da boca
    torno('boca', [(0, 46.05), (10.5, 46.05)], lados=56, material=oco, tampa=(False, False))
    return {'pega': [0, -44], 'brilhos': []}


@prop('templeBrazier')
def incensario(w, h):
    bronze = mat('bronze', '#a8823e', rug=0.36, metal=1.0, ruido=0.12, escala=0.12, cor2='#8a6a30')
    escuro = mat('bronze_escuro', '#5a4428', rug=0.45, metal=1.0, ruido=0.12, escala=0.12, cor2='#46351f')
    brasa = mat_emissao('brasa', '#ff6a1e', 2.4)
    carvao = mat('carvao', '#2a2220', rug=0.9, emis='#ff4a10', emis_forca=0.6)
    cinza = mat('cinza', '#5a4e48', rug=0.95)
    # pé em tronco de cone, bojo que abre para cima, aro grosso, brasas e duas alças em pé
    torno('pe', [(0, 0), (18, 0), (18, 2.2), (15.5, 4), (13.5, 12), (14.5, 14), (0, 14)], lados=48, material=escuro, angulo=45)
    torno('bojo', [(0, 13.5), (14.5, 13.5), (16, 16), (19.5, 26), (21.5, 32), (23, 33.2), (23, 35.6), (20.5, 35.6), (19.8, 33.5), (0, 33.5)],
          lados=56, material=bronze, angulo=45)
    cilindro('cinza', 19.6, 0.6, z=33.3, lados=48, material=cinza, chanfro=0)
    for i, (bx, by) in enumerate([(-8, -4), (5, -7), (-1, 4), (10, 2), (-13, 3), (2, -1), (13, -4), (-4, -9)]):
        esfera(f'brasa{i}', 3.0 - (i % 3) * 0.5, x=bx, y=by, z=34.4, material=brasa if i % 3 else carvao, seg=12, achatar=0.55)
    for sx in (-1, 1):
        toro(f'alca{sx}', 5.0, 1.3, x=sx * 15.5, z=40.5, eixo='y', material=bronze, arco=(math.radians(-10), math.radians(190)))
        caixa(f'alca_pe{sx}a', 2.4, 6, 2.4, x=sx * 15.5 - 5.0, z=34.5, material=bronze, chanfro=0.4)
        caixa(f'alca_pe{sx}b', 2.4, 6, 2.4, x=sx * 15.5 + 5.0, z=34.5, material=bronze, chanfro=0.4)
    return {'pega': [0, -36], 'brilhos': [{'x': 0, 'y': -35, 'r': 16, 'rgb': [255, 130, 50], 'a': 0.45, 'f': 7}]}
