// Quem importa quem, lido do texto dos arquivos .ts. Usado pelas conferências da 1.2 e da 1.3.
import fs from 'node:fs'
import path from 'node:path'

const barra = (p) => p.split(path.sep).join('/')

export function arquivosTs(pasta, de = pasta) {
  if (!fs.existsSync(pasta)) return []
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(pasta, d.name)
    if (d.isDirectory()) return d.name === 'node_modules' ? [] : arquivosTs(p, de)
    return /\.(ts|tsx|mts|js|mjs)$/.test(d.name) && !/\.d\.ts$/.test(d.name) ? [barra(path.relative(de, p))] : []
  }).sort()
}

// Tira comentário e não mexe em texto entre aspas.
export const semComentarios = (codigo) =>
  codigo.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`)|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, texto) => texto ?? '')

const IMPORTA = /(?:^|[\n;])\s*(import|export)\s+(type\s+)?(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g

// { 'src/x.ts': { codigo, importa: [{ de, alvo, soTipo }], externos: ['node:fs'], quebrados: ['./y.ts'] } }, caminhos a partir de `raiz`.
export function lerGrafo(raiz, ...pastas) {
  const grafo = {}
  const todos = (pastas.length ? pastas : ['src']).flatMap((sub) => arquivosTs(path.join(raiz, sub)).map((a) => `${sub}/${a}`))
  for (const arquivo of todos) {
    const codigo = fs.readFileSync(path.join(raiz, arquivo), 'utf8')
    const no = { codigo, importa: [], externos: [], quebrados: [] }
    for (const [, , tipo, estatico, dinamico] of semComentarios(codigo).matchAll(IMPORTA)) {
      const pedido = estatico ?? dinamico
      if (!/^\.\.?\//.test(pedido)) { no.externos.push(pedido); continue }
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(arquivo), pedido))
      const alvo = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, base.replace(/\.js$/, '.ts')].find((c) => todos.includes(c))
      if (alvo) no.importa.push({ alvo, soTipo: Boolean(tipo) })
      else if (!fs.existsSync(path.join(raiz, base))) no.quebrados.push(pedido)
    }
    grafo[arquivo] = no
  }
  return grafo
}

// Tudo o que precisa ser carregado para `arquivo` rodar. Import só de tipo desaparece na execução, então não conta.
export function alcance(grafo, arquivo, visto = new Set()) {
  if (visto.has(arquivo) || !grafo[arquivo]) return visto
  visto.add(arquivo)
  for (const i of grafo[arquivo].importa) if (!i.soTipo) alcance(grafo, i.alvo, visto)
  return visto
}

// Uma volta em { a: ['b'], b: ['a'] } sai como ['a', 'b', 'a']; sem volta, null.
export function volta(setas) {
  const feito = new Set()
  const andar = (no, trilha) => {
    if (trilha.includes(no)) return [...trilha.slice(trilha.indexOf(no)), no]
    if (feito.has(no)) return null
    for (const para of setas[no] ?? []) {
      const achou = andar(para, [...trilha, no])
      if (achou) return achou
    }
    feito.add(no)
    return null
  }
  for (const no of Object.keys(setas)) {
    const achou = andar(no, [])
    if (achou) return achou
  }
  return null
}

// ---- Markdown que o aluno preenche ----

// O texto de uma seção "## Título", até a próxima seção do mesmo nível. null se ela não existe.
export function secao(texto, titulo) {
  const linhas = (texto ?? '').replaceAll('\r', '').split('\n')
  const inicio = linhas.findIndex((l) => l.startsWith('## ') && l.slice(3).trim().toLowerCase().startsWith(titulo.toLowerCase()))
  if (inicio < 0) return null
  const resto = linhas.slice(inicio + 1)
  const fim = resto.findIndex((l) => /^##? /.test(l))
  return resto.slice(0, fim < 0 ? undefined : fim).join('\n').trim()
}

// Preenchida = sobrou texto de verdade depois de tirar o "(escreva aqui)" e as dicas do modelo, que ficam em citação (>).
export function preenchida(texto) {
  if (texto == null || /\(escreva aqui\)/i.test(texto)) return false
  return texto.split('\n').filter((l) => !l.startsWith('>')).join(' ').split(/\s+/).filter((p) => /\p{L}{2,}/u.test(p)).length >= 8
}

// As linhas de dados da primeira tabela do texto, uma lista de células por linha.
export function tabela(texto) {
  const linhas = (texto ?? '').split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|'))
  return linhas.slice(2).map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
}
