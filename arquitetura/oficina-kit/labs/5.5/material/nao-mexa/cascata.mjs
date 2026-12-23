// NÃO MEXA. Desenha um trace em texto: cada linha é um span, o recuo mostra quem chamou quem, a barra mostra quando.
import fs from 'node:fs'
import { ARQUIVO } from './telemetria.mjs'

export function lerSpans() {
  return fs.existsSync(ARQUIVO) ? fs.readFileSync(ARQUIVO, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []
}
export function cascata(spans, largura = 40) {
  const t0 = Math.min(...spans.map((s) => s.inicio))
  const total = Math.max(...spans.map((s) => s.fim)) - t0
  const ids = new Set(spans.map((s) => s.span))
  const linhas = [`trace ${spans[0].trace}   ${Math.round(total)} ms no total`]
  const desenhar = (s, nivel) => {
    const de = Math.min(largura - 1, Math.floor(((s.inicio - t0) / total) * largura))
    const n = Math.max(1, Math.min(largura - de, Math.round(((s.fim - s.inicio) / total) * largura)))
    linhas.push(`${s.servico.padEnd(7)} ${('  '.repeat(nivel) + s.nome).padEnd(30)} |${' '.repeat(de)}${(s.erro ? 'x' : '=').repeat(n)}${' '.repeat(largura - de - n)}| ${Math.round(s.fim - s.inicio)} ms`)
    for (const f of spans.filter((x) => x.pai === s.span).sort((a, b) => a.inicio - b.inicio)) desenhar(f, nivel + 1)
  }
  for (const raiz of spans.filter((s) => !ids.has(s.pai)).sort((a, b) => a.inicio - b.inicio)) desenhar(raiz, 0)
  return linhas.join('\n')
}
