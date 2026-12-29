# Genera favicon e iconos PWA desde src/constants/wordmark.js. Requiere node y Pillow.
# Si cambia el dibujo, subir VERSION y actualizar manifest.json e index.html.
import json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw

VERSION = 'k3'
RAIZ = Path(__file__).resolve().parent.parent
TINTA, BLANCO = '#231c1a', '#ffffff'

def trazar(palabra):
    js = f"import('./src/constants/wordmark.js').then(m=>console.log(JSON.stringify(m.trazarPalabra('{palabra}'))))"
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=RAIZ))

def dibujar(nombre, lado, palabra, proporcion, grosor, redondo=False):
    s = lado * 4
    w = trazar(palabra)
    esc = s * proporcion / max(w['ancho'], w['alto'])
    ox, oy = (s - w['ancho'] * esc) / 2, (s - w['alto'] * esc) / 2
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0) if redondo else BLANCO)
    d = ImageDraw.Draw(img)
    if redondo:
        d.ellipse([0, 0, s - 1, s - 1], fill=BLANCO)
    g = max(1, round(grosor * esc))
    for t in w['trazos']:
        pts = [(ox + x * esc, oy + y * esc) for x, y in t]
        d.line(pts, fill=TINTA, width=g, joint='curve')
        for x, y in (pts[0], pts[-1]):
            d.ellipse([x - g / 2, y - g / 2, x + g / 2, y + g / 2], fill=TINTA)
    img.resize((lado, lado), Image.LANCZOS).save(RAIZ / 'public' / nombre)

# Monograma K: el nombre completo no se lee a tamaño de icono.
dibujar(f'icono-{VERSION}-192.png', 192, 'K', .6, 11)
dibujar(f'icono-{VERSION}-512.png', 512, 'K', .6, 8)
dibujar(f'icono-{VERSION}-maskable.png', 512, 'K', .5, 9)
dibujar(f'icono-{VERSION}-apple.png', 180, 'K', .6, 11)
dibujar(f'favicon-{VERSION}.png', 64, 'K', .66, 12, redondo=True)
