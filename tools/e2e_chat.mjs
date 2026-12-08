// Chat con NPC en Chrome sin ventana contra el modelo REAL. Uso: npm run llm (otra terminal); npm run build && node tools/e2e_chat.mjs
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

  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  const external = []
  const prev = ws.onmessage
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Network.requestWillBeSent' && !/^(http:\/\/127\.0\.0\.1:5191|data:)/.test(m.params.request.url)) external.push(m.params.request.url); prev(e) }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await go(); await click('Entrar al mundo'); await js(`dispatchEvent(new Event('pagehide'))`)
  const say = async (text) => {
    await js(`(()=>{const i=document.querySelector('.composer input');i.value=${JSON.stringify(text)};i.form.requestSubmit()})()`)
    for (let k = 0; k < 120; k++) { await wait(100); if (await js(`!!document.querySelector('.bubble:not(.me) .source')`)) break }
    return js(`(()=>{const m=document.querySelector('.bubble:not(.me)');return m.querySelector('.say').textContent+' ['+m.querySelector('.source').textContent+']'})()`)
  }
  const openChat = async (x, y) => { await teleport(x, y); await act(); await click('Conversar libremente'); await wait(600) }
  await openChat(18.5, 7.6)
  for (const t of ['你好', '我喜欢咖啡', '你有朋友吗？', '我喜欢什么？']) console.log('fonda', t, '->', await say(t))
  await click('Pinyin')
  await shot('16-chat-fonda'); await click('Terminar')
  await openChat(12.5, 7.6)
  console.log('escuela 我喜欢什么 ->', await say('我喜欢什么？'))
  console.log('escuela 你喜欢什么 ->', await say('你喜欢什么？'))
  await shot('17-chat-escuela'); await click('Terminar')
  await openChat(18.5, 7.6)
  assert.ok(await js(`localStorage.getItem('chinese_app.npc.fonda.v1').includes('我喜欢咖啡')`), 'recuerda tras recargar')
  const fps = (ms) => js(`new Promise(r=>{let n=0,max=0,last=performance.now();const t0=last;(function f(t){n++;max=Math.max(max,t-last);last=t;t-t0<${ms}?requestAnimationFrame(f):r({fps:Math.round(n/(t-t0)*1000),peor:Math.round(max)})})(last)})`)
  console.log('FPS en reposo', JSON.stringify(await fps(1500)))
  await js(`(()=>{const i=document.querySelector('.composer input');i.value='今天天气很热。';i.form.requestSubmit()})()`)
  console.log('FPS generando', JSON.stringify(await fps(1500)))
  // Salir mientras responde no debe dejar errores.
  await js(`(()=>{const i=document.querySelector('.composer input');i.value='你家在哪儿？';i.form.requestSubmit()})()`)
  await click('Terminar'); await wait(1500)
  assert.deepEqual(errors, []); assert.deepEqual(external, [])
  console.log('CHAT OK · peticiones externas: 0')
  ws.close()
} finally { server.kill(); chrome.kill() }
