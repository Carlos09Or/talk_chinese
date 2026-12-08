# Pedidos de recursos gráficos (dirección artística: ChatGPT)

Generado por `tools/make_manifest.py`; no editar a mano.

**Estilo:** Estilo del mapa ilustrado de Mandarin Journey (degradados suaves, contorno de espuma blanca). Sin texto ni letras en la imagen.

**Paleta:** Verde selva #12624f, verde hoja #6fae54, tierra #a9714b, arena #f1e2bd, zinc #aab6bb, teja roja #c8493a, azul bandera #1f4e9b, amarillo rana #fbc02d, tinta #2c2420.

**Referencias:** adjuntar siempre `references/characters/` (identidad canónica; no rediseñar). La rana no lleva manchas, aunque el SVG antiguo y algunas poses viejas las tengan.

**Entrega:** PNG RGBA a las dimensiones exactas, dentro de `public/assets/`. Para activarlo, poner su estado en `final`.

**Prioridad:** P0 primero, luego P1 y P2. Las filas `temporal` son recortes de arte existente y no se piden.

**Hojas de personaje:** filas frente, izquierda, derecha, espalda; el juego las lee tal cual.

## Characters

### `char.wawa.sheet` · P0 · ENTREGADO
- Archivo: `characters/wawa-sheet.png`
- Descripción: Wāwa, rana dorada SIN manchas, sombrero pintao, mochila vino. Hoja RPG completa con la misma identidad.
- Referencia: references/characters/wawa-sombrero.png, espalda-wawa.webp
- Dimensiones: 768×768 px · celda 192×192 px
- Perspectiva: Cenital 3/4, cuerpo entero, pies en el borde inferior de la celda
- Frames: Filas: abajo (frente), izquierda, derecha, arriba (espalda). Columnas: reposo, paso izq., reposo-respiración, paso der.
- Fondo: transparente
- Paleta: la general
- Uso: Jugador

### `char.harpia.sheet` · P1 · ENTREGADO
- Archivo: `characters/harpia-sheet.png`
- Descripción: Yīngyīng, águila harpía, chacó de banda escolar. Hoja RPG completa con la misma identidad.
- Referencia: references/characters/harpia-banda.png, espalda-harpia.webp
- Dimensiones: 768×768 px · celda 192×192 px
- Perspectiva: Cenital 3/4, cuerpo entero, pies en el borde inferior de la celda
- Frames: Filas: abajo (frente), izquierda, derecha, arriba (espalda). Columnas: reposo, paso izq., reposo-respiración, paso der.
- Fondo: transparente
- Paleta: la general
- Uso: Maestra o maestro (escuela)

### `char.sloth.sheet` · P1 · ENTREGADO
- Archivo: `characters/sloth-sheet.png`
- Descripción: Lǎnlǎn, perezoso con montuno y sombrero pintao. Hoja RPG completa con la misma identidad.
- Referencia: references/characters/sloth-montuno.png, espalda-sloth.webp
- Dimensiones: 768×768 px · celda 192×192 px
- Perspectiva: Cenital 3/4, cuerpo entero, pies en el borde inferior de la celda
- Frames: Filas: abajo (frente), izquierda, derecha, arriba (espalda). Columnas: reposo, paso izq., reposo-respiración, paso der.
- Fondo: transparente
- Paleta: la general
- Uso: Fonda

### `char.tucan.sheet` · P1 · ENTREGADO
- Archivo: `characters/tucan-sheet.png`
- Descripción: Zuǐzuǐ, tucán con tembleques de pollera. Hoja RPG completa con la misma identidad.
- Referencia: references/characters/tucan-pollera.png, espalda-tucan.webp
- Dimensiones: 768×768 px · celda 192×192 px
- Perspectiva: Cenital 3/4, cuerpo entero, pies en el borde inferior de la celda
- Frames: Filas: abajo (frente), izquierda, derecha, arriba (espalda). Columnas: reposo, paso izq., reposo-respiración, paso der.
- Fondo: transparente
- Paleta: la general
- Uso: Minisúper

## Buildings

### `building.house` · P0 · ENTREGADO
- Archivo: `buildings/casa.png`
- Descripción: Vivienda del interior: techo de zinc a dos aguas, terraza con baranda, hamaca
- Referencia: —
- Dimensiones: 192×192 px · celda 192×192 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única; puerta centrada abajo
- Fondo: transparente
- Paleta: la general
- Uso: Edificio del mapa

### `building.school` · P0 · ENTREGADO
- Archivo: `buildings/escuela.png`
- Descripción: Escuela de una planta, zinc, corredor con columnas, asta con bandera
- Referencia: —
- Dimensiones: 288×240 px · celda 288×240 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única; puerta centrada abajo
- Fondo: transparente
- Paleta: la general
- Uso: Edificio del mapa

### `building.fonda` · P0 · ENTREGADO
- Archivo: `buildings/fonda.png`
- Descripción: Fonda: techo de zinc, barra abierta, pailas, bancas
- Referencia: —
- Dimensiones: 192×192 px · celda 192×192 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única; puerta centrada abajo
- Fondo: transparente
- Paleta: la general
- Uso: Edificio del mapa

