# Biblioteca de materiais procedurais do Relevo (Blender 5.2, segundo plano). Cada função devolve um material
# Principled cujo Base Color sai de nós procedurais (Noise, Voronoi, Wave, ColorRamp, oclusão e "pointiness"). As
# peças com tex= (tools/relevo/registro.py) assam esse Base Color numa textura (tools/relevo/textura.py); sem textura,
# o exportador lê só a cor parada do Principled (a cor média que cada função também deixa no default_value).
#
# Regras de arte: o jogo desenha em toon de 3 faixas com contorno de nanquim, então a textura dá matéria (veio,
# mancha, desgaste, frestas) com contraste moderado, nunca foto. Paleta perto das cores dos cenários; frestas um pouco
# mais escuras (oclusão no próprio material), quinas um pouco mais claras (desgaste por "pointiness", só no Cycles).
# Escalas em 1/unidade do jogo (lutador ≈ 230); coordenadas de objeto (no bake, o objeto já foi aplicado = mundo).
import bpy

from comum import U, lin


# ---------------------------------------------------------------- nós

class _N:
    """Atalhos para montar a árvore de nós de um material."""

    def __init__(self, nome, rug=0.6, metal=0.0, spec=0.4):
        self.m = bpy.data.materials.new(nome)
        self.m.use_nodes = True
        self.nt = self.m.node_tree
        self.pb = self.nt.nodes['Principled BSDF']
        self.pb.inputs['Roughness'].default_value = rug
        self.pb.inputs['Metallic'].default_value = metal
        self.pb.inputs['Specular IOR Level'].default_value = spec
        tc = self.nt.nodes.new('ShaderNodeTexCoord')
        mp = self.nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1 / U, 1 / U, 1 / U)
        self.nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        self.vec = mp.outputs['Vector']

    def _lig(self, a, b):
        if isinstance(a, (int, float)):
            b.default_value = a
        elif isinstance(a, tuple):
            b.default_value = a
        else:
            self.nt.links.new(a, b)

    def esticar(self, sx=1.0, sy=1.0, sz=1.0, vec=None):
        """Coordenadas esticadas (veio de madeira, fibra): escala menor = traço mais comprido naquele eixo."""
        mp = self.nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (sx, sy, sz)
        self.nt.links.new(vec or self.vec, mp.inputs['Vector'])
        return mp.outputs['Vector']

    def ruido(self, escala, detalhe=4.0, aspereza=0.55, distorcao=0.0, vec=None, semente=0.0):
        n = self.nt.nodes.new('ShaderNodeTexNoise')
        n.noise_dimensions = '4D'
        n.inputs['Scale'].default_value = escala
        n.inputs['Detail'].default_value = detalhe
        n.inputs['Roughness'].default_value = aspereza
        n.inputs['Distortion'].default_value = distorcao
        n.inputs['W'].default_value = semente
        self.nt.links.new(vec or self.vec, n.inputs['Vector'])
        return n.outputs['Fac']

    def voronoi(self, escala, saida='Distance', feature='F1', vec=None, aleat=1.0):
        n = self.nt.nodes.new('ShaderNodeTexVoronoi')
        n.feature = feature
        n.inputs['Scale'].default_value = escala
        n.inputs['Randomness'].default_value = aleat
        self.nt.links.new(vec or self.vec, n.inputs['Vector'])
        return n.outputs[saida]

    def onda(self, escala, direcao='Z', tipo='BANDS', distorcao=4.0, detalhe=2.0, perfil='SIN', vec=None):
        n = self.nt.nodes.new('ShaderNodeTexWave')
        n.wave_type = tipo
        if tipo == 'BANDS':
            n.bands_direction = direcao
        else:
            n.rings_direction = direcao
        n.wave_profile = perfil
        n.inputs['Scale'].default_value = escala
        n.inputs['Distortion'].default_value = distorcao
        n.inputs['Detail'].default_value = detalhe
        self.nt.links.new(vec or self.vec, n.inputs['Vector'])
        return n.outputs['Fac']

    def faixa(self, x, de, ate, para=(0.0, 1.0)):
        """Map Range: leva [de, ate] para [para0, para1] (cortado)."""
        n = self.nt.nodes.new('ShaderNodeMapRange')
        n.clamp = True
        self._lig(x, n.inputs['Value'])
        n.inputs['From Min'].default_value = de
        n.inputs['From Max'].default_value = ate
        n.inputs['To Min'].default_value = para[0]
        n.inputs['To Max'].default_value = para[1]
        return n.outputs['Result']

    def mat(self, op, a, b):
        n = self.nt.nodes.new('ShaderNodeMath')
        n.operation = op
        n.use_clamp = False
        self._lig(a, n.inputs[0])
        self._lig(b, n.inputs[1])
        return n.outputs['Value']

    def rampa(self, fac, paradas, interp='LINEAR'):
        """ColorRamp: paradas = [(posição, '#rrggbb'), ...]."""
        n = self.nt.nodes.new('ShaderNodeValToRGB')
        cr = n.color_ramp
        cr.interpolation = interp
        cr.elements[0].position = paradas[0][0]
        cr.elements[0].color = (*lin(paradas[0][1]), 1)
        cr.elements[1].position = paradas[-1][0]
        cr.elements[1].color = (*lin(paradas[-1][1]), 1)
        for pos, cor in paradas[1:-1]:
            e = cr.elements.new(pos)
            e.color = (*lin(cor), 1)
        self._lig(fac, n.inputs['Fac'])
        return n.outputs['Color']

    def misturar(self, a, b, fac, modo='MIX'):
        n = self.nt.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.blend_type = modo
        n.clamp_result = True
        for val, sock in ((a, n.inputs['A']), (b, n.inputs['B'])):
            if isinstance(val, str):
                sock.default_value = (*lin(val), 1)
            else:
                self._lig(val, sock)
        self._lig(fac, n.inputs['Factor'])
        return n.outputs['Result']

    def oclusao(self, dist):
        """0 na fresta, 1 aberto (dist em unidades do jogo)."""
        n = self.nt.nodes.new('ShaderNodeAmbientOcclusion')
        n.samples = 16
        n.only_local = True
        n.inputs['Distance'].default_value = dist * U
        return n.outputs['AO']

    def quina(self, forca=1.0, de=0.56, ate=0.64):
        """1 nas quinas vivas (pointiness do Cycles), 0 no plano e nas curvas suaves (cilindro, esfera ficam em
        0,5 a 0,55 nas malhas do jogo). Na prévia EEVEE vale 0,5 → 0."""
        g = self.nt.nodes.new('ShaderNodeNewGeometry')
        return self.faixa(g.outputs['Pointiness'], de, ate, (0.0, forca))

    def frestas(self, cor, escura, dist=6.0, forca=0.7):
        """Escurece cor nas frestas para a cor escura (sujeira, pátina, verniz acumulado)."""
        oc = self.faixa(self.oclusao(dist), 0.35, 1.0, (forca, 0.0))
        return self.misturar(cor, escura, oc)

    def quinas(self, cor, clara, forca=0.7, de=0.56, ate=0.64):
        return self.misturar(cor, clara, self.quina(forca, de, ate))

    def fim(self, cor, media, relevo=0.0, escala_relevo=0.5):
        """Liga a cor ao Base Color; media ('#rrggbb') fica parada para o caminho sem textura."""
        self.pb.inputs['Base Color'].default_value = (*lin(media), 1)
        self._lig(cor, self.pb.inputs['Base Color'])
        if relevo > 0:
            bp = self.nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = relevo
            bp.inputs['Distance'].default_value = 0.02
            self.nt.links.new(self.ruido(escala_relevo, 6.0, 0.6), bp.inputs['Height'])
            self.nt.links.new(bp.outputs['Normal'], self.pb.inputs['Normal'])
        return self.m


