import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'RAG medido: corte, busca híbrida e o documento do vizinho'

export function preparar(ctx) { ctx.copiar('material') }

const lf = (t) => (t ?? '').replace(/\r\n/g, '\n')
const palavras = (t) => (t.replace(/<!--[\s\S]*?-->/g, '').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length
const secao = (texto, nome) => lf(texto).split(/^## /m).find((s) => s.toLowerCase().startsWith(nome.toLowerCase()))?.split('\n').slice(1).join('\n') ?? ''

export async function conferir(ctx) {
  const { item } = ctx
  const material = (p) => lf(fs.readFileSync(path.join(ctx.origem, 'material', p), 'utf8'))
  const corpus = fs.readdirSync(path.join(ctx.origem, 'material', 'corpus')).flatMap((t) => fs.readdirSync(path.join(ctx.origem, 'material', 'corpus', t)).map((f) => `corpus/${t}/${f}`))

  await item('o que é do laboratório está como veio', 'recupere os arquivos com preparar 7.3 --recomecar', () => {
    const mexidos = ['embedding.mjs', 'medir.mjs', 'perguntas.json', ...corpus].filter((f) => lf(ctx.ler(f)) !== material(f))
    return !mexidos.length || `${mexidos.join(', ')} foi alterado. Os que você muda são cortar.mjs, fusao.mjs, busca.mjs, ingestao.mjs e decisao.md`
  })

  await item('cada seção vira um trecho que diz de onde veio', 'separe em "## " e comece cada trecho com o título do documento e o da seção', async () => {
    const { porSecao } = await ctx.importar('cortar.mjs')
    const corpo = 'O estojo fica guardado por 30 dias na gaveta da entrada. '.repeat(6).trim()
    const t = porSecao({ titulo: 'Achados e perdidos', texto: `# Achados e perdidos\n\n## Óculos\n${corpo}\n\n## Guarda-chuva\nDoamos depois de uma semana.\n` })
    if (!Array.isArray(t) || t.length !== 2) return `um documento com duas seções deveria virar 2 trechos, e virou ${t?.length}`
    if (!t[0].includes(corpo)) return 'uma seção comprida chegou cortada no meio'
    if (!t[1].includes('Doamos depois de uma semana.') || t[1].includes('gaveta')) return 'o segundo trecho deveria ter a segunda seção inteira, e só ela'
    if (!t.every((x) => x.includes('Achados e perdidos'))) return 'falta o título do documento no trecho: sozinho, "Doamos depois de uma semana" não diz do que fala'
    return (t[0].includes('Óculos') && t[1].includes('Guarda-chuva')) || 'falta o título da seção no trecho'
  })

  await item('a fusão soma as posições das duas listas', 'cada id ganha 1 / (k + posição) em cada lista em que aparece', async () => {
    const { fundir } = await ctx.importar('fusao.mjs')
    const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b)
    if (!igual(fundir([[1, 2, 3], [4, 2, 5]], { limite: 1 }), [2])) return 'um id em segundo nas duas listas deveria ganhar de quem é primeiro em uma só'
    const r = fundir([[1, 2], [2, 3]], { limite: 5 })
    if (r.length !== 3) return `ids de duas listas com um repetido deveriam dar 3 ids sem repetição, e deram ${r.length}`
    if (!igual(r, [2, 1, 3])) return `esperava a ordem 2, 1, 3 e veio ${r.join(', ')}`
    if (!igual(fundir([[1, 2, 9], [4, 5, 9]], { k: 0, limite: 1 }), [1])) return 'o k não está sendo usado na conta'
    return igual(fundir([[], [7, 8]], { limite: 5 }), [7, 8]) || 'com uma das listas vazia, a outra deveria valer'
  })

  // Daqui em diante, o banco: uma pasta de dados só da conferência.
  let banco, db, linhas, cheio, erro
  const perguntas = JSON.parse(material('perguntas.json'))
  try {
    const { iniciarPostgres } = await ctx.apoio('postgres')
    banco = await iniciarPostgres({ pasta: path.join(ctx.destino, '.dados', 'conferencia'), porta: 4738 })
    db = await banco.cliente()
    const { criarTabelas, ingerir } = await ctx.importar('ingestao.mjs')
    const m = await ctx.importar('medir.mjs')
    await criarTabelas(db)
    for (const d of m.lerCorpus()) await ingerir(db, d)
    linhas = await m.medir(db, perguntas)
    for (const d of m.redeBemViver()) await ingerir(db, d)
    cheio = await m.medir(db, perguntas, { cortes: ['secao'] })
  } catch (e) { erro = `a medição não rodou: ${e.message}` }

  try {
    await item('nenhum trecho de outro cliente, em nenhuma das três buscas', 'ponha t.tenant = ... no where de cada consulta', () => {
      if (erro) return erro
      const ruim = [...linhas, ...cheio].filter((l) => l.deOutro)
      return !ruim.length || `${ruim.length} respostas trouxeram documento de outro cliente (buscas: ${[...new Set(ruim.map((l) => l.busca))].join(', ')})`
    })

    await item('o vizinho grande não ocupa as vagas de ninguém', 'o filtro de cliente entra na consulta, antes do limit, e não no resultado', () => {
      if (erro) return erro
      if ([...linhas, ...cheio].some((l) => l.deOutro)) return 'primeiro feche o vazamento'
      const curtas = cheio.filter((l) => l.busca !== 'lexical' && l.devolvidos < 5)
      if (curtas.length) return `com a rede Bem Viver no índice, ${curtas.length} buscas devolveram menos de 5 trechos: o banco escolheu os melhores de todos os clientes e o filtro jogou fora depois`
      const conta = (l, b) => l.filter((x) => x.corte === 'secao' && x.busca === b && x.acertou).length
      return conta(cheio, 'lexical') >= conta(linhas, 'lexical') - 1 || 'com a rede Bem Viver no índice, a busca lexical perdeu acertos: confira o filtro dela'
    })

    await item('a híbrida com corte por seção ganha das duas sozinhas', 'peça 20 candidatos a cada busca, junte com fundir() e devolva 5', () => {
      if (erro) return erro
      const [l, v, h] = ['lexical', 'vetorial', 'hibrida'].map((b) => linhas.filter((x) => x.corte === 'secao' && x.busca === b && x.acertou).length)
      if (linhas.some((x) => x.devolvidos > 5)) return 'alguma busca devolveu mais de 5 trechos: assim a medida deixa de ser recall@5'
      return (h > l && h > v && h >= 29) || `de ${perguntas.length} perguntas, a lexical acerta ${l}, a vetorial ${v} e a híbrida ${h}`
    })

    await item('documento apagado para de responder', 'apagarDocumento precisa apagar também os trechos daquele cliente e daquele documento', async () => {
      if (erro) return erro
      const { apagarDocumento } = await ctx.importar('ingestao.mjs')
      const contar = async () => Object.fromEntries((await db.query("select tenant || '/' || documento as d, count(*)::int as n from trechos group by 1")).rows.map((r) => [r.d, r.n]))
      const antes = await contar()
      await apagarDocumento(db, { tenant: 'clinica-aurora', nome: 'cancelamento' })
      const depois = await contar()
      if (depois['clinica-aurora/cancelamento']) return `o documento saiu, e ${depois['clinica-aurora/cancelamento']} trechos dele continuam na busca`
      if (!depois['salao-da-praca/cancelamento']) return 'apagou também o documento "cancelamento" do Salão da Praça'
      return Object.keys(antes).length === Object.keys(depois).length + 1 || 'apagou trechos de outros documentos'
    })
  } finally { await banco?.parar() }

  await item('a medição final está registrada', 'rode node medir.mjs depois da última mudança', () => {
    let r
    try { r = JSON.parse(ctx.ler('resultados/recall.json')) } catch { return 'resultados/recall.json ainda não existe' }
    if (erro) return erro
    for (const corte of ['tamanho', 'secao']) for (const b of ['lexical', 'vetorial', 'hibrida']) {
      const agora = linhas.filter((x) => x.corte === corte && x.busca === b && x.acertou).length / perguntas.length
      if (Math.abs((r.tabela?.[corte]?.[b] ?? -1) - agora) > 0.001) return `o número gravado para ${b} com corte por ${corte} não é o de agora: o código mudou depois da medição`
    }
    return true
  })

  await item('decisao.md está preenchido', 'as quatro partes, com as suas palavras e com número', () => {
    const t = ctx.ler('decisao.md') ?? ''
    const faltam = ['Previsão', 'O que mediu', 'O que escolhi', 'O que a híbrida errou'].filter((s) => palavras(secao(t, s)) < 8)
    if (faltam.length) return `falta escrever: ${faltam.join(', ')}`
    if (!/\d/.test(secao(t, 'O que mediu'))) return 'em "O que mediu", ponha os números'
    return /a14|s11/.test(secao(t, 'O que a híbrida errou')) || 'em "O que a híbrida errou", cite pelo id uma pergunta que ela ainda erra'
  })
}
