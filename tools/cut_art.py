"""Recorta las entregas de design/originales a las medidas del juego."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
P = Path(__file__).resolve().parent.parent
O, A = P / 'design/originales', P / 'public/assets'

def cutout(im):
    """Usa la transparencia que trae la entrega y descarta motas separadas de la pieza principal."""
    out = im.convert('RGBA')
    alpha = np.array(out.getchannel('A'))
    assert alpha.min() == 0, 'la entrega no trae fondo transparente'
    lab, n = ndimage.label(alpha > 40)
    keep = lab == 1 + int(np.argmax(ndimage.sum(alpha > 40, lab, range(1, n + 1))))
    alpha[~ndimage.binary_dilation(keep, iterations=2)] = 0
    out.putalpha(Image.fromarray(alpha))
    return out

# Personajes: hoja 4x4 -> celdas de 192 px, misma escala, pies en la misma línea y cabeza centrada.
(A / 'portraits').mkdir(exist_ok=True)
for who in ('wawa', 'harpia', 'tucan', 'sloth'):
    src = Image.open(O / f'{who}-hoja-4x4.webp'); cw, ch = src.width / 4, src.height / 4
    cells = []
    for r in range(4):
        for c in range(4):
            im = cutout(src.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))))
            cells.append(im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
    k = 186 / max(i.height for i in cells)
    sheet = Image.new('RGBA', (768, 768))
    for n, im in enumerate(cells):
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        hat = im.crop((0, 0, im.width, im.height // 4)).getbbox()
        sheet.paste(im, (n % 4 * 192 + 96 - (hat[0] + hat[2]) // 2, n // 4 * 192 + 190 - im.height), im)
    sheet.save(A / f'characters/{who}-sheet.png', optimize=True)
    sheet.crop((0, 0, 192, 192)).save(A / f'portraits/{who}.png', optimize=True)

soil = cutout(Image.open(O / 'tierra.webp'))
soil.crop(soil.getbbox()).resize((192, 192), Image.LANCZOS).save(A / 'terrain/soil.png', optimize=True)

# Casa: la pieza más grande de la prueba de estilo.
house = cutout(Image.open(O / 'prueba-de-estilo.webp'))
house = house.crop(house.getbbox())
house.resize((576, round(576 * house.height / house.width)), Image.LANCZOS).save(A / 'buildings/casa.png', optimize=True)

def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())

for folder in ('vegetation', 'crops'):
    (A / folder).mkdir(exist_ok=True)
palm = trim(cutout(Image.open(O / 'palma.webp')))
palm.resize((round(432 * palm.width / palm.height), 432), Image.LANCZOS).save(A / 'vegetation/palma.png', optimize=True)

# Cultivos: 3 etapas con la misma escala y línea de base, en celdas 2:3. Se corta por los dos huecos vacíos más anchos.
for crop in ('maiz', 'arroz', 'platano', 'cafe'):
    src = Image.open(O / f'{crop}.webp').convert('RGBA')
    used = np.flatnonzero((np.array(src.getchannel('A')) > 40).sum(axis=0) > 3)
    gaps = sorted(np.argsort(np.diff(used))[-2:])
    edges = [0] + [int(used[g] + used[g + 1]) // 2 for g in gaps] + [src.width]
    stages = [trim(cutout(src.crop((edges[i], 0, edges[i + 1], src.height)))) for i in range(3)]
    k = min(188 / max(s.width for s in stages), 284 / max(s.height for s in stages))
    out = Image.new('RGBA', (576, 288))
    for i, s in enumerate(stages):
        s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
        out.paste(s, (i * 192 + (192 - s.width) // 2, 286 - s.height), s)
    out.save(A / f'crops/{crop}.png', optimize=True)

for src_name, name in (('camino', 'road'), ('plaza', 'plaza')):
    Image.open(O / f'{src_name}.webp').convert('RGB').resize((576, 576), Image.LANCZOS).save(A / f'terrain/{name}.png', optimize=True)

# Edificios entregados como imagen suelta.
for name in ('escuela', 'fonda', 'minisuper', 'quiosco'):
    b = cutout(Image.open(O / f'{name}.webp'))
    b = b.crop(b.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    b.resize((864, round(864 * b.height / b.width)), Image.LANCZOS).save(A / f'buildings/{name}.png', optimize=True)

# Césped: textura de 576 px que cubre 6x6 casillas.
Image.open(O / 'cesped.webp').convert('RGB').resize((576, 576), Image.LANCZOS).save(A / 'terrain/grass.png', optimize=True)

