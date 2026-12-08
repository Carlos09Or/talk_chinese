# Informe de implementación

## Estado por fase
| Fase | Estado |
|---|---|
| A, conversación escrita | hecha, con 3 NPC |
| B, personalidad y memoria | parcial: memoria persistente y separada; perfiles sin historia; la relación no cambia el trato |
| C, mecánicas | parcial: monedas, inventario, cultivos, misiones y abrir tienda por la ruta programada |
| D, voz | parcial: salida con voz china local si existe (no escuchada en pruebas); **sin reconocimiento** |
| E, optimización | solo mediciones iniciales en Mac |

## Mediciones (Mac, 7 dic 2026; no representan un teléfono)
- Modelo por defecto: Qwen2.5-0.5B-Instruct Q4_K_M con llama-server.
- `npm run eval:npc` (ruta generativa forzada, 24 preguntas): 17 aceptadas, 7 de respaldo; mediana 253 ms, máximo 757 ms.
  En una corrida anterior, sin el filtro de recitado: 19/24.
- Memoria residente de llama-server tras usarlo: 388 MB.
- FPS en Chrome sin ventana: 31 en reposo y 31 generando (el límite es del entorno de prueba; el modelo corre en otro proceso).
- Peticiones fuera de la propia app durante el chat: 0.
- Sondeo previo de 5 preguntas: MNN-Pocket 0.3B fue más rápido, pero perdió la identidad (dijo llamarse 小饭).
  Es una muestra mínima, no un benchmark.

## Pruebas de aceptación
| # | Prueba | Resultado |
|---|---|---|
| 1-3 | acercarse, escribir, identidad | pasa; la identidad es irregular |
| 4-6 | respuestas distintas, motor único, memoria aislada | pasa (`tests/npc.test.ts`) |
| 7 | recuerda al reiniciar | pasa (`tools/e2e_chat.mjs`) |
| 8 | nivel lingüístico | aproximado: filtro por caracteres, no por gramática |
| 9 | acciones validadas | pasa |
| 10-11 | no congela, se puede salir | pasa en Mac |
| 12 | mecánicas anteriores | pasa (`tools/e2e.mjs`) |
| 13 | sin peticiones externas | pasa |
| 14 | distinguir origen | cada respuesta indica «modelo local», «programada» o «respaldo»; el simulado solo existe en pruebas |

## Limitaciones
- Calidad modesta: respuestas fuera de tema o impropias («没有朋友», no tengo amigos). El validador no detecta eso.
- El chino generado y el programado no lo ha revisado una persona nativa.
- No hay traducción de las respuestas generadas, solo glosa palabra por palabra.
- El pinyin automático puede errar en caracteres con varias lecturas.
- El jugador necesita escribir en chino (teclado pinyin).
- El modelo corre en el Mac. Un teléfono conectado por wifi usaría el modelo del Mac, no uno propio.
- `pinyin-pro` sube el JavaScript de 29 a 181 kB comprimido.
- No hay corrección gramatical ni envío del vocabulario practicado al repaso (solo se muestra).
- Sin carga y descarga del modelo desde la app: se arranca a mano.

## Archivos
**Nuevos:** `src/ai/*`, `src/ui/chat.ts`, `tests/npc.test.ts`, `tools/llm.sh`, `tools/npc_eval.ts`, `tools/e2e_chat.mjs`, estos dos documentos.
**Modificados:** `src/main.ts`, `src/style.css`, `vite.config.ts`, `package.json`, `package-lock.json`.
