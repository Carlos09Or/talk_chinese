import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ConversationManager } from '../src/ai/manager.ts'
import { MAX_TURNS, recall } from '../src/ai/memory.ts'
import { PROFILES } from '../src/ai/profiles.ts'
import type { ChatMessage, LlmProvider, WorldView } from '../src/ai/types.ts'
import { validate } from '../src/ai/validator.ts'
import { NPCS } from '../src/world/map.ts'

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } }
const world: WorldView = { place: () => '饭馆', hour: () => 9, coins: () => 7, inventory: () => '', crops: () => '', missions: () => '', can: () => false }
/** Proveedor SIMULADO: solo para pruebas. */
function mock(reply = '好的。') {
  const calls: ChatMessage[][] = []
  const provider: LlmProvider = { id: 'mock', kind: 'mock', available: async () => true, generate: async (m) => { calls.push(m); return reply } }
  return { provider, calls }
}

test('cada NPC del mapa tiene perfil', () => { for (const n of NPCS) assert.ok(PROFILES[n.id], n.id) })

test('dos personajes contestan distinto con el mismo motor', async () => {
  const { provider, calls } = mock()
  const m = new ConversationManager({ provider, store: store(), world })
  const a = await m.send('fonda', '你叫什么名字？'), b = await m.send('escuela', '你叫什么名字？')
  assert.notEqual(a!.zh, b!.zh)
  await m.send('fonda', '天气很热。'); await m.send('escuela', '天气很热。')
  assert.equal(calls.length, 2)
  assert.match(calls[0][0].content, /懒懒/)
  assert.doesNotMatch(calls[1][0].content, /懒懒/)
})

test('la memoria persiste y no se mezcla', async () => {
  const db = store(), { provider, calls } = mock()
  await new ConversationManager({ provider, store: db, world }).send('fonda', '我喜欢咖啡。')
  const again = new ConversationManager({ provider, store: db, world }) // como al reabrir
  assert.match((await again.send('fonda', '我喜欢什么？'))!.zh, /咖啡/)
  assert.doesNotMatch((await again.send('escuela', '我喜欢什么？'))!.zh, /咖啡/)
  await again.send('escuela', '天气很热。')
  assert.doesNotMatch(JSON.stringify(calls.at(-1)), /咖啡/)
  for (let i = 0; i < 30; i++) await again.send('fonda', '你好')
  assert.equal(recall(db, 'fonda').turns.length, MAX_TURNS)
  assert.equal(recall(db, 'fonda').friendship, 1)
})

test('cancelar no muestra ni recuerda; errores y salidas malas dan respaldo', async () => {
  const db = store()
  const slow: LlmProvider = { id: 'mock', kind: 'mock', available: async () => true, generate: (_, o) => new Promise((_ok, no) => o.signal.addEventListener('abort', () => no(new Error('abort')))) }
  const m = new ConversationManager({ provider: slow, store: db, world })
  const pending = m.send('fonda', '天气很热。')
  m.cancel()
  assert.equal(await pending, null)
  assert.equal(recall(db, 'fonda').turns.length, 0)
  const bad = new ConversationManager({ provider: mock('Hello there').provider, store: db, world })
  assert.equal((await bad.send('fonda', '天气很热。'))!.source, 'fallback')
  assert.equal((await new ConversationManager({ provider: null, store: db, world }).send('fonda', '天气很热。'))!.rejected, 'sin modelo')
})

test('validador y acciones', async () => {
  assert.equal(validate('我叫鹰鹰。', PROFILES.fonda).ok, false)
  assert.equal(validate('藻类繁殖影响蔬菜质量。', PROFILES.fonda).ok, false)
  assert.equal(validate('超市卖种子，也买村民种的东西。', PROFILES.minisuper).ok, false)
  assert.equal(validate('好的，请坐。', PROFILES.fonda).ok, true)
  const m = (can: boolean) => new ConversationManager({ provider: null, store: store(), world: { ...world, can: () => can } })
  assert.equal((await m(false).send('minisuper', '我想买种子'))!.action, undefined)
  assert.equal((await m(true).send('minisuper', '我想买种子'))!.action, 'open_shop')
  assert.equal((await m(true).send('fonda', '我想买种子'))!.action, undefined)
})
