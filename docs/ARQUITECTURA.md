# Arquitectura

## Qué se tomó de Mandarin Journey (React 19 + TypeScript + Vite)
`tools/import_from_mj.py` copia, en solo lectura: 44 palabras del HSK1 (de 300, con sus ids originales),
sus audios (una voz), datos de trazos, la fuente Noto Sans SC y el arte de los 4 personajes.
Se reutilizan las mismas librerías de repaso (`ts-fsrs`) y escritura (`hanzi-writer`).
El progreso es propio (`chinese_app.save.v1`): no se comparte ni se sincroniza con la app original.

## Decisión: Canvas 2D sin motor
El mapa es de 24×20 casillas, sin físicas ni efectos. Canvas 2D basta, no añade dependencias y el JavaScript
final pesa unos 29 kB comprimido. Phaser convendría si llegan interiores, animaciones por hojas, mapas de Tiled
o muchas entidades; la lógica no depende del dibujo, así que el cambio se limitaría a `world/`.
La interfaz es HTML normal (texto chino nítido y accesible); no se usa React por el tamaño de las pantallas.

## Capas
| Carpeta | Contenido | Depende del navegador |
|---|---|---|
| `src/content/` | lecciones, diálogos, lecturas, economía | no |
| `src/logic/` | reglas, guardado, repaso (puras, con la hora como parámetro) | no |
| `src/world/` | mapa, colisiones, dibujo, carga de assets | dibujo y carga |
| `src/ui/` | ventanas, lecciones, tienda | sí |
| `public/assets/manifest.json` | identificador → archivo | — |

- **Producción con la app cerrada:** cada parcela guarda `plantedAt` y `readyAt`; no hay procesos de fondo.
  La energía se recalcula igual.
- **Futuras instalaciones:** un taller puede usar el mismo patrón `{receta, inicio, fin}` de las parcelas.
- **Sustituir arte:** poner el archivo y marcarlo `final`. Las hojas de otros personajes y los retratos en 3 estados
  necesitan además un cambio pequeño en `world/render.ts`.
