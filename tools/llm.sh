#!/bin/bash
# Arranca el único modelo compartido. Uso: npm run llm            (Qwen2.5 0.5B)
#                                          npm run llm -- pocket   (MNN-Pocket 0.3B)
#                                          MODEL=/ruta.gguf npm run llm
V="${MODELS_DIR:-$HOME/Desktop/mandarin_voice}"
if [ -z "$MODEL" ]; then
  case "${1:-qwen}" in
    qwen) MODEL="$V/models/e08/qwen2.5-0.5b-instruct-q4_k_m.gguf" ;;
    pocket) MODEL=$(find -L "$V/models/e10a_hf_cache/models--taobao-mnn--MNN-Pocket-0.3B-GGUF" -name '*.gguf' | head -1) ;;
    *) echo "modelo desconocido: $1"; exit 1 ;;
  esac
fi
[ -f "$MODEL" ] || { echo "No encuentro el modelo: $MODEL"; exit 1; }
exec llama-server -m "$MODEL" --host 127.0.0.1 --port "${LLM_PORT:-8099}" -c 1024 --parallel 1