### `building.minisuper` · P0 · ENTREGADO
- Archivo: `buildings/minisuper.png`
- Descripción: Minisúper de barrio con reja, estantes y nevera
- Referencia: —
- Dimensiones: 240×192 px · celda 240×192 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única; puerta centrada abajo
- Fondo: transparente
- Paleta: la general
- Uso: Edificio del mapa

### `building.kiosk` · P0 · ENTREGADO
- Archivo: `buildings/quiosco.png`
- Descripción: Quiosco de periódicos con toldo
- Referencia: —
- Dimensiones: 96×144 px · celda 96×144 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única; puerta centrada abajo
- Fondo: transparente
- Paleta: la general
- Uso: Edificio del mapa

## Terrain

### `terrain.grass` · P0 · ENTREGADO
- Archivo: `terrain/grass.png`
- Descripción: Césped tropical, repetible sin costuras
- Referencia: —
- Dimensiones: 96×96 px · celda 96×96 px
- Perspectiva: Cenital puro
- Frames: Un tile
- Fondo: opaco
- Paleta: la general
- Uso: Suelo

### `terrain.road` · P0 · ENTREGADO
- Archivo: `terrain/road.png`
- Descripción: Camino de tierra del interior, repetible
- Referencia: —
- Dimensiones: 96×96 px · celda 96×96 px
- Perspectiva: Cenital puro
- Frames: Un tile
- Fondo: opaco
- Paleta: la general
- Uso: Suelo

### `terrain.plaza` · P1 · ENTREGADO
- Archivo: `terrain/plaza.png`
- Descripción: Adoquín de plaza, repetible
- Referencia: —
- Dimensiones: 96×96 px · celda 96×96 px
- Perspectiva: Cenital puro
- Frames: Un tile
- Fondo: opaco
- Paleta: la general
- Uso: Suelo

### `terrain.soil` · P0 · ENTREGADO
- Archivo: `terrain/soil.png`
- Descripción: Tierra arada de una parcela
- Referencia: —
- Dimensiones: 96×96 px · celda 96×96 px
- Perspectiva: Cenital puro
- Frames: Un tile
- Fondo: opaco
- Paleta: la general
- Uso: Suelo

## Vegetation

### `veg.tree` · P1 · ENTREGADO
- Archivo: `vegetation/palma.png`
- Descripción: Palma o árbol de mango
- Referencia: —
- Dimensiones: 96×144 px · celda 96×144 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: Obstáculo

### `veg.guayacan` · P2
- Archivo: `vegetation/guayacan.png`
- Descripción: Guayacán amarillo en flor
- Referencia: —
- Dimensiones: 144×192 px · celda 144×192 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: Decoración de plaza (aún no colocado)

## Furniture

### `furniture.bench` · P2
- Archivo: `furniture/banca.png`
- Descripción: Banca de plaza
- Referencia: —
- Dimensiones: 96×48 px · celda 96×48 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: Plaza (aún no colocado)

### `furniture.hammock` · P2
- Archivo: `furniture/hamaca.png`
- Descripción: Hamaca de colores
- Referencia: —
- Dimensiones: 144×96 px · celda 144×96 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: Casa (aún no colocado)

## Crops

### `crop.maiz` · P0 · ENTREGADO
- Archivo: `crops/maiz.png`
- Descripción: Maíz: brote, creciendo, listo para cosechar
- Referencia: —
- Dimensiones: 288×96 px · celda 96×96 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: 3 columnas: brote, medio, listo
- Fondo: transparente
- Paleta: la general
- Uso: Parcela

### `crop.arroz` · P1 · ENTREGADO
- Archivo: `crops/arroz.png`
- Descripción: Arroz: brote, creciendo, listo para cosechar
- Referencia: —
- Dimensiones: 288×96 px · celda 96×96 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: 3 columnas: brote, medio, listo
- Fondo: transparente
- Paleta: la general
- Uso: Parcela

### `crop.platano` · P1 · ENTREGADO
- Archivo: `crops/platano.png`
- Descripción: Plátano: brote, creciendo, listo para cosechar
- Referencia: —
- Dimensiones: 288×96 px · celda 96×96 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: 3 columnas: brote, medio, listo
- Fondo: transparente
- Paleta: la general
- Uso: Parcela

### `crop.cafe` · P1 · ENTREGADO
- Archivo: `crops/cafe.png`
- Descripción: Café: brote, creciendo, listo para cosechar
- Referencia: —
- Dimensiones: 288×96 px · celda 96×96 px
- Perspectiva: Cenital 3/4 (frente visible, techo visto desde arriba)
- Frames: 3 columnas: brote, medio, listo
- Fondo: transparente
- Paleta: la general
- Uso: Parcela

## Items

### `item.maiz` · P2
- Archivo: `items/maiz.png`
- Descripción: Icono de cosecha y de semilla: Maíz
- Referencia: —
- Dimensiones: 192×96 px · celda 96×96 px
- Perspectiva: Frontal
- Frames: 2 columnas: producto, sobre de semilla
- Fondo: transparente
- Paleta: la general
- Uso: Mochila y tienda (hoy solo texto)

