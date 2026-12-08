// Simula GitHub Pages (subcarpeta, solo archivos) y prueba la IA dentro del navegador, también sin conexión.
// Uso: npm run build && MODEL=/ruta/qwen2.5-0.5b-instruct-q4_k_m.gguf node tools/e2e_pages.mjs
import { spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdtempSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir, homedir } from 'node:os'
import { extname, join } from 'node:path'
import assert from 'node:assert/strict'

const root = new URL('..', import.meta.url).pathname
const MODEL = process.env.MODEL ?? join(homedir(), 'Desktop/mandarin_voice/models/e08/qwen2.5-0.5b-instruct-q4_k_m.gguf')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path === '/talk_chinese/model.gguf' ? MODEL : path.startsWith('/talk_chinese/') ? join(root, 'dist', path.slice(14) || 'index.html') : null
  if (!file || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); return res.end() }
  const size = statSync(file).size
  const range = req.headers.range?.match(/bytes=(\d+)-(\d*)/)
  const [a, b] = range ? [Number(range[1]), range[2] ? Number(range[2]) : size - 1] : [0, size - 1]
  res.writeHead(range ? 206 : 200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Content-Length': b - a + 1, 'Accept-Ranges': 'bytes', ...(range && { 'Content-Range': `bytes ${a}-${b}/${size}` }) })
  if (req.method === 'HEAD') return res.end()
  createReadStream(file, { start: a, end: b }).pipe(res)
}).listen(5192, '127.0.0.1')

const URL_ = 'http://127.0.0.1:5192/talk_chinese/'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ca-'))}`, 'about:blank'], { stdio: 'ignore' })
const errors = []
try {
  let page
  for (let i = 0; i < 60 && !page; i++) { await wait(250); page = await fetch('http://127.0.0.1:9334/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null) }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id) pending.get(m.id)(m)
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description)
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'warning') console.log('aviso:', m.params.args.map((a) => a.description ?? a.value).join(' ').slice(0, 400))
  }
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  const js = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value
  const until = async (expression, ms, what) => { for (let t = 0; t < ms; t += 250) { if (await js(expression)) return; await wait(250) } assert.fail('no ocurrió: ' + what) }
  const click = async (text) => { await until(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.disabled&&b.textContent.includes(${JSON.stringify(text)}));b?.click();return !!b})()`, 15000, 'botón ' + text); await wait(200) }
  const go = async () => { await send('Page.navigate', { url: URL_ }); await wait(2500) }
  const ask = async (text) => {
    const t0 = Date.now()
    await js(`(()=>{document.querySelector('.bubble:not(.me)').replaceChildren();const i=document.querySelector('.composer input');i.value=${JSON.stringify(text)};i.form.requestSubmit()})()`)
    await until(`!!document.querySelector('.bubble:not(.me) .source')`, 100000, 'respuesta')
    console.log(text, '->', await js(`document.querySelector('.bubble:not(.me) .say').textContent+' ['+document.querySelector('.source').textContent+']'`), `${Date.now() - t0} ms`)
    return js(`document.querySelector('.source').textContent`)
  }
  /** Se para junto a la fonda con la tecla de acción. */
  const openChat = async () => {
    await js(`(()=>{const s=JSON.parse(localStorage.getItem('chinese_app.save.v1'));s.pos={x:18.5,y:7.6};const v=JSON.stringify(s);const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,x){set.call(this,k,k==='chinese_app.save.v1'?v:x)};localStorage.setItem('chinese_app.save.v1',v)})()`)
    await go(); if (await js(`!document.getElementById('modal').hidden`)) await click('×')
    await click('Hablar con'); await click('Conversar libremente')
  }

  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await go(); await js(`navigator.serviceWorker.ready.then(()=>1)`); await go()
  assert.equal(await js('crossOriginIsolated'), true, 'aislada para usar hilos')
  await js(`localStorage.setItem('chinese_app.model_url', '${URL_}model.gguf')`)
  writeFileSync(join(root, 'docs/capturas/18-descargar-ia.png'), Buffer.from((await send('Page.captureScreenshot')).result.data, 'base64'))
  await click('Descargar la IA')
  await until(`document.body.textContent.includes('IA lista')`, 180000, 'modelo cargado')
  await click('Entrar al mundo'); await js(`dispatchEvent(new Event('pagehide'))`)
  await openChat()
  await until(`document.querySelector('.status')?.textContent.startsWith('Modelo local')`, 60000, 'modelo activo')
  await ask('你有朋友吗？')
  server.close(); server.closeAllConnections()
  console.log('--- servidor apagado ---')
  await openChat()
  await until(`document.querySelector('.status')?.textContent.startsWith('Modelo local')`, 60000, 'modelo sin conexión')
  const offline = []
  for (const q of ['你好吗？我们是朋友吗？', '你有朋友吗？', '你会做饭吗？']) offline.push(await ask(q))
  assert.ok(offline.includes('modelo local'), 'el modelo respondió sin conexión')
  assert.deepEqual(errors, [])
  console.log('PAGES OK')
  ws.close()
} finally { server.close(); chrome.kill() }
