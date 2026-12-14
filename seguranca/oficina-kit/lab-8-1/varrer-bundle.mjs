// Varre os chunks do Next.js servidos por um endereço. Sem dependências. Chamado pelo varrer-bundle.sh.
import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { email: { type: 'string' }, senha: { type: 'string' }, cookie: { type: 'string' } } })
let base
try { base = new URL(positionals[0]) } catch { console.error('Uso: lab-8-1/varrer-bundle.sh http://localhost:3002'); process.exit(2) }

const linhas = []
const dizer = (l) => { linhas.push(l); console.log(l) }
let cookie = o.cookie ?? ''
async function baixar(url, op = {}) {
  let alvo = new URL(url, base)
  for (let i = 0; i < 5; i++) {
    const r = await fetch(alvo, { ...op, redirect: 'manual', headers: { ...op.headers, ...(cookie ? { cookie } : {}) }, signal: AbortSignal.timeout(30_000) })
    const para = r.headers.get('location')
    if (!para || r.status < 300 || r.status > 399) return r
    alvo = new URL(para, alvo)
    if (alvo.origin !== base.origin) return r // não sai do site, e o cookie não vai junto
  }
  throw new Error('redirecionamentos demais')
}

const balcao = /^(localhost|127\.0\.0\.1)$/.test(base.hostname) && base.port === '3000'
if (!cookie && (o.email || balcao)) {
  const email = o.email ?? 'diego@boreal.test'
  const r = await baixar('/api/entrar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, senha: o.senha ?? 'senha-do-lab' }) }).catch(() => null)
  cookie = (r?.headers.getSetCookie() ?? []).map((c) => c.split(';')[0]).join('; ')
  dizer(r?.ok && cookie ? `Entrei como ${email}: as páginas de dentro também contam.` : `Não consegui entrar como ${email}; varrendo só o que é público.`)
}

// Páginas: a raiz e os links do próprio site, até 60.
const fila = ['/', ...(balcao ? ['/painel'] : [])], vistas = new Set(), chunks = new Map()
while (fila.length && vistas.size < 60) {
  const p = fila.shift()
  if (vistas.has(p)) continue
  vistas.add(p)
  let html
  try { const r = await baixar(p); if (!/html/.test(r.headers.get('content-type') ?? '')) continue; html = await r.text() } catch (e) {
    if (p === '/') { console.error(`Não consegui abrir ${base}: ${e.cause?.code ?? e.message}`); process.exit(1) }
    continue
  }
  // Os nomes aparecem em <script src> e, escapados, no fluxo do App Router.
  for (const m of html.matchAll(/(?:\/_next\/)?static\/(?:chunks|[\w-]+)\/[^"'\\\s<>]+?\.js/g)) chunks.set(m[0].replace(/^(?=static)/, '/_next/'), p)
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) if (!m[1].startsWith('/_next') && !/\/(sair|api)\b/.test(m[1])) fila.push(m[1])
}
dizer(`${vistas.size} página(s), ${chunks.size} arquivo(s) de JavaScript em ${base.origin}`)
if (!chunks.size) { console.error('Nenhum arquivo de /_next/static. É um app Next.js? Está em modo de produção?'); process.exit(1) }

const PADROES = [
  ['chave secreta do Supabase', /sb_secret_[\w-]{8,}/g, true], ['chave publicável do Supabase (pública por desenho)', /sb_publishable_[\w-]{8,}/g, false],
  ['chave com formato sk-', /\bsk-[A-Za-z0-9_-]{16,}/g, true], ['nome service_role', /service_role/g, false], ['JWT', /eyJ[\w-]+\.eyJ[\w-]+\.[\w-]*/g, false],
]
const redigir = (v) => `${v.slice(0, v.startsWith('sb_') ? 12 : 8)}... (${v.length} caracteres)`
let graves = 0
const ja = new Set()
for (const [c, pagina] of chunks) {
  const r = await baixar(c).catch(() => null)
  if (!r?.ok) continue
  const js = await r.text()
  for (const [nome, re, grave] of PADROES) for (const [v] of js.matchAll(re)) {
    let g = grave, extra = ''
    if (nome === 'JWT') {
      try { const d = JSON.parse(Buffer.from(v.split('.')[1], 'base64url')); extra = `, role=${d.role ?? '?'}, iss=${d.iss ?? '?'}`; g = d.role === 'service_role' } catch { extra = ', não decodifica' }
    }
    if (ja.has(nome + v + c)) continue
    ja.add(nome + v + c)
    if (g) graves++
    dizer(`${g ? 'GRAVE ' : 'achado'}  ${nome}: ${nome.startsWith('nome') ? 'a palavra aparece no código' : redigir(v)}${extra}\n        em ${c} (página ${pagina})`)
  }
}
dizer(graves ? `\n${graves} chave(s) que não podiam estar no navegador. Se for o seu app de verdade, pare aqui: o próximo passo é a aula 8.2.` : '\nNenhuma chave secreta nos arquivos baixados. (Uma "publicável" ou um JWT com role=anon aparecer é normal.)')
const dir = join(homedir(), 'oficina', 'evidencias'); mkdirSync(dir, { recursive: true })
const arq = join(dir, `bundle-${base.hostname}.txt`)
writeFileSync(arq, linhas.join('\n') + '\n'); console.log(`Saída guardada em ${arq}`)
process.exit(graves ? 1 : 0)
