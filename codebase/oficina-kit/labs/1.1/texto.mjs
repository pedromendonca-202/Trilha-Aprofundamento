// Leitura dos documentos que o aluno escreve. Serve para ver se uma parte existe e foi preenchida; se o que está escrito
// é bom, quem julga é o professor, na sala.

export const semComentario = (md) => (md ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '')

const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Palavras de verdade: "...", "TODO", "a definir" e traço não contam.
export function palavras(texto) {
  const limpo = (texto ?? '').replace(/\b(TODO|TBD|XXX|a definir|preencher|escreva aqui|lorem ipsum)\b/gi, ' ')
  return limpo.match(/[\p{L}\p{N}][\p{L}\p{N}/._-]*/gu) ?? []
}
export const preenchido = (texto, minimo = 1) => new Set(palavras(texto).map(simples)).size >= minimo

// O corpo da seção cujo título contém o texto (sem ligar para acento e maiúscula), com as subseções dentro; null se não há.
// Um "# comentário" dentro de bloco de código não é título.
export function secao(md, titulo) {
  const linhas = semComentario(md).split('\n')
  const alvo = titulo instanceof RegExp ? titulo : null
  let nivel = 0
  let corpo = null
  let cerca = false
  for (const l of linhas) {
    if (/^\s*(```|~~~)/.test(l)) cerca = !cerca
    const m = !cerca && /^(#{1,6})\s+(.*)$/.exec(l)
    if (m && corpo && m[1].length <= nivel) return corpo.join('\n').trim()
    if (m && !corpo && (alvo ? alvo.test(simples(m[2])) : simples(m[2]).includes(simples(titulo)))) {
      nivel = m[1].length
      corpo = []
      continue
    }
    if (corpo) corpo.push(l)
  }
  return corpo && corpo.join('\n').trim()
}

// O que vem depois de "- Rótulo:" (e nas linhas de continuação, até o próximo item); '' se o item existe e está vazio; null se sumiu.
export function campo(md, rotulo) {
  const linhas = semComentario(md).split('\n')
  const i = linhas.findIndex((l) => simples(l).replace(/[*_`]/g, '').startsWith(`- ${simples(rotulo)}`))
  if (i < 0) return null
  const valor = [linhas[i].slice(linhas[i].indexOf(':') + 1)]
  for (const l of linhas.slice(i + 1)) {
    if (/^\s*([-*#|]|\d+\.)/.test(l) || !l.trim()) break
    valor.push(l)
  }
  return valor.join(' ').replace(/\*\*/g, '').trim()
}

// As linhas de uma tabela Markdown, sem o cabeçalho: cada uma é uma lista de células.
export function tabela(md) {
  const linhas = semComentario(md).split('\n').filter((l) => /^\s*\|/.test(l))
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
  const corte = linhas.findIndex((c) => c.every((x) => /^:?-+:?$/.test(x)))
  return corte < 0 ? [] : linhas.slice(corte + 1)
}