def _tons(cor, k):
    """Cor mais clara (k > 0) ou mais escura (k < 0) em sRGB, mantendo o matiz."""
    h = cor.lstrip('#')
    c = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    c = [round(x + (255 - x) * k) if k > 0 else round(x * (1 + k)) for x in c]
    return '#%02x%02x%02x' % tuple(max(0, min(255, x)) for x in c)


# ---------------------------------------------------------------- madeira

def madeira(nome='madeira', cor='#8a5a34', escura=None, clara=None, veio='z', escala=1.0, nos=True, desgaste=0.4):
    """Madeira com veio (traços compridos na direção do veio: 'x', 'y' ou 'z') e nós escuros. escala > 1 = veio mais
    fino. Frestas mais escuras, quinas gastas mais claras."""
    N = _N(nome, rug=0.7)
    escura = escura or _tons(cor, -0.32)
    clara = clara or _tons(cor, 0.16)
    s = {'x': (0.06, 1.0, 1.0), 'y': (1.0, 0.06, 1.0), 'z': (1.0, 1.0, 0.06)}[veio]
    v = N.esticar(*s)
    linhas = N.ruido(0.15 * escala, 5.0, 0.62, 2.5, vec=v)
    tabua = N.ruido(0.05 * escala, 2.0, 0.5, vec=v, semente=3.0)
    cor_v = N.rampa(N.mat('MULTIPLY', N.mat('ADD', linhas, N.mat('MULTIPLY', tabua, 0.5)), 0.68),
                    [(0.28, escura), (0.4, cor), (0.52, clara)])
    if nos:
        d = N.voronoi(0.03 * escala, vec=N.esticar(*[x * 3 for x in s]))
        anel = N.faixa(d, 0.05, 0.16, (1.0, 0.0))
        cor_v = N.misturar(cor_v, escura, N.mat('MULTIPLY', anel, 0.8))
    cor_v = N.frestas(cor_v, _tons(cor, -0.5), 5.0, 0.55)
    cor_v = N.quinas(cor_v, clara, desgaste)
    return N.fim(cor_v, cor)


