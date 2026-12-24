#!/usr/bin/env python3
"""Empacota os renders brutos do Blender em sprites do jogo (Python do sistema, com Pillow e numpy).

Para cada <kind>.json + <kind>_<k>.png de render.py:
  1. contorno de tinta externo (#141418) por dilatação do alfa, com espessura exata em unidades do mundo;
  2. redução 2× com alfa pré-multiplicado (sem franja escura) para PPU_SAIDA pixels por unidade do mundo;
  3. recorte de cada quadro e montagem de um atlas em linha;
  4. imagem em data URL embrulhada em script: assets/props/<cenário>/<kind>.webp.js → PropSprites.add(...)
     (WebP com alfa: ~5× menor que PNG para o mesmo quadro; --formato png gera <kind>.png.js).
     Por file:// uma imagem lida de arquivo suja o canvas e derruba o pós WebGL; data URL não (tools/props/teste-mancha.mjs).
Por fim regrava assets/props/indice.js com todos os sprites que existem.

uso: python3 tools/props/empacotar.py [--bruto ~/stick-audio-gen/blender/render] [--cenario temple] [--formato webp|png]
"""
import argparse
import base64
import io
import json
import os
import sys
import time

import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SAIDA = os.path.join(RAIZ, 'assets', 'props')
PPU_SAIDA = 3            # pixels por unidade do mundo no sprite final (câmera do jogo: ~1,4 a 3,4 px por unidade)
CONTORNO = 1.25          # espessura do contorno externo, em unidades do mundo (o canvas usa traço de 2,2 centrado)
TINTA = (0x14, 0x14, 0x18)
QUALIDADE_WEBP = 88


def dilatar(alfa, raio):
    """Máximo do alfa num disco de `raio` px, com borda suave (anti-serrilhado)."""
    h, w = alfa.shape
    r = int(np.ceil(raio + 0.5))
    pad = np.pad(alfa, r)
    out = np.zeros_like(alfa)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d = (dx * dx + dy * dy) ** 0.5
            peso = min(1.0, max(0.0, raio + 0.5 - d))
            if peso <= 0:
                continue
            fatia = pad[r + dy:r + dy + h, r + dx:r + dx + w]
            np.maximum(out, fatia * peso, out=out)
    return out


def contornar(img, raio_px):
    """Render (RGBA reto) por cima de uma silhueta de tinta dilatada. Devolve RGBA pré-multiplicado em float."""
    a = np.asarray(img, dtype=np.float32) / 255.0
    rgb, al = a[..., :3], a[..., 3]
    tinta_a = dilatar(al, raio_px)
    tinta = np.array(TINTA, dtype=np.float32) / 255.0
    # "over" em pré-multiplicado: render por cima da tinta
    pm = rgb * al[..., None]
    out_rgb = pm + tinta[None, None, :] * tinta_a[..., None] * (1 - al[..., None])
    out_a = al + tinta_a * (1 - al)
    return np.dstack([out_rgb, out_a])


def reduzir(pm, fator):
    """Reduz por `fator` inteiro em pré-multiplicado (Lanczos por canal) e devolve RGBA reto 8 bits."""
    h, w = pm.shape[:2]
    nw, nh = w // fator, h // fator
    canais = []
    for c in range(4):
        im = Image.fromarray(np.ascontiguousarray(pm[..., c], dtype=np.float32))
        canais.append(np.asarray(im.resize((nw, nh), Image.LANCZOS), dtype=np.float32))
    out = np.clip(np.dstack(canais), 0, 1)
    a = out[..., 3]
    rgb = np.where(a[..., None] > 1e-4, out[..., :3] / np.maximum(a[..., None], 1e-4), 0)
    return np.dstack([np.clip(rgb, 0, 1), a])


def recortar(rgba, folga=1):
    a = rgba[..., 3]
    ys, xs = np.nonzero(a > 2 / 255)
    if not len(xs):
        return rgba[:1, :1], 0, 0
    x0, x1 = max(0, xs.min() - folga), min(rgba.shape[1], xs.max() + 1 + folga)
    y0, y1 = max(0, ys.min() - folga), min(rgba.shape[0], ys.max() + 1 + folga)
    return rgba[y0:y1, x0:x1], x0, y0


def codificar(atlas, formato):
    im = Image.fromarray((np.clip(atlas, 0, 1) * 255 + 0.5).astype(np.uint8))
    buf = io.BytesIO()
    if formato == 'webp':
        im.save(buf, 'WEBP', quality=QUALIDADE_WEBP, alpha_quality=100, method=6, exact=False)
        return buf.getvalue(), 'image/webp'
    im.save(buf, 'PNG', optimize=True)
    return buf.getvalue(), 'image/png'


