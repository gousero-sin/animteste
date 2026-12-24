# Disco de Acreção: meteorito ferroso, estabilizador orbital e prisma gravitacional.
import math

from comum import caixa, esfera, girar, mat, mat_emissao, mat_veios, prisma, prop, rocha, torno, toro, tronco, tubo


@prop('acrecaoShard')
def meteorito(w, h):
    ferro = mat_veios('ferro_meteorico', '#4e5268', '#ffb46a', forca=2.0, escala=0.08, largura=0.02, rug=0.45, metal=0.75, relevo=0.8)
    prisma('meteorito', [(-20, 0), (-22.5, 26), (-4, 43.5), (18, 32), (22.5, 12), (14, 0)], 30, material=ferro, chanfro=2.0, seg=2, cone=0.25)
    return {'pega': [0, -40], 'brilhos': [{'x': 2, 'y': -26, 'r': 16, 'rgb': [255, 196, 110], 'a': 0.3, 'f': 5}]}


@prop('acrecaoRing')
def estabilizador(w, h):
    aco = mat('aco', '#b4bcd6', rug=0.32, metal=0.75, ruido=0.1, escala=0.1, coat=0.5)
    escuro = mat('aco_escuro', '#4a5068', rug=0.4, metal=0.9)
    nucleo = mat_emissao('nucleo', '#b47cff', 1.6)
    luz = mat_emissao('luz', '#ffc070', 1.6)
    # giroscópio: anel externo de frente, anel interno atravessado, núcleo violeta aceso, pé e dois propulsores
    tronco('pe', 16, 12, 8, 6, 5, z=0, material=escuro, chanfro=0.8)
    tubo('haste', (0, 0, 4.5), (0, 0, 7.5), 2.2, material=escuro)
    toro('anel', 17.5, 3.4, z=25, eixo='y', material=aco, seg=18)
    b = toro('anel2', 12.2, 2.0, z=25, eixo='x', material=aco, seg=14)
    girar(b, 'z', 35, (0, 0, 25))
    esfera('nucleo', 5.8, z=25, material=nucleo, seg=24)
    for s in (-1, 1):
        caixa(f'propulsor{s}', 5, 9, 7, x=s * 21.8, z=20.5, material=escuro, chanfro=1.0)
        caixa(f'luz{s}', 1.0, 3.2, 3.2, x=s * 24.4, z=23.4, material=luz, chanfro=0)
    return {'pega': [0, -46], 'brilhos': [{'x': 0, 'y': -25, 'r': 15, 'rgb': [190, 148, 255], 'a': 0.45, 'f': 6}]}


@prop('acrecaoCrystal')
def prisma_gravitacional(w, h):
    vidro = mat('prisma', '#7a50e0', rug=0.05, transm=0.6, emis='#a880ff', emis_forca=0.7, spec=0.9)
    linha = mat_emissao('linha', '#f2e4ff', 1.4)
    torno('prisma', [(12.5, 0), (14, 3), (19, 28), (0, 57.5)], lados=6, material=vidro, suave=False, fase=math.radians(30))
    tubo('linha', (0, -9.3, 8), (0, -4.8, 49), 0.55, 0.35, material=linha, lados=8)
    return {'pega': [0, -32], 'brilhos': [{'x': 0, 'y': -28, 'r': 16, 'rgb': [200, 160, 255], 'a': 0.3, 'f': 4}]}