def laca(nome='laca', cor='#9a2a22', base='#3a2418', desgaste=0.5, brilho=None):
    """Madeira laqueada gasta: laca lisa com leve variação, quinas e manchas gastas mostrando a madeira escura,
    laca mais funda (escura) nas frestas."""
    N = _N(nome, rug=0.3, spec=0.6)
    brilho = brilho or _tons(cor, 0.12)
    tom = N.rampa(N.ruido(0.04, 3.0, 0.5), [(0.38, _tons(cor, -0.12)), (0.5, cor), (0.62, brilho)])
    manchas = N.faixa(N.ruido(0.05, 3.0, 0.65, semente=7.0), 0.53, 0.57, (0.0, desgaste))
    gasto = N.mat('MAXIMUM', manchas, N.quina(1.0))
    c = N.misturar(tom, base, N.mat('MULTIPLY', gasto, 0.9))
    c = N.frestas(c, _tons(cor, -0.45), 5.0, 0.6)
    return N.fim(c, cor)


# ---------------------------------------------------------------- pedra

def pedra(nome='pedra', cor='#a8aab0', escura=None, salpico=0.5, liquen=None, escala=1.0):
    """Pedra lavrada (granito claro): manchas largas, salpicado fino de grãos escuros e claros, frestas escuras e
    líquen opcional (cor) nas partes de baixo e nas frestas."""
    N = _N(nome, rug=0.85)
    escura = escura or _tons(cor, -0.22)
    manchas = N.rampa(N.ruido(0.03 * escala, 4.0, 0.6, 0.4), [(0.38, escura), (0.5, cor), (0.62, _tons(cor, 0.12))])
    grao = N.voronoi(0.09 * escala, 'Distance')
    pontos = N.faixa(grao, 0.08, 0.24, (salpico, 0.0))
    c = N.misturar(manchas, _tons(cor, -0.45), pontos)
    claro = N.faixa(N.voronoi(0.07 * escala, 'Distance', vec=N.esticar(1.3, 1.3, 1.3)), 0.05, 0.18, (salpico * 0.6, 0.0))
    c = N.misturar(c, _tons(cor, 0.25), claro)
    if liquen:
        mancha_l = N.faixa(N.ruido(0.05, 5.0, 0.6, semente=11.0), 0.55, 0.61, (0.0, 0.8))
        oc = N.faixa(N.oclusao(8.0), 0.3, 0.8, (1.0, 0.0))
        c = N.misturar(c, liquen, N.mat('MAXIMUM', mancha_l, N.mat('MULTIPLY', oc, 0.7)))
    c = N.frestas(c, _tons(cor, -0.5), 6.0, 0.6)
    c = N.quinas(c, _tons(cor, 0.18), 0.5)
    return N.fim(c, cor)