def empacotar(json_path, formato):
    with open(json_path, encoding='utf-8') as f:
        meta = json.load(f)
    pasta = os.path.dirname(json_path)
    fator = int(round(meta['ppu'] / PPU_SAIDA))
    if fator < 1 or abs(meta['ppu'] / fator - PPU_SAIDA) > 1e-6:
        sys.exit(f'{meta["kind"]}: ppu do render ({meta["ppu"]}) precisa ser múltiplo de {PPU_SAIDA}')
    raio = CONTORNO * meta['ppu']
    pedacos = []
    for q in meta['quadros']:
        img = Image.open(os.path.join(pasta, q['arquivo'])).convert('RGBA')
        final = reduzir(contornar(img, raio), fator)
        rec, x0, y0 = recortar(final)
        cx = meta['centro'][0] / fator - x0
        cy = meta['centro'][1] / fator - y0
        pedacos.append((rec, cx, cy, q['angulo']))
    gap = 2
    W = sum(p[0].shape[1] for p in pedacos) + gap * (len(pedacos) - 1)
    H = max(p[0].shape[0] for p in pedacos)
    atlas = np.zeros((H, W, 4), dtype=np.float32)
    quadros = []
    x = 0
    for rec, cx, cy, ang in pedacos:
        h, w = rec.shape[:2]
        atlas[:h, x:x + w] = rec
        quadros.append({'x': x, 'y': 0, 'w': w, 'h': h, 'cx': round(cx, 2), 'cy': round(cy, 2), 'a': round(ang, 5)})
        x += w + gap
    dados, mime = codificar(atlas, formato)
    js_meta = {
        'stage': meta['estagio'], 'w': meta['w'], 'h': meta['h'], 'ppu': PPU_SAIDA,
        'frames': quadros, 'grip': meta['pega'], 'glow': meta['brilhos'],
    }
    destino = os.path.join(SAIDA, meta['estagio'])
    os.makedirs(destino, exist_ok=True)
    ext = 'webp' if mime == 'image/webp' else 'png'
    for velho in ('webp', 'png'):
        if velho != ext and os.path.exists(os.path.join(destino, f'{meta["kind"]}.{velho}.js')):
            os.remove(os.path.join(destino, f'{meta["kind"]}.{velho}.js'))
    arq = os.path.join(destino, f'{meta["kind"]}.{ext}.js')
    b64 = base64.b64encode(dados).decode('ascii')
    with open(arq, 'w', encoding='utf-8') as f:
        f.write('// Gerado por tools/props/empacotar.py a partir do Blender (tools/props/render.py). Não editar à mão.\n')
        f.write(f"PropSprites.add('{meta['kind']}', {json.dumps(js_meta, ensure_ascii=False, separators=(',', ':'))}, "
                f"'data:{mime};base64,{b64}');\n")
    return meta['estagio'], meta['kind'], len(dados), os.path.getsize(arq)


def regravar_indice():
    """assets/props/indice.js: arquivos de sprite que existem, por cenário (o jogo só pede o que está aqui)."""
    idx = {}
    for cen in sorted(os.listdir(SAIDA)):
        d = os.path.join(SAIDA, cen)
        if not os.path.isdir(d):
            continue
        kinds = sorted(n for n in os.listdir(d) if n.endswith(('.webp.js', '.png.js')))
        if kinds:
            idx[cen] = kinds
    with open(os.path.join(SAIDA, 'indice.js'), 'w', encoding='utf-8') as f:
        f.write('// Gerado por tools/props/empacotar.py: sprites de props que existem, por cenário. Não editar à mão.\n')
        f.write(f'PropSprites.index({json.dumps(idx, ensure_ascii=False, indent=1)});\n')
    return idx


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--bruto', default=os.path.expanduser('~/stick-audio-gen/blender/render'))
    ap.add_argument('--cenario')
    ap.add_argument('--kind')
    ap.add_argument('--formato', default='webp', choices=['webp', 'png'])
    a = ap.parse_args()
    t0 = time.time()
    total = 0
    for cen in sorted(os.listdir(a.bruto)):
        if a.cenario and cen not in a.cenario.split(','):
            continue
        d = os.path.join(a.bruto, cen)
        if not os.path.isdir(d):
            continue
        for nome in sorted(os.listdir(d)):
            if not nome.endswith('.json'):
                continue
            if a.kind and nome[:-5] not in a.kind.split(','):
                continue
            st, kind, n_img, n_js = empacotar(os.path.join(d, nome), a.formato)
            total += n_js
            print(f'{st}/{kind}: imagem {n_img / 1024:.1f} KB, script {n_js / 1024:.1f} KB')
    idx = regravar_indice()
    soma = sum(os.path.getsize(os.path.join(SAIDA, c, k)) for c, ks in idx.items() for k in ks)
    print(f'empacotados agora: {total / 1024:.1f} KB; todos os sprites: {soma / 1024:.1f} KB '
          f'({sum(len(k) for k in idx.values())} props); {time.time() - t0:.1f}s')


if __name__ == '__main__':
    main()
