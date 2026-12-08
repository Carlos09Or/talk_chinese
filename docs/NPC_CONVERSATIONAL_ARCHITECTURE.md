# Arquitectura conversacional de los NPC

```mermaid
flowchart TD
  J[Jugador: texto] --> M[ConversationManager]
  V[Voz: ASR, pendiente] -.-> M
  M --> R{Router determinista}
  R -- intención clara --> D[Respuesta programada / lectura del juego]
  R -- abierta --> C[Contexto: perfil + memoria + hora y lugar]
  C --> L[LlmProvider único]
  L --> Q{Validador}
  Q -- válida --> O[Respuesta]
  Q -- inválida, error, 20 s --> F[Respaldo del personaje]
  D --> O
  F --> O
  O --> UI[Texto; pinyin y glosa opcionales]
  O --> T[TTS del dispositivo]
  O --> Mem[Memoria del NPC]
  O -- acción de lista blanca --> G[El juego valida; el jugador pulsa]
```

## Piezas (`src/ai/`, sin dependencia del motor gráfico)
| Archivo | Función |
|---|---|
| `types.ts` | contratos `LlmProvider`, `WorldView`, STT y TTS |
| `manager.ts` | turno completo, cancelación, tiempo límite, métricas (`metrics`) |
| `router.ts` | ruta rápida; modos `hybrid`, `rules`, `generative` |
| `profiles.ts` | perfiles |
| `prompt.ts` | contexto en chino: ficha, hora, lugar, 4 hechos, 4 mensajes |
| `validator.ts` | longitud, idioma, suplantación, precios, recitado de ficha, ≥75 % de caracteres HSK1 |
| `memory.ts` | una clave por NPC; 20 mensajes y 12 hechos; amistad +1 por día |
| `language.ts` | cobertura HSK1, glosa y vocabulario practicado |
| `llama.ts`, `wllama.ts`, `speech.ts` | adaptadores: servidor local, modelo dentro del navegador (web publicada), voz |

La interfaz son nubes dentro del mundo (`src/ui/bubbles.ts`, `src/ui/chat.ts`), también para los diálogos guiados. Se ve el último intercambio; el historial queda en la memoria del NPC.

## Perfiles
| id | Personaje | Papel en el juego | Rasgos | Acciones |
|---|---|---|---|---|
| `escuela` | Yīngyīng 鹰鹰 | docencia | seriedad y calidez | — |
| `fonda` | Lǎnlǎn 懒懒 | fonda | calma y paciencia | — |
| `minisuper` | Zuǐzuǐ 嘴嘴 | minisúper | vivacidad | `open_shop` |

Las historias personales (`backstory`) están vacías: faltan por escribir.

## Añadir un personaje
1. Colocarlo en `NPCS` (`src/world/map.ts`) con su hoja de sprites.
2. Registrar el perfil con el mismo `id` en `profiles.ts`.
3. Si no tiene edificio, ajustar `NAMES` y `visit` en `main.ts` (hoy suponen un edificio por NPC).

## Sustituir modelos
- Otro GGUF: `MODEL=/ruta/modelo.gguf npm run llm`.
- Otro runtime (MNN, JNI): implementar `LlmProvider` (`available`, `generate` con `AbortSignal`) y pasarlo en `ui/chat.ts`.
  El adaptador no debe reutilizar caché KV entre NPC.
- Voz: implementar `SpeechToTextProvider` o `TextToSpeechProvider`. El botón de micrófono aún necesita conectarse a `listen`.

## Seguridad del estado
El modelo solo produce texto. Memoria y acciones salen de patrones fijos; `WorldView` es de solo lectura.
El modelo **no** pide herramientas todavía.

## Ruta a Android
Empaquetar la web (por ejemplo, con Capacitor) y exponer llama.cpp o MNN como `LlmProvider` nativo.
No está hecho ni probado.
