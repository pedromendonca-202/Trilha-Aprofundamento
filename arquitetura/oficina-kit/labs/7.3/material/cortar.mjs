// É este que você muda. Como um documento vira trechos.
// doc = { titulo: 'Cancelamento e faltas', texto: 'o Markdown inteiro' }. Devolva uma lista de textos.

// Como está hoje: a cada 220 caracteres, um corte, caia onde cair.
export function porTamanho(doc, tamanho = 220) {
  const trechos = []
  for (let i = 0; i < doc.texto.length; i += tamanho) trechos.push(doc.texto.slice(i, i + tamanho))
  return trechos
}

// Escreva: um trecho por seção ("## ..."), e cada trecho começa dizendo de que documento e de que seção veio.
export function porSecao(doc) {
  return porTamanho(doc)
}