def granito(nome='granito', cor='#c9a46a', escala=1.0):
    """Granito rosado/dourado do Egito: salpico forte de feldspato e mica."""
    return pedra(nome, cor, salpico=0.7, escala=escala * 1.2)


def arenito(nome='arenito', cor='#d2ac70', faixas=0.5, escala=1.0):
    """Arenito: estratos horizontais ondulados (cor alternando de leve), grão fino, erosão escura nas frestas."""
    N = _N(nome, rug=0.9)
    estrato = N.onda(0.035 * escala, 'Z', 'BANDS', 6.0, 3.0)
    c = N.rampa(N.mat('ADD', N.mat('MULTIPLY', estrato, faixas), N.mat('MULTIPLY', N.ruido(0.1, 3.0), 1 - faixas)),
                [(0.25, _tons(cor, -0.16)), (0.5, cor), (0.8, _tons(cor, 0.12))])
    grao = N.faixa(N.ruido(0.6 * escala, 2.0, 0.5), 0.35, 0.65, (0.0, 1.0))
    c = N.misturar(c, _tons(cor, -0.1), N.mat('MULTIPLY', grao, 0.35))
    c = N.frestas(c, _tons(cor, -0.45), 7.0, 0.6)
    c = N.quinas(c, _tons(cor, 0.2), 0.5)
    return N.fim(c, cor)


def concreto(nome='concreto', cor='#b3b0a6', musgo='#6f7a5a', altura_agua=None, escorrido=0.5):
    """Concreto de quebra-mar: furinhos (bolhas), manchas, escorridos verticais de água e limo/musgo nas frestas e
    abaixo da linha d'água (altura_agua, unidades do jogo; None = sem linha)."""
    N = _N(nome, rug=0.95)
    c = N.rampa(N.ruido(0.035, 4.0, 0.6), [(0.38, _tons(cor, -0.14)), (0.52, cor), (0.64, _tons(cor, 0.08))])
    furos = N.faixa(N.voronoi(0.3, 'Distance', aleat=1.0), 0.0, 0.12, (0.7, 0.0))
    c = N.misturar(c, _tons(cor, -0.4), furos)
    esc = N.faixa(N.ruido(0.12, 3.0, 0.5, vec=N.esticar(1.0, 1.0, 0.08), semente=5.0), 0.52, 0.62, (0.0, escorrido))
    c = N.misturar(c, _tons(cor, -0.25), esc)
    limo = N.mat('MULTIPLY', N.faixa(N.oclusao(10.0), 0.3, 0.85, (1.0, 0.0)), 0.8)
    limo = N.mat('MAXIMUM', limo, N.faixa(N.ruido(0.04, 4.0, 0.6, semente=9.0), 0.56, 0.62, (0.0, 0.7)))
    if altura_agua is not None:
        sep = N.nt.nodes.new('ShaderNodeSeparateXYZ')
        N.nt.links.new(N.vec, sep.inputs['Vector'])
        z = N.mat('ADD', sep.outputs['Z'], N.mat('MULTIPLY', N.ruido(0.08), 14.0))
        limo = N.mat('MAXIMUM', limo, N.faixa(z, altura_agua, altura_agua - 6, (0.0, 0.9)))
    c = N.misturar(c, musgo, limo)
    return N.fim(c, cor)


def neve(nome='neve', cor='#f2f5fb', sombra='#c8d4ea'):
    """Neve: branco com leve ondulação e azul nas frestas e embaixo das bordas."""
    N = _N(nome, rug=0.8)
    c = N.rampa(N.ruido(0.05, 3.0, 0.5), [(0.4, _tons(cor, -0.06)), (0.6, cor)])
    c = N.frestas(c, sombra, 5.0, 0.8)
    return N.fim(c, cor)


# ---------------------------------------------------------------- metais

