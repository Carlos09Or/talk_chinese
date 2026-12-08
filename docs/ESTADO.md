# Estado

## Implementado
- Mapa con casa, parcelas, fonda, minisúper, escuela, plaza y quiosco; colisiones y cámara.
- Teclado, tocar para ir y deslizar; menú ☰. Conversaciones en nubes.
- 4 lecciones (palabra, audio, significado, trazo) y repaso FSRS.
- 4 conversaciones y 2 lecturas.
- Comprar, plantar, crecer, cosechar, almacenar y vender.
- Monedas, energía, XP, materiales, inventario, 3 misiones diarias.
- Guardado local y funcionamiento sin conexión en la versión construida.

## Comprobado
`npm test` y `tools/e2e.mjs` (Chrome sin ventana, tamaño de teléfono y escritorio): moverse, lección,
recompensa, diálogo, compra, siembra, salir, volver, cosechar, reabrir sin servidor.
El e2e coloca al jugador junto a cada lugar en vez de caminar hasta él. No cubre el trazado con el dedo,
el audio ni la cruceta táctil. **No se ha probado en un teléfono real.**

## Limitaciones
- Arte final: los 4 personajes, los 5 edificios, suelos, parcela, palma y los 4 cultivos. Faltan los retratos con expresiones y la decoración.
- Sin interiores ni transiciones animadas: entrar abre una ventana.
- Los diálogos no tienen audio grabado; usan la voz china del dispositivo, si existe.
- Guardado solo en este navegador; sin copia ni sincronización. El reloj del dispositivo se puede adelantar.
- Solo en español. Fuente china completa, sin recortar.

## Siguientes etapas
1. Probar en el teléfono y observar a 2 o 3 principiantes jugando 15 minutos.
2. Integrar el arte P0.
3. Revisar el mandarín y la cultura.
4. Interiores de fonda y minisúper, y recetas con las cosechas.
5. Actividad de plaza ligada al calendario panameño.
6. Decidir si se queda en Canvas o pasa a Phaser, y si comparte progreso con Mandarin Journey.
