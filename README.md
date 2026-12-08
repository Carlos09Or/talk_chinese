# chinese_app · Mundo Intercultural (prototipo 01)

**Jugar:** https://carlos09or.github.io/talk_chinese/

En el teléfono: abre el enlace, toca «Descargar la IA» (491 MB, una sola vez) y usa «Añadir a pantalla de inicio».

RPG 2D cenital para aprender mandarín (HSK1) en un pueblo inspirado en Panamá. Proyecto independiente,
inspirado en Mandarin Journey; no modifica ese repositorio.

## Ejecutar

```bash
npm install
```
```bash
npm run dev
```

- `npm test`: reglas del juego y coherencia del mapa (Node 22.18 o posterior).
- `npm run build` y `npm run preview`: versión final; solo esta funciona sin conexión (service worker).
- `node tools/e2e.mjs`: recorrido completo en Chrome (macOS) y capturas; tarda ~1,5 min. Requiere `build`.
- `python3 tools/make_manifest.py`: regenera el manifiesto y `ASSET_REQUESTS.md`.

## Conversar con los vecinos
En otra terminal, arranca el modelo local (requiere `llama-server` y el GGUF; ver `tools/llm.sh`):

```bash
npm run llm
```

Habla con un vecino y elige «Conversar libremente». Sin modelo, solo hay respuestas programadas.
Ver [arquitectura](docs/NPC_CONVERSATIONAL_ARCHITECTURE.md) e [informe](docs/NPC_AGENT_IMPLEMENTATION_REPORT.md).

**Controles:** tocar para ir (y usar lo tocado), mantener o deslizar para guiar; en computadora, también flechas o WASD y E. El menú ☰ tiene lecciones, misiones, mochila y cultivos.

## Documentos

- [GAME_DESIGN.md](GAME_DESIGN.md)
- [ASSET_REQUESTS.md](ASSET_REQUESTS.md) · [manifiesto](public/assets/manifest.json) · [referencias](references/characters)
- [Arquitectura](docs/ARQUITECTURA.md) · [Estado, límites y siguientes etapas](docs/ESTADO.md)
- [Capturas](docs/capturas)

## Créditos
Modelo [Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) (Apache-2.0), ejecutado con
[wllama](https://github.com/ngxson/wllama) (MIT). Datos de trazos de Hanzi Writer; fuente Noto Sans SC (OFL).