def bronze(nome='bronze', cor='#b07c3c', patina='#5a9a84', quanto=0.5, polido=0.6):
    """Bronze com pátina de verdete: verde-azulado nas frestas e em manchas escorridas, quinas polidas claras."""
    N = _N(nome, rug=0.45, metal=1.0)
    c = N.rampa(N.ruido(0.05, 4.0, 0.55), [(0.38, _tons(cor, -0.2)), (0.5, cor), (0.62, _tons(cor, 0.12))])
    oc = N.faixa(N.oclusao(6.0), 0.3, 0.95, (1.0, 0.0))
    mancha = N.faixa(N.ruido(0.05, 3.0, 0.62, vec=N.esticar(1.0, 1.0, 0.5), semente=4.0), 0.5, 0.55, (0.0, 1.0))
    pat = N.mat('MULTIPLY', N.mat('MAXIMUM', oc, N.mat('MULTIPLY', mancha, 0.85)), quanto * 1.6)
    pat_c = N.rampa(N.ruido(0.2, 3.0), [(0.4, _tons(patina, -0.12)), (0.6, _tons(patina, 0.15))])
    c = N.misturar(c, pat_c, pat)
    c = N.quinas(c, _tons(cor, 0.35), polido)
    return N.fim(c, cor)


def latao(nome='latao', cor='#c8964a', polido=0.7):
    """Latão: amarelo quente, escurecido (oxidado) nas frestas, quinas polidas."""
    N = _N(nome, rug=0.35, metal=1.0)
    c = N.rampa(N.ruido(0.06, 3.0), [(0.4, _tons(cor, -0.12)), (0.6, _tons(cor, 0.08))])
    mancha = N.faixa(N.ruido(0.05, 3.0, 0.6, semente=12.0), 0.52, 0.57, (0.0, 0.55))
    c = N.misturar(c, _tons(cor, -0.4), mancha)
    c = N.frestas(c, _tons(cor, -0.55), 5.0, 0.75)
    c = N.quinas(c, _tons(cor, 0.4), polido)
    return N.fim(c, cor)


def ouro(nome='ouro', cor='#f0c040'):
    """Folha de ouro: brilho quente com leve batido e frestas castanhas."""
    N = _N(nome, rug=0.3, metal=1.0)
    c = N.rampa(N.voronoi(0.06, 'Distance'), [(0.0, _tons(cor, 0.16)), (0.5, cor), (0.9, _tons(cor, -0.16))])
    c = N.frestas(c, _tons(cor, -0.5), 4.0, 0.7)
    c = N.quinas(c, _tons(cor, 0.4), 0.6)
    return N.fim(c, cor)


def ferro(nome='ferro', cor='#3a3c44', ferrugem='#7a4a32', quanto=0.4, escorrido=0.5):
    """Ferro fundido com ferrugem: manchas de carepa, ferrugem nas frestas e em placas, escorridos verticais e
    quinas gastas um pouco mais claras."""
    N = _N(nome, rug=0.6, metal=1.0)
    c = N.rampa(N.ruido(0.05, 4.0, 0.6), [(0.38, _tons(cor, -0.18)), (0.5, cor), (0.62, _tons(cor, 0.16))])
    placa = N.faixa(N.ruido(0.045, 3.0, 0.65, semente=2.0), 0.52, 0.57, (0.0, 1.0))
    oc = N.faixa(N.oclusao(6.0), 0.35, 0.9, (1.0, 0.0))
    esc = N.faixa(N.ruido(0.1, 3.0, 0.5, vec=N.esticar(1.0, 1.0, 0.07), semente=8.0), 0.52, 0.58, (0.0, escorrido))
    f = N.mat('MULTIPLY', N.mat('MAXIMUM', N.mat('MAXIMUM', placa, oc), esc), quanto * 1.6)
    fer = N.rampa(N.ruido(0.2, 4.0), [(0.4, _tons(ferrugem, -0.22)), (0.5, ferrugem), (0.62, _tons(ferrugem, 0.2))])
    c = N.misturar(c, fer, f)
    c = N.quinas(c, _tons(cor, 0.4), 0.6)
    return N.fim(c, cor)


