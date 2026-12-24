# Base Lunar: painel de sonda (folha dourada e célula solar), rocha lunar e cilindro de oxigênio.
import math

import bpy

from comum import caixa, cilindro, esfera, faixas, girar, mat, prop, rocha, torno, toro, tronco, tubo


def _celulas(nome, cor, linha):
    """Célula solar: azul profundo com a grade de células em linhas finas (textura de tijolo)."""
    m = mat(nome, cor, rug=0.18, metal=0.3, coat=0.8)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    mp = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeMapping'][0]
    tx = nt.nodes.new('ShaderNodeTexBrick')
    tx.inputs['Scale'].default_value = 0.16
    tx.inputs['Mortar Size'].default_value = 0.06
    tx.offset = 0.0
    tx.inputs['Color1'].default_value = (*[c for c in __import__('comum').lin(cor)], 1)
    tx.inputs['Color2'].default_value = (*[c * 1.25 for c in __import__('comum').lin(cor)], 1)
    tx.inputs['Mortar'].default_value = (*__import__('comum').lin(linha), 1)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    comb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(mp.outputs['Vector'], sep.inputs[0])
    nt.links.new(sep.outputs['X'], comb.inputs['X'])
    nt.links.new(sep.outputs['Z'], comb.inputs['Y'])
    nt.links.new(comb.outputs['Vector'], tx.inputs['Vector'])
    nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    return m


@prop('lunarProbe')
def sonda(w, h):
    folha = mat('folha_dourada', '#d6a838', rug=0.3, metal=1.0, relevo=1.0, escala=0.35, ruido=0.2, cor2='#b8862a')
    painel = _celulas('celulas', '#243e7a', '#8ea4c8')
    moldura = mat('moldura', '#c8ccd4', rug=0.3, metal=1.0)
    branco = mat('branco', '#e4e8ee', rug=0.4)
    # corpo trapezoidal em folha dourada amassada, painel solar na frente, pés curtos e antena com prato
    tronco('corpo', 47, 32, 36, 24, 32, z=5.5, material=folha, chanfro=1.0)
    caixa('painel', 29, 19, 1.0, y=-14.4, z=12, material=painel, chanfro=0)
    caixa('moldura', 31, 21, 0.8, y=-14.0, z=11, material=moldura, chanfro=0.2)
    for s in (-1, 1):
        tubo(f'perna{s}', (s * 17, -8, 6), (s * 23, -10, 0.8), 1.2, material=moldura, lados=10)
        cilindro(f'pe{s}', 3.0, 1.2, x=s * 23, y=-10, z=0, lados=16, material=moldura, chanfro=0.2)
    tubo('antena', (0, 0, 37), (8, 0, 48), 0.9, material=branco, lados=8)
    torno('prato', [(0, 0), (4.6, 1.6), (4.6, 2.1), (0, 0.6)], lados=24, x=8, z=47.5, material=branco)
    return {'pega': [0, -38], 'brilhos': []}


@prop('lunarRock')
def rocha_lunar(w, h):
    regolito = mat('regolito', '#8e939c', rug=0.95, ruido=0.35, escala=0.2, relevo=0.9, cor2='#70757e')
    cratera = mat('cratera', '#62666f', rug=1.0)
    r = rocha('rocha', 46, 38, 36, semente=7, ruido=0.18, material=regolito, sub=2, base=0.14)
    for i, (x, z, rr) in enumerate([(-6, 20, 4.2), (8, 13, 3.0), (11, 26, 2.2)]):
        esfera(f'cratera{i}', rr, x=x, y=-15.6, z=z, material=cratera, seg=16, achatar=1.0)
    return {'pega': [0, -36], 'brilhos': []}


@prop('lunarCanister')
def cilindro_o2(w, h):
    pintura = mat('pintura', '#dfe5ee', rug=0.32, coat=0.3, ruido=0.08, escala=0.1)
    azul = mat('faixa_azul', '#3b9be0', rug=0.3, coat=0.3)
    aco = mat('aco', '#6a7484', rug=0.3, metal=1.0)
    corpo = torno('corpo', [(0, 0), (12, 0), (13, 1.5), (13, 40), (12.2, 44), (9.5, 47), (5, 48.6), (0, 48.8)], lados=48,
                  material=pintura, angulo=60, cortes=(16, 26))
    faixas(corpo, [(16, 26, azul)])
    torno('valvula', [(0, 48), (4.2, 48), (4.2, 52), (3, 52.6), (3, 55), (0, 55)], lados=24, material=aco)
    toro('volante', 3.6, 0.7, z=55.6, eixo='z', material=aco)
    tubo('bico', (0, 0, 51), (6.5, 0, 51), 1.3, material=aco, lados=12)
    cilindro('manometro', 2.6, 1.6, x=0, y=-4.2, z=51, eixo='y', lados=24, material=aco, chanfro=0.2)
    return {'pega': [0, -52], 'brilhos': []}
