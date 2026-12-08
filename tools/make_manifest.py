"""Fuente única de los recursos gráficos: genera public/assets/manifest.json y ASSET_REQUESTS.md.
Para entregar un arte: copiar el archivo en public/assets/<ruta> y cambiar su estado a 'final' aquí."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
PALETTE = 'Verde selva #12624f, verde hoja #6fae54, tierra #a9714b, arena #f1e2bd, zinc #aab6bb, teja roja #c8493a, azul bandera #1f4e9b, amarillo rana #fbc02d, tinta #2c2420'
STYLE = 'Estilo del mapa ilustrado de Mandarin Journey (degradados suaves, contorno de espuma blanca). Sin texto ni letras en la imagen.'
VIEW_B = 'Cenital 3/4 (frente visible, techo visto desde arriba)'
A = []
def add(cat, id, file, desc, size, cell, view, frames, alpha, use, prio, ref='—', status='placeholder', draw=None):
    A.append(dict(category=cat, id=id, file=file, description=desc, size=size, cell=cell, view=view, frames=frames, transparent=alpha, use=use, priority=prio, reference=ref, status=status, draw=draw or size))

who = {'wawa': ('Wāwa, rana dorada SIN manchas, sombrero pintao, mochila vino', 'wawa-sombrero', 'Jugador'),
       'harpia': ('Yīngyīng, águila harpía, chacó de banda escolar', 'harpia-banda', 'Maestra o maestro (escuela)'),
       'sloth': ('Lǎnlǎn, perezoso con montuno y sombrero pintao', 'sloth-montuno', 'Fonda'),
       'tucan': ('Zuǐzuǐ, tucán con tembleques de pollera', 'tucan-pollera', 'Minisúper')}
for w, (desc, ref, use) in who.items():
    r = f'references/characters/{ref}.png, espalda-{w}.webp'
    add('Characters', f'char.{w}.sheet', f'characters/{w}-sheet.png', desc + '. Hoja RPG completa con la misma identidad.', [768, 768], [192, 192], 'Cenital 3/4, cuerpo entero, pies en el borde inferior de la celda', 'Filas: abajo (frente), izquierda, derecha, arriba (espalda). Columnas: reposo, paso izq., reposo-respiración, paso der.', True, use, 'P0' if w == 'wawa' else 'P1', r)
    A[-1].update(file=f'characters/{w}-sheet.png', status='final')
    add('Portraits', f'portrait.{w}', f'portraits/{w}.png', desc + '. Retrato de busto: neutro, feliz, pensativo.', [768, 256], [256, 256], 'Frontal', '3 columnas: neutro, feliz, pensativo', True, 'Ventana de diálogo y vista frontal provisional', 'P1', f'references/characters/{ref}.png', 'temporal')

for id, f, d, s, p in [('house', 'casa', 'Vivienda del interior: techo de zinc a dos aguas, terraza con baranda, hamaca', [192, 192], 'P0'),
                       ('school', 'escuela', 'Escuela de una planta, zinc, corredor con columnas, asta con bandera', [288, 240], 'P0'),
                       ('fonda', 'fonda', 'Fonda: techo de zinc, barra abierta, pailas, bancas', [192, 192], 'P0'),
                       ('minisuper', 'minisuper', 'Minisúper de barrio con reja, estantes y nevera', [240, 192], 'P0'),
                       ('kiosk', 'quiosco', 'Quiosco de periódicos con toldo', [96, 144], 'P0')]:
    add('Buildings', f'building.{id}', f'buildings/{f}.png', d, s, s, VIEW_B, 'Imagen única; puerta centrada abajo', True, 'Edificio del mapa', p)
for id, d, p in [('grass', 'Césped tropical, repetible sin costuras', 'P0'), ('road', 'Camino de tierra del interior, repetible', 'P0'), ('plaza', 'Adoquín de plaza, repetible', 'P1'), ('soil', 'Tierra arada de una parcela', 'P0')]:
    add('Terrain', f'terrain.{id}', f'terrain/{id}.png', d, [96, 96], [96, 96], 'Cenital puro', 'Un tile', False, 'Suelo', p)
add('Vegetation', 'veg.tree', 'vegetation/palma.png', 'Palma o árbol de mango', [96, 144], [96, 144], VIEW_B, 'Imagen única', True, 'Obstáculo', 'P1')
add('Vegetation', 'veg.guayacan', 'vegetation/guayacan.png', 'Guayacán amarillo en flor', [144, 192], [144, 192], VIEW_B, 'Imagen única', True, 'Decoración de plaza (aún no colocado)', 'P2')
add('Furniture', 'furniture.bench', 'furniture/banca.png', 'Banca de plaza', [96, 48], [96, 48], VIEW_B, 'Imagen única', True, 'Plaza (aún no colocado)', 'P2')
add('Furniture', 'furniture.hammock', 'furniture/hamaca.png', 'Hamaca de colores', [144, 96], [144, 96], VIEW_B, 'Imagen única', True, 'Casa (aún no colocado)', 'P2')
for c, d in [('maiz', 'Maíz'), ('arroz', 'Arroz'), ('platano', 'Plátano'), ('cafe', 'Café')]:
    add('Crops', f'crop.{c}', f'crops/{c}.png', f'{d}: brote, creciendo, listo para cosechar', [288, 96], [96, 96], VIEW_B, '3 columnas: brote, medio, listo', True, 'Parcela', 'P0' if c == 'maiz' else 'P1')
    add('Items', f'item.{c}', f'items/{c}.png', f'Icono de cosecha y de semilla: {d}', [192, 96], [96, 96], 'Frontal', '2 columnas: producto, sobre de semilla', True, 'Mochila y tienda (hoy solo texto)', 'P2')
for id, d in [('coin', 'Moneda'), ('energy', 'Energía (gota o sol)'), ('xp', 'Experiencia lingüística (pincel)'), ('material', 'Material (tablón)')]:
    add('UI', f'ui.{id}', f'ui/{id}.png', d, [64, 64], [64, 64], 'Frontal', 'Imagen única', True, 'HUD (hoy solo texto)', 'P2')
add('UI', 'ui.dialog', 'ui/dialogo.png', 'Marco de diálogo en madera, 9-slice con borde de 48 px', [192, 192], [48, 48], 'Frontal', '9-slice', True, 'Diálogos (hoy CSS)', 'P2')

for a in A:
    if a['id'] in ('building.house', 'building.school', 'building.fonda', 'building.minisuper', 'building.kiosk', 'terrain.grass', 'terrain.road', 'terrain.plaza', 'veg.tree', 'crop.maiz', 'crop.arroz', 'crop.platano', 'crop.cafe', 'terrain.soil'): a['status'] = 'final'

(P / 'public/assets/manifest.json').write_text(json.dumps({a['id']: {'file': a['file'], 'status': a['status'], 'size': a['size'], 'frames': 3 if a['category'] == 'Crops' else 1} for a in A}, ensure_ascii=False, indent=1))

out = ['# Pedidos de recursos gráficos (dirección artística: ChatGPT)', '', 'Generado por `tools/make_manifest.py`; no editar a mano.', '',
 f'**Estilo:** {STYLE}', '', f'**Paleta:** {PALETTE}.', '',
 '**Referencias:** adjuntar siempre `references/characters/` (identidad canónica; no rediseñar). La rana no lleva manchas, aunque el SVG antiguo y algunas poses viejas las tengan.', '',
 '**Entrega:** PNG RGBA a las dimensiones exactas, dentro de `public/assets/`. Para activarlo, poner su estado en `final`.', '',
 '**Prioridad:** P0 primero, luego P1 y P2. Las filas `temporal` son recortes de arte existente y no se piden.', '',
 '**Hojas de personaje:** filas frente, izquierda, derecha, espalda; el juego las lee tal cual.']
for cat in ['Characters', 'Buildings', 'Terrain', 'Vegetation', 'Furniture', 'Crops', 'Items', 'Portraits', 'UI']:
    out += ['', f'## {cat}']
    for a in A:
        if a['category'] != cat or a['priority'] == '—': continue
        out += ['', f"### `{a['id']}` · {a['priority']}" + (' · ENTREGADO' if a['status'] == 'final' else ''), f"- Archivo: `{a['file'].replace('.svg', '.png')}`", f"- Descripción: {a['description']}", f"- Referencia: {a['reference']}",
                f"- Dimensiones: {a['size'][0]}×{a['size'][1]} px · celda {a['cell'][0]}×{a['cell'][1]} px", f"- Perspectiva: {a['view']}", f"- Frames: {a['frames']}",
                f"- Fondo: {'transparente' if a['transparent'] else 'opaco'}", f'- Paleta: la general', f"- Uso: {a['use']}"]
(P / 'ASSET_REQUESTS.md').write_text('\n'.join(out) + '\n')