def tinta(nome='tinta', cor='#b8322c', base='#4a4a50', lascas=0.4, sujeira=0.4):
    """Superfície pintada gasta (farol, guindaste, escada): tinta com lascas nas quinas e em pontos mostrando a base,
    sujeira escorrida e nas frestas."""
    N = _N(nome, rug=0.6)
    c = N.rampa(N.ruido(0.04, 3.0), [(0.4, _tons(cor, -0.08)), (0.6, _tons(cor, 0.06))])
    pontos = N.faixa(N.ruido(0.06, 3.0, 0.7, semente=6.0), 0.55, 0.58, (0.0, lascas))
    lasca = N.mat('MAXIMUM', pontos, N.quina(lascas * 1.2))
    c = N.misturar(c, base, lasca)
    esc = N.faixa(N.ruido(0.1, 3.0, 0.5, vec=N.esticar(1.0, 1.0, 0.07), semente=3.0), 0.53, 0.62, (0.0, sujeira * 0.6))
    c = N.misturar(c, _tons(cor, -0.35), esc)
    c = N.frestas(c, _tons(cor, -0.5), 5.0, sujeira)
    return N.fim(c, cor)


# ---------------------------------------------------------------- cerâmica, fibras, tecidos

def ceramica(nome='ceramica', cor='#e8b13e', escura=None, craquele=0.3):
    """Cerâmica vidrada: o vidrado se acumula escuro nas frestas e afina claro nas quinas; craquelê fino."""
    N = _N(nome, rug=0.2, spec=0.7)
    escura = escura or _tons(cor, -0.38)
    c = N.rampa(N.ruido(0.04, 3.0, 0.5), [(0.4, _tons(cor, -0.08)), (0.6, _tons(cor, 0.06))])
    trinca = N.faixa(N.voronoi(0.05, 'Distance', 'DISTANCE_TO_EDGE'), 0.0, 0.07, (craquele * 1.3, 0.0))
    c = N.misturar(c, _tons(cor, -0.25), trinca)
    c = N.frestas(c, escura, 5.0, 0.85)
    c = N.quinas(c, _tons(cor, 0.3), 0.7)
    return N.fim(c, cor)


def papel_arroz(nome='papel', cor='#f2ead8'):
    """Papel de arroz: fibras compridas e claras em várias direções, nuvens leves de espessura."""
    N = _N(nome, rug=0.9)
    c = N.rampa(N.ruido(0.1, 3.0), [(0.3, _tons(cor, -0.08)), (0.7, cor)])
    for i, s in enumerate(((0.05, 1.0, 1.0), (1.0, 0.05, 1.0), (1.0, 1.0, 0.05))):
        fibra = N.faixa(N.ruido(0.25, 2.0, 0.5, vec=N.esticar(*s), semente=i * 3.0), 0.57, 0.62, (0.0, 0.5))
        c = N.misturar(c, _tons(cor, 0.12), fibra)
    return N.fim(c, cor)


def bambu(nome='bambu', cor='#5f8a3e', escala=1.0):
    """Bambu: estrias compridas no sentido do colmo (z), pintas escuras e brilho claro nas bordas."""
    N = _N(nome, rug=0.4, spec=0.6)
    estria = N.ruido(0.5 * escala, 3.0, 0.5, vec=N.esticar(1.0, 1.0, 0.03))
    c = N.rampa(estria, [(0.38, _tons(cor, -0.16)), (0.5, cor), (0.62, _tons(cor, 0.12))])
    pinta = N.faixa(N.voronoi(0.15 * escala, 'Distance'), 0.0, 0.1, (0.5, 0.0))
    c = N.misturar(c, _tons(cor, -0.4), pinta)
    c = N.frestas(c, _tons(cor, -0.4), 4.0, 0.5)
    return N.fim(c, cor)


def corda(nome='corda', cor='#b89a68', escala=1.0):
    """Corda torcida: faixas diagonais (pernas da corda) e fiapos."""
    N = _N(nome, rug=0.95)
    perna = N.onda(0.25 * escala, 'DIAGONAL', 'BANDS', 1.5, 1.0, 'SAW')
    c = N.rampa(perna, [(0.0, _tons(cor, -0.3)), (0.5, cor), (1.0, _tons(cor, 0.1))])
    fiapo = N.faixa(N.ruido(0.8, 3.0), 0.56, 0.64, (0.0, 0.4))
    c = N.misturar(c, _tons(cor, 0.2), fiapo)
    return N.fim(c, cor)