### `item.arroz` · P2
- Archivo: `items/arroz.png`
- Descripción: Icono de cosecha y de semilla: Arroz
- Referencia: —
- Dimensiones: 192×96 px · celda 96×96 px
- Perspectiva: Frontal
- Frames: 2 columnas: producto, sobre de semilla
- Fondo: transparente
- Paleta: la general
- Uso: Mochila y tienda (hoy solo texto)

### `item.platano` · P2
- Archivo: `items/platano.png`
- Descripción: Icono de cosecha y de semilla: Plátano
- Referencia: —
- Dimensiones: 192×96 px · celda 96×96 px
- Perspectiva: Frontal
- Frames: 2 columnas: producto, sobre de semilla
- Fondo: transparente
- Paleta: la general
- Uso: Mochila y tienda (hoy solo texto)

### `item.cafe` · P2
- Archivo: `items/cafe.png`
- Descripción: Icono de cosecha y de semilla: Café
- Referencia: —
- Dimensiones: 192×96 px · celda 96×96 px
- Perspectiva: Frontal
- Frames: 2 columnas: producto, sobre de semilla
- Fondo: transparente
- Paleta: la general
- Uso: Mochila y tienda (hoy solo texto)

## Portraits

### `portrait.wawa` · P1
- Archivo: `portraits/wawa.png`
- Descripción: Wāwa, rana dorada SIN manchas, sombrero pintao, mochila vino. Retrato de busto: neutro, feliz, pensativo.
- Referencia: references/characters/wawa-sombrero.png
- Dimensiones: 768×256 px · celda 256×256 px
- Perspectiva: Frontal
- Frames: 3 columnas: neutro, feliz, pensativo
- Fondo: transparente
- Paleta: la general
- Uso: Ventana de diálogo y vista frontal provisional

### `portrait.harpia` · P1
- Archivo: `portraits/harpia.png`
- Descripción: Yīngyīng, águila harpía, chacó de banda escolar. Retrato de busto: neutro, feliz, pensativo.
- Referencia: references/characters/harpia-banda.png
- Dimensiones: 768×256 px · celda 256×256 px
- Perspectiva: Frontal
- Frames: 3 columnas: neutro, feliz, pensativo
- Fondo: transparente
- Paleta: la general
- Uso: Ventana de diálogo y vista frontal provisional

### `portrait.sloth` · P1
- Archivo: `portraits/sloth.png`
- Descripción: Lǎnlǎn, perezoso con montuno y sombrero pintao. Retrato de busto: neutro, feliz, pensativo.
- Referencia: references/characters/sloth-montuno.png
- Dimensiones: 768×256 px · celda 256×256 px
- Perspectiva: Frontal
- Frames: 3 columnas: neutro, feliz, pensativo
- Fondo: transparente
- Paleta: la general
- Uso: Ventana de diálogo y vista frontal provisional

### `portrait.tucan` · P1
- Archivo: `portraits/tucan.png`
- Descripción: Zuǐzuǐ, tucán con tembleques de pollera. Retrato de busto: neutro, feliz, pensativo.
- Referencia: references/characters/tucan-pollera.png
- Dimensiones: 768×256 px · celda 256×256 px
- Perspectiva: Frontal
- Frames: 3 columnas: neutro, feliz, pensativo
- Fondo: transparente
- Paleta: la general
- Uso: Ventana de diálogo y vista frontal provisional

## UI

### `ui.coin` · P2
- Archivo: `ui/coin.png`
- Descripción: Moneda
- Referencia: —
- Dimensiones: 64×64 px · celda 64×64 px
- Perspectiva: Frontal
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: HUD (hoy solo texto)

### `ui.energy` · P2
- Archivo: `ui/energy.png`
- Descripción: Energía (gota o sol)
- Referencia: —
- Dimensiones: 64×64 px · celda 64×64 px
- Perspectiva: Frontal
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: HUD (hoy solo texto)

### `ui.xp` · P2
- Archivo: `ui/xp.png`
- Descripción: Experiencia lingüística (pincel)
- Referencia: —
- Dimensiones: 64×64 px · celda 64×64 px
- Perspectiva: Frontal
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: HUD (hoy solo texto)

### `ui.material` · P2
- Archivo: `ui/material.png`
- Descripción: Material (tablón)
- Referencia: —
- Dimensiones: 64×64 px · celda 64×64 px
- Perspectiva: Frontal
- Frames: Imagen única
- Fondo: transparente
- Paleta: la general
- Uso: HUD (hoy solo texto)

### `ui.dialog` · P2
- Archivo: `ui/dialogo.png`
- Descripción: Marco de diálogo en madera, 9-slice con borde de 48 px
- Referencia: —
- Dimensiones: 192×192 px · celda 48×48 px
- Perspectiva: Frontal
- Frames: 9-slice
- Fondo: transparente
- Paleta: la general
- Uso: Diálogos (hoy CSS)
