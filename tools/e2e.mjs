// Recorrido completo en Chrome sin ventana (perfil temporal) y capturas. Uso: npm run build && node tools/e2e.mjs
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const root = new URL('..', import.meta.url).pathname
const URL_ = 'http://127.0.0.1:5191/'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const server = spawn(join(root, 'node_modules/.bin/vite'), ['preview', '--host', '127.0.0.1', '--port', '5191', '--strictPort'], { cwd: root, stdio: 'ignore' })
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ca-'))}`, 'about:blank'], { stdio: 'ignore' })
const errors = []
try {
  let page
  for (let i = 0; i < 60 && !page; i++) { await wait(250); page = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null) }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id) pending.get(m.id)(m)
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description)
  }
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  const js = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result.value
  const shot = async (name) => { await wait(500); writeFileSync(join(root, 'docs/capturas', name + '.png'), Buffer.from((await send('Page.captureScreenshot')).result.data, 'base64')) }
  const click = async (text) => { const ok = await js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.disabled&&b.textContent.includes(${JSON.stringify(text)}));b?.click();return !!b})()`); assert.ok(ok, 'no hay botón: ' + text); await wait(150) }
  const save = () => js(`JSON.parse(localStorage.getItem('chinese_app.save.v1'))`)
  const key = (type, k, code, vk) => send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk })
  const walk = async (k, vk, ms) => { await key('keyDown', k, k, vk); await wait(ms); await key('keyUp', k, k, vk); await wait(150) }
  const act = async () => { await js(`document.getElementById('prompt').click()`); await wait(200) }
  const go = async () => { await send('Page.navigate', { url: URL_ }); await wait(1500) }
  /** Coloca al jugador en una casilla (reescribe la partida y recarga). */
  const teleport = async (x, y) => { await js(`(()=>{const s=JSON.parse(localStorage.getItem('chinese_app.save.v1'));s.pos={x:${x},y:${y}};window.__s=JSON.stringify(s);Storage.prototype.setItem=function(){};})()`); const s = await js('window.__s'); const r = await send('Page.addScriptToEvaluateOnNewDocument', { source: `if(!sessionStorage.t){localStorage.setItem('chinese_app.save.v1',${JSON.stringify(s)});sessionStorage.t=1}` }); await js('sessionStorage.removeItem("t")'); await go(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: r.result.identifier }); if (await js(`!document.getElementById('modal').hidden`)) await click('×') }

  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await go(); await shot('01-bienvenida'); await click('Entrar al mundo'); await shot('02-mundo')

  await walk('ArrowRight', 39, 600); await walk('ArrowLeft', 37, 10)
  const moved = (await save()).pos
  assert.ok(moved.x > 7, 'el jugador se mueve: ' + moved.x)

  // Tocar y arrastrar con eventos táctiles reales.
  await send('Emulation.setTouchEmulationEnabled', { enabled: true })
  const touch = (type, x, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const x0 = (await save()).pos.x
  await touch('touchStart', 40, 340); await wait(900); await touch('touchEnd'); await wait(300)
  assert.ok((await save()).pos.x < x0 - 1, 'mantener el dedo mueve hacia él')
  const x1 = (await save()).pos.x
  await touch('touchStart', 200, 340); await touch('touchMove', 360, 340); await wait(700); await touch('touchEnd'); await wait(300)
  assert.ok((await save()).pos.x > x1 + 1, 'deslizar mueve')
  const y1 = (await save()).pos.y
  await touch('touchStart', 195, 640); await touch('touchEnd'); await wait(2500)
  assert.ok((await save()).pos.y > y1 + 1, 'un toque camina hasta el punto')
  await shot('02b-sin-botones')

  await click('☰'); await click('Lecciones'); await shot('03-lecciones'); await click('Números y compras'); await shot('04-palabra')
  for (let i = 0; i < 6; i++) await click('Siguiente')
  const targets = ['一', '二', '三', '五', '钱', '买']
  const words = (await import(join(root, 'src/content/words.json'), { with: { type: 'json' } })).default
  for (const h of targets) await click(words.find((w) => w.hanzi === h).es)
  await shot('05-escritura'); await click('Saltar escritura'); await shot('06-recompensa'); await click('Volver al pueblo')
  assert.equal((await save()).coins, 30)

  await teleport(17.5, 17.6); await act(); await shot('07-dialogo')
  await click('我买玉米'); await click('好，谢谢'); await click('Abrir la tienda'); await shot('08-tienda'); await click('买 Semilla 5'); await click('×')
  assert.equal((await save()).seeds.maiz, 1)

  await teleport(2.5, 12.5); await act(); await click('Maíz'); await shot('09-sembrado')
  assert.equal((await save()).plots[0].crop, 'maiz')
  await click('☰'); await click('Cultivos'); await shot('10-cultivos'); await click('×')

  // Cerrar: salir de la app, esperar a que madure y volver.
  await send('Page.navigate', { url: 'about:blank' }); await wait(61_000); await go()
  await shot('11-listo-al-volver'); await act()
  const after = await save()
  assert.equal(after.goods.maiz, 2); assert.equal(after.plots[0], null)
  await click('☰'); await click('Misiones'); await shot('12-misiones'); await click('×')

  await teleport(11.5, 16.5); await act(); await shot('13-quiosco'); await click('×')

  // Sin conexión: se apaga el servidor y se recarga.
  await js(`navigator.serviceWorker.ready.then(()=>1)`)
  server.kill(); await wait(500); await go()
  assert.equal(await js(`document.getElementById('hud').textContent.includes('🪙')`), true, 'abre sin conexión')
  assert.equal((await save()).goods.maiz, 2)

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }); await go(); await shot('14-escritorio')
  await send('Emulation.setDeviceMetricsOverride', { width: 1620, height: 1344, deviceScaleFactor: 1, mobile: false }); await go(); await shot('15-mapa-completo')
  assert.deepEqual(errors, [])
  console.log('E2E OK')
  ws.close()
} finally { server.kill(); chrome.kill() }
