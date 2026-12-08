import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'

// Service worker mínimo: al construir, guarda TODOS los archivos de dist para jugar sin conexión.
const offline = (): Plugin => ({
  name: 'offline-sw',
  apply: 'build',
  closeBundle() {
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]))
    const files = walk('dist').filter((f) => !f.endsWith('sw.js'))
    const hash = createHash('sha1')
    files.forEach((f) => hash.update(readFileSync(f)))
    const urls = ['./', ...files.map((f) => './' + relative('dist', f).split('/').map(encodeURIComponent).join('/'))]
    writeFileSync('dist/sw.js', `const C='chinese_app-${hash.digest('hex').slice(0, 10)}'
const URLS=${JSON.stringify(urls)}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('chinese_app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
// GitHub Pages no permite cabeceras propias: las añade el service worker (aislamiento para usar hilos).
const isolate=r=>{const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url)
if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/llm/'))return
e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then(r=>r||fetch(e.request)).then(isolate))})
`)
  },
})

// llama-server local (npm run llm). Mismo origen para la app: sin CORS ni servidores externos.
const proxy = { '/llm': { target: `http://127.0.0.1:${process.env.LLM_PORT ?? 8099}`, rewrite: (path: string) => path.replace(/^\/llm/, '') } }

export default defineConfig({ base: './', plugins: [offline()], server: { proxy }, preview: { proxy } })
