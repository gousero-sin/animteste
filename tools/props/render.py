# Renderiza no Blender os quadros brutos dos props de cenário (um ou mais cenários por chamada).
# uso:
#   Blender -b --factory-startup --python tools/props/render.py -- --saida ~/stick-audio-gen/blender/render \
#       [--cenario temple] [--kind templeLantern] [--angulos 4]
# Sem --cenario e sem --kind, faz todos os props do catálogo que têm modelo. Lê w × h do próprio jogo
# (STAGE_PROPS em src/engine/props.js e definePalco em src/palco/*.js), então o tamanho nunca diverge.
import importlib
import os
import re
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
sys.path.insert(0, AQUI)

import comum  # noqa: E402


def catalogo():
    """{kind: (cenário, w, h)} lido do código do jogo."""
    out = {}
    with open(os.path.join(RAIZ, 'src', 'engine', 'props.js'), encoding='utf-8') as f:
        texto = f.read()
    bloco = texto[texto.index('const STAGE_PROPS'):]
    bloco = bloco[:bloco.index('\n};')]
    cenario = None
    for linha in bloco.splitlines():
        m = re.match(r"\s+(\w+): \[", linha)
        if m:
            cenario = m.group(1)
            continue
        m = re.search(r"kind: '(\w+)'.*?\bw: ([\d.]+), h: ([\d.]+)", linha)
        if m and cenario:
            out[m.group(1)] = (cenario, float(m.group(2)), float(m.group(3)))
    palco = os.path.join(RAIZ, 'src', 'palco')
    if os.path.isdir(palco):
        for nome in sorted(os.listdir(palco)):
            if not nome.endswith('.js'):
                continue
            with open(os.path.join(palco, nome), encoding='utf-8') as f:
                t = f.read()
            for ficha in re.finditer(r"definePalco\(\{\s*id: '(\w+)'(.*?)\}\);", t, re.S):
                for m in re.finditer(r"kind: '(\w+)'.*?\bw: ([\d.]+),\s*h: ([\d.]+)", ficha.group(2)):
                    out[m.group(1)] = (ficha.group(1), float(m.group(2)), float(m.group(3)))
    # itens novos da fase 4 (src/palco/itens-novos.js): um mesmo item em vários cenários, pasta própria 'itens';
    # mais dois desenhos de estado que não estão no catálogo (guarda-chuva aberto e rede aberta)
    novos = os.path.join(palco, 'itens-novos.js')
    if os.path.isfile(novos):
        with open(novos, encoding='utf-8') as f:
            t = f.read()
        for m in re.finditer(r"kind: '(itn\w+)'.*?\bw: ([\d.]+),\s*h: ([\d.]+)", t):
            out[m.group(1)] = ('itens', float(m.group(2)), float(m.group(3)))
        out['itnUmbrellaOpen'] = ('itens', 124.0, 113.0)
        out['itnNetOpen'] = ('itens', 130.0, 100.0)
    return out


def carregar_modelos():
    pasta = os.path.join(AQUI, 'modelos')
    for nome in sorted(os.listdir(pasta)):
        if nome.endswith('.py') and not nome.startswith('_'):
            importlib.import_module('modelos.' + nome[:-3])


def args():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    def opt(n, d=None):
        return a[a.index(n) + 1] if n in a else d
    return {
        'saida': os.path.expanduser(opt('--saida', '~/stick-audio-gen/blender/render')),
        'cenario': opt('--cenario'),
        'kind': opt('--kind'),
        'angulos': int(opt('--angulos', comum.ANGULOS)),
    }


def main():
    A = args()
    comum.ANGULOS = A['angulos']
    cat = catalogo()
    carregar_modelos()
    alvo = []
    for kind, (cen, w, h) in cat.items():
        if A['kind'] and kind not in A['kind'].split(','):
            continue
        if A['cenario'] and cen not in A['cenario'].split(','):
            continue
        if kind not in comum.MODELOS:
            print(f'[props] sem modelo: {kind} ({cen})')
            continue
        alvo.append((kind, cen, w, h))
    print(f'[props] {len(alvo)} props para renderizar')
    for kind, cen, w, h in alvo:
        t0 = time.time()
        comum.limpar()
        comum.semente(kind)
        info = comum.MODELOS[kind](w, h) or {}
        meta = comum.renderizar(kind, cen, w, h, os.path.join(A['saida'], cen), info)
        m = meta['modelo']
        dw, dh = m['x1'] - m['x0'], m['z1'] - m['z0']
        aviso = '' if abs(dw - w) <= w * 0.1 and abs(dh - h) <= h * 0.1 else f'  <-- confira: catálogo {w:g}×{h:g}'
        print(f'[props] {cen}/{kind}: modelo {dw:.1f}×{dh:.1f}, {meta["n"]}px, {time.time() - t0:.1f}s{aviso}')


main()