def tecido(nome='tecido', cor='#7a3a3a', escala=1.0, manchas=0.4):
    """Tecido: trama de dois fios (faixas cruzadas finas), manchas de uso e frestas escuras."""
    N = _N(nome, rug=1.0)
    a = N.onda(0.2 * escala, 'X', 'BANDS', 0.5, 0.0)
    b = N.onda(0.2 * escala, 'Z', 'BANDS', 0.5, 0.0)
    trama = N.mat('MULTIPLY', N.mat('ADD', a, b), 0.5)
    c = N.rampa(trama, [(0.2, _tons(cor, -0.12)), (0.8, _tons(cor, 0.08))])
    m = N.faixa(N.ruido(0.04, 4.0, 0.6, semente=5.0), 0.55, 0.62, (0.0, manchas))
    c = N.misturar(c, _tons(cor, -0.3), m)
    c = N.frestas(c, _tons(cor, -0.45), 5.0, 0.6)
    return N.fim(c, cor)


# ---------------------------------------------------------------- vivos

def folhagem(nome='folha', cor='#2f5a4e', clara=None):
    """Folhagem de pinheiro: tufos (células) com o centro mais claro e as bordas escuras, frestas fundas."""
    N = _N(nome, rug=0.8)
    clara = clara or _tons(cor, 0.22)
    tufo = N.voronoi(0.1, 'Distance', vec=N.esticar(1.0, 1.0, 1.6))
    c = N.rampa(tufo, [(0.0, clara), (0.45, cor), (0.75, _tons(cor, -0.25))])
    agulha = N.faixa(N.ruido(0.7, 2.0), 0.54, 0.62, (0.0, 0.35))
    c = N.misturar(c, _tons(cor, -0.3), agulha)
    c = N.frestas(c, _tons(cor, -0.55), 10.0, 0.75)
    return N.fim(c, cor)


def casca(nome='casca', cor='#5a4438'):
    """Casca de árvore: placas verticais com sulcos fundos."""
    N = _N(nome, rug=0.95)
    sulco = N.voronoi(0.09, 'Distance', 'DISTANCE_TO_EDGE', vec=N.esticar(1.0, 1.0, 0.3))
    c = N.rampa(sulco, [(0.0, _tons(cor, -0.5)), (0.08, _tons(cor, -0.15)), (0.3, cor), (0.6, _tons(cor, 0.12))])
    c = N.frestas(c, _tons(cor, -0.5), 6.0, 0.6)
    return N.fim(c, cor)


def coral(nome='coral', cor='#e8766a', poros=0.5):
    """Coral: poros (pólipos) em células, tom mais claro nas pontas (quinas) e escuro nas frestas."""
    N = _N(nome, rug=0.7)
    c = N.rampa(N.ruido(0.05, 3.0), [(0.4, _tons(cor, -0.12)), (0.6, _tons(cor, 0.08))])
    poro = N.faixa(N.voronoi(0.12, 'Distance'), 0.05, 0.3, (poros * 1.3, 0.0))
    c = N.misturar(c, _tons(cor, -0.35), poro)
    c = N.frestas(c, _tons(cor, -0.45), 5.0, 0.6)
    c = N.quinas(c, _tons(cor, 0.35), 0.6)
    return N.fim(c, cor)


def pele_macia(nome='pele', cor='#5aa89a', listras=0.4):
    """Corpo mole (anêmona, polvo): listras verticais suaves e manchinhas claras."""
    N = _N(nome, rug=0.5)
    li = N.onda(0.08, 'Z', 'RINGS', 2.0, 1.0)
    c = N.rampa(N.mat('MULTIPLY', li, listras + 0.6), [(0.2, _tons(cor, -0.15)), (0.8, _tons(cor, 0.1))])
    pinta = N.faixa(N.voronoi(0.1, 'Distance'), 0.03, 0.18, (0.6, 0.0))
    c = N.misturar(c, _tons(cor, 0.3), pinta)
    c = N.frestas(c, _tons(cor, -0.4), 5.0, 0.6)
    return N.fim(c, cor)


def basalto(nome='basalto', cor='#26242a', polido=0.45):
    """Basalto polido (estátuas egípcias): quase preto, manchas sutis e quinas claras de polimento."""
    N = _N(nome, rug=0.35, spec=0.6)
    c = N.rampa(N.ruido(0.04, 4.0, 0.55), [(0.4, _tons(cor, -0.2)), (0.5, cor), (0.62, _tons(cor, 0.25))])
    c = N.quinas(c, _tons(cor, 0.5), polido)
    return N.fim(c, cor)
