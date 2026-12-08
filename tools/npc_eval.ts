// Evaluación con el modelo REAL (requiere npm run llm). Memoria nueva en cada corrida.
import { llamaServer } from '../src/ai/llama.ts'
import { ConversationManager } from '../src/ai/manager.ts'

const provider = llamaServer(`http://127.0.0.1:${process.env.LLM_PORT ?? 8099}`)
if (!(await provider.available())) { console.error('No hay modelo. Ejecuta antes: npm run llm'); process.exit(1) }
const mem = new Map<string, string>()
const manager = new ConversationManager({
  provider, mode: 'generative',
  store: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) },
  world: { place: (id) => id, hour: () => 10, coins: () => 0, inventory: () => '', crops: () => '', missions: () => '', can: () => false },
})
const QUESTIONS = ['你好！', '你喜欢咖啡吗？', '今天天气很热。', '你有朋友吗？', '你喜欢什么？', '你家在哪儿？', '你会做饭吗？', '我很喜欢中国。']
console.log(`Modelo: ${provider.id} (ruta generativa forzada)\n`)
for (const npc of ['fonda', 'escuela', 'minisuper']) {
  mem.clear()
  for (const q of QUESTIONS) {
    const a = (await manager.send(npc, q))!
    console.log(`| ${npc} | ${q} | ${a.zh} | ${a.source}${a.rejected ? ': ' + a.rejected : ''} | ${a.ms} ms |`)
  }
}
const ok = manager.metrics.filter((m) => m.source === 'llm')
const ms = ok.map((m) => m.ms).sort((a, b) => a - b)
console.log(`\nAceptadas ${ok.length}/${manager.metrics.length} · mediana ${ms[Math.floor(ms.length / 2)]} ms · máx ${ms.at(-1)} ms`)
