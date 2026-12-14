// Aula 1.3: confere a forma do modelo-de-ameacas.md. As ameaças em si quem confere é o tutor.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { OFICINA, Relatorio } from '../ferramentas/comum.mjs'

const liso = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[*`_]/g, '').trim()
const SECOES = [
  [1, 'em que estamos trabalhando'], [2, 'fronteiras de confianca'], [3, 'o que pode dar errado'],
  [4, 'arvore de ataque'], [5, 'top 5'], [6, 'fizemos um bom trabalho'],
]
const LETRAS = { entidade: 'SR', processo: 'STRIDE', fluxo: 'TID', deposito: 'TIDR' }
const SEGREDOS = [/sb_secret_\w{8,}/, /service_role[\s\S]{0,80}eyJ[\w-]{10,}/, /\bsk-[\w-]{12,}/, /\bghp_\w{10,}/, /\bgithub_pat_\w{10,}/, /\bAKIA[0-9A-Z]{12,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/]

/** Todas as tabelas Markdown do trecho: { colunas, linhas: [{coluna: valor}] } */
function tabelas(texto) {
  const saida = []
  const linhas = texto.split('\n')
  const celulas = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim())
  for (let i = 0; i + 1 < linhas.length; i++) {
    if (!linhas[i].includes('|') || !/^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(linhas[i + 1])) continue
    const colunas = celulas(linhas[i]).map(liso)
    const t = { colunas, linhas: [] }
    for (i += 2; i < linhas.length && linhas[i].includes('|'); i++) {
      const cs = celulas(linhas[i])
      if (cs.some((c) => c)) t.linhas.push(Object.fromEntries(colunas.map((c, j) => [c, cs[j] ?? ''])))
    }
    saida.push(t)
  }
  return saida
}
const coluna = (linha, comeco) => linha[Object.keys(linha).find((k) => k.startsWith(comeco))] ?? ''
const comColunas = (ts, ...cs) => ts.find((t) => cs.every((c) => t.colunas.some((x) => x.startsWith(c))))
const ids = (s) => s.toUpperCase().match(/\b[A-Z]{1,3}\d+\b/g) ?? []
const vazio = (s) => !s || /^(-+|—|\?+|\.\.\.|…|<.*>|a definir|tbd)$/i.test(s.trim())

/** A análise, separada da impressão para os testes. Devolve { itens: [{ok, aviso, texto, dica}] }. */
export function analisar(bruto) {
  const itens = []
  const item = (ok, texto, dica) => itens.push({ ok: !!ok, texto, dica })
  const aviso = (texto) => itens.push({ ok: true, aviso: true, texto })
  // Comentários HTML não contam; blocos de código (o diagrama Mermaid) não podem virar tabela nem título.
  // O texto entre <...> do esqueleto também não: deixar o esqueleto em branco não passa.
  const texto = bruto.replaceAll('\r\n', '\n').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^<>\n]* [^<>\n]*>/g, '')
  // Apagado com espaços, para as posições continuarem iguais às do texto inteiro (a seção 4 precisa dele).
  const semCodigo = texto.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, (b) => b.replace(/[^\n]/g, ' '))

  const secoes = {}
  const marcas = [...semCodigo.matchAll(/^##[ \t]+(\d)[.)]?[ \t]+(.+)$/gm)]
  marcas.forEach((m, i) => { secoes[m[1]] ??= { titulo: liso(m[2]), corpo: semCodigo.slice(m.index + m[0].length, marcas[i + 1]?.index), inteiro: texto.slice(m.index + m[0].length, marcas[i + 1]?.index) } })
  const faltam = SECOES.filter(([n, t]) => !secoes[n]?.titulo.startsWith(t))
  item(!faltam.length, 'as seis seções existem', `falta ou mudou de nome: ${faltam.map(([n, t]) => `"## ${n}. ${t}..."`).join(', ')}`)
  const corpo = (n) => secoes[n]?.corpo ?? ''

  // Fluxos e elementos
  const t1 = tabelas(corpo(1))
  const fluxos = comColunas(t1, 'id', 'de', 'para', 'cruza')?.linhas.filter((l) => ids(coluna(l, 'id')).length) ?? []
  const elementos = comColunas(t1, 'id', 'elemento', 'tipo')?.linhas ?? []
  const cruzam = fluxos.filter((l) => liso(coluna(l, 'cruza')).startsWith('sim')).map((l) => ids(coluna(l, 'id'))[0])
  if (!fluxos.length) item(false, 'tabela de fluxos', 'na seção 1, com as colunas: id | de | para | o que passa | cruza fronteira')
  else item(cruzam.length, `tabela de fluxos (${fluxos.length} fluxos, ${cruzam.length} cruzam fronteira)`, 'nenhum fluxo com "sim" em "cruza fronteira": todo sistema na internet tem ao menos um')

  // STRIDE
  const stride = tabelas(corpo(3)).filter((t) => t.colunas.some((c) => c.startsWith('alvo')) && t.colunas.includes('letra')).flatMap((t) => t.linhas)
  if (!stride.length) item(false, 'tabela STRIDE', 'na seção 3, com as colunas: id | alvo | letra | ameaça concreta | resposta')
  else {
    const alvos = new Set(stride.filter((l) => !vazio(coluna(l, 'ameaca'))).flatMap((l) => ids(coluna(l, 'alvo'))))
    const sem = cruzam.filter((f) => !alvos.has(f))
    item(!sem.length, 'todo fluxo que cruza fronteira tem ao menos uma ameaça', `sem ameaça: ${sem.join(', ')}`)
    const letrasDe = (l) => coluna(l, 'letra').toUpperCase().match(/[A-Z]/g) ?? []
    const ruins = stride.filter((l) => !letrasDe(l).length || letrasDe(l).some((x) => !'STRIDE'.includes(x)))
    item(!ruins.length, 'letras da tabela STRIDE', `use só S, T, R, I, D ou E; confira: ${ruins.map((l) => coluna(l, 'id') || '(sem id)').join(', ')}`)
    const tipo = new Map(fluxos.map((l) => [ids(coluna(l, 'id'))[0], 'fluxo']))
    for (const e of elementos) {
      const t = liso(coluna(e, 'tipo'))
      const k = t.startsWith('entidade') ? 'entidade' : t.startsWith('processo') ? 'processo' : t.startsWith('dep') ? 'deposito' : null
      if (k) tipo.set(ids(coluna(e, 'id'))[0], k)
    }
    for (const l of stride) for (const a of ids(coluna(l, 'alvo'))) {
      const fora = letrasDe(l).filter((x) => tipo.has(a) && 'STRIDE'.includes(x) && !LETRAS[tipo.get(a)].includes(x))
      if (fora.length) aviso(`${coluna(l, 'id')}: ${fora.join(', ')} não costuma valer para ${{ entidade: 'entidade externa', fluxo: 'fluxo', processo: 'processo', deposito: 'depósito' }[tipo.get(a)]} (${a}); confira se o alvo é esse`)
    }
  }

  // Entradas não confiáveis: da linha até a próxima seção ou título
  const trecho = liso(corpo(3)).match(/entradas nao confiaveis([\s\S]*?)(?=\n#|$)/)?.[1]
  if (trecho === undefined) item(false, 'linha "Entradas não confiáveis"', 'no fim da seção 3, uma linha para cada: o que o LLM devolve, o que chega no webhook, o que as automações trazem')
  else {
    const falta = [['o LLM', /\bllms?\b|modelo|assistente|chatbot/], ['o webhook', /webhook/], ['as automações', /automac|n8n|zapier|\bmake\b/]].filter(([, r]) => !r.test(trecho)).map(([n]) => n)
    item(!falta.length && trecho.replace(/[^a-z]/g, '').length > 20, '"Entradas não confiáveis" cita LLM, webhook e automações', `falta ${falta.join(', ')}; se o sistema não tem, escreva "não tem"`)
  }

  // A árvore vale em lista, em bloco de código ou em Mermaid: aqui o bloco conta.
  const arvore = (secoes[4]?.inteiro ?? '').replace(/^(```|~~~).*$/gm, '')
  item(arvore.replace(/[^\p{L}]/gu, '').length > 20, 'árvore de ataque escrita', 'a seção 4 está vazia ou ainda com o texto do esqueleto')

  const top = comColunas(tabelas(corpo(5)), 'ameaca', 'dono', 'acao')?.linhas.filter((l) => !vazio(coluna(l, 'ameaca'))) ?? []
  item(top.length === 5, 'top 5 com cinco linhas', `há ${top.length}`)
  const semDono = top.filter((l) => vazio(coluna(l, 'dono')) || vazio(coluna(l, 'acao')))
  if (top.length) item(!semDono.length, 'cada item do top 5 tem dono e ação', `confira: ${semDono.map((l) => coluna(l, 'ameaca')).join('; ')}`)

  item(!SEGREDOS.some((r) => r.test(bruto)), 'nenhum segredo no arquivo', 'há algo com cara de chave ou token: tire daqui e, se for real, troque a chave')
  return itens
}

export function conferir(args) {
  const arq = resolve((args.find((a) => a.startsWith('arquivo=')) ?? args.find((a) => a.endsWith('.md')) ?? '').replace(/^arquivo=/, '') || join(OFICINA, 'modelo-de-ameacas.md'))
  const r = new Relatorio('1.3', `Forma de ${arq}`)
  if (!existsSync(arq)) {
    r.falhou('o arquivo existe', 'crie com o esqueleto da aula, ou diga onde está: ./oficina conferir 1.3 arquivo=<caminho>')
  } else {
    for (const i of analisar(readFileSync(arq, 'utf8'))) i.aviso ? r.aviso(i.texto) : r.item(i.ok, i.texto, i.dica)
  }
  const codigo = r.fechar('forma')
  console.log('Com o tutor: se cada ameaça é concreta e do seu sistema, e se a fronteira entre clientes aparece quando o banco é compartilhado.')
  return codigo
}
