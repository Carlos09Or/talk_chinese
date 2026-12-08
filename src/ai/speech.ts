// Voz (solo navegador). TTS: voces chinas instaladas en el dispositivo. ASR: sin motor local todavía.
import type { SpeechToTextProvider, TextToSpeechProvider } from './types.ts'

const localVoice = () => ('speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => v.localService && /^zh[-_]CN/i.test(v.lang)) : undefined)

export const deviceTts: TextToSpeechProvider = {
  id: 'voz-del-dispositivo',
  available: () => !!localVoice(),
  speak(text, voice) {
    const local = localVoice()
    if (!local) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    Object.assign(u, { voice: local, lang: local.lang, rate: voice.rate, pitch: voice.pitch })
    speechSynthesis.speak(u)
  },
  stop: () => { if ('speechSynthesis' in window) speechSynthesis.cancel() },
}

// La Web Speech API de varios navegadores envía el audio a un servidor: no se usa, para respetar el modo offline.
export const noStt: SpeechToTextProvider = {
  id: 'sin-asr',
  available: () => false,
  unavailableReason: 'Reconocimiento de voz aún no integrado (falta un motor local como SenseVoice).',
  listen: () => Promise.reject(new Error('ASR no disponible')),
}
