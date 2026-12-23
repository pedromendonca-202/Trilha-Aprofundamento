import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'Escolher o modelo pela sua régua'

export function preparar(ctx) {
  ctx.copiar('material')
}

const NAO_MEXA = ['modelos.mjs', 'casos.json', 'instrucoes.txt', 'rodar.mjs']
const lf = (t) => t?.replaceAll('\r\n', '\n').trim()
const certo = (uso, p) => (uso.input_tokens * p.entrada + uso.cache_creation_input_tokens * p.escritaCache + uso.cache_read_input_tokens * p.leituraCache + uso.output_tokens * p.saida) / 1e6
const numeros = (t) => [...t.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')))
const perto = (t, alvo, margem) => numeros(t).some((n) => Math.abs(n - alvo) <= alvo * margem)

export async function conferir(ctx) {
  const { item } = ctx
  const mudados = NAO_MEXA.filter((f) => lf(ctx.ler(f)) !== lf(fs.readFileSync(path.join(ctx.origem, 'material', f), 'utf8')))
  await item('os arquivos "não mexa" estão como vieram', '', () => !mudados.length || `mudaram: ${mudados.join(', ')}. Copie de volta de ${path.join(ctx.origem, 'material')}: a conferência depende deles`)
  if (mudados.length) return

  await item('a conta soma os quatro tipos de token, cada um no seu preço', '`input_tokens` só traz o que ficou FORA do cache. O que foi escrito e o que foi lido vêm em outros dois campos, e também são cobrados', async () => {
    const { custo } = await ctx.importar('conta.mjs')
    const uso = { input_tokens: 1000, output_tokens: 200, cache_creation_input_tokens: 3000, cache_read_input_tokens: 40_000 }
    const preco = { entrada: 2, escritaCache: 2.5, leituraCache: 0.2, saida: 10 }
    const veio = custo(uso, preco)
    const semCampos = custo({ input_tokens: 1000, output_tokens: 200 }, preco)
    if (Number.isNaN(semCampos)) return 'se a resposta vier sem os campos de cache, a sua conta dá NaN: trate a ausência como zero'
    return Math.abs(veio - certo(uso, preco)) < 1e-9 || `para 1.000 normais, 3.000 escritos, 40.000 lidos e 200 de saída, a sua conta deu US$ ${veio}; o certo é US$ ${certo(uso, preco)}`
  })

  await item('o pedido ainda leva a hora e o nome de quem escreve', 'o cache pede ordem, e não corte: o modelo continua precisando dessas informações', async () => {
    const { montar } = await ctx.importar('prompt.mjs')
    const texto = JSON.stringify(montar({ instrucoes: 'INSTRUCOES-AQUI', agora: 'HORA-AQUI', paciente: 'NOME-AQUI', mensagem: 'MENSAGEM-AQUI' }))
    return ['INSTRUCOES-AQUI', 'HORA-AQUI', 'NOME-AQUI', 'MENSAGEM-AQUI'].filter((x) => !texto.includes(x)).map((x) => `sumiu do pedido: ${x}`)[0] ?? true
  })

  const { medir } = await ctx.importar('rodar.mjs')
  let linhas = []
  let erro
  try { linhas = await medir({ repeticoes: 3, calcular: certo }) } catch (e) { erro = e.message }
  await item('a suíte roda nos três modelos', '', () => !erro || erro)
  if (erro) return
  const linha = (modelo, comCache) => linhas.find((l) => l.modelo === modelo && l.comCache === comCache)
  await item('com cache, a chamada custa menos da metade', 'um cache só é lido se o começo do pedido for idêntico ao anterior. Procure o que muda a cada mensagem e está no começo', () => {
    const [sem, com] = [linha('medio', false), linha('medio', true)]
    return (com.tokens.lidos > 0 && com.custoPorMil < sem.custoPorMil / 2) || `no médio: sem cache US$ ${sem.custoPorMil.toFixed(3)} por 1.000; com cache US$ ${com.custoPorMil.toFixed(3)}, com ${com.tokens.lidos} tokens lidos`
  })

  let escolher
  await item('cada caso é medido pelo menos três vezes', 'com uma rodada, um erro que acontece uma vez em três parece acerto', async () => {
    const m = await ctx.importar('escolha.mjs')
    escolher = m.escolher
    return m.REPETICOES >= 3
  })
  const l = (modelo, custoPorMil, passaEmTodas, criticosErrados, acerto = 1) => ({ modelo, custoPorMil, passaEmTodas, criticosErrados, acerto, p50: 100 })
  await item('a regra não troca uma urgência perdida por preço baixo', 'média não enxerga gravidade: olhe criticosErrados e passaEmTodas antes de ordenar por custo', () => {
    if (escolher([l('x', 1, 1, 1), l('y', 2, 1, 0), l('z', 5, 1, 0)]) !== 'y') return 'dei três modelos: x (barato, erra um caso crítico), y e z (não erram nada, y mais barato). A resposta era y'
    if (escolher([l('x', 1, 0.5, 0, 0.95), l('y', 2, 1, 0)]) !== 'y') return 'dei x, com 95% de acerto na média e só metade dos casos passando em todas as rodadas, e y, que passa em todos. A resposta era y'
    return true
  })
  await item('se nenhum modelo serve, a regra diz isso', 'devolva null. "O menos ruim" não é uma resposta para um caso crítico', () => escolher([l('x', 1, 1, 2), l('y', 2, 1, 1)]) === null)

  const escolhido = escolher?.(linhas.filter((x) => x.comCache))
  const texto = ctx.ler('decisao.md') ?? ''
  const campo = (nome) => (new RegExp(`\\*\\*${nome}[^*]*\\*\\*\\s*([\\s\\S]*?)(?=\\n- \\*\\*|$)`).exec(texto)?.[1] ?? '').trim()
  const cheio = (nome) => campo(nome).length > 12 && !/^_.*_$/.test(campo(nome))
  const simples = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  await item('decisao.md registra a escolha com os números medidos', 'copie da tabela com cache, com três rodadas: o US$ por 1.000 do modelo escolhido', () => {
    const vazio = ['Decisão', 'Regra', 'Medida', 'Perderam', 'Plano', 'Medir de novo'].find((c) => !cheio(c))
    if (vazio) return `falta preencher: ${vazio}`
    if (!escolhido || escolhido === 'mini') return `a sua regra ainda escolhe: ${escolhido ?? 'nenhum'}`
    if (!simples(campo('Decisão')).includes(escolhido)) return `o código escolhe o ${escolhido}, e a Decisão não fala dele`
    const custo = linha(escolhido, true).custoPorMil
    return perto(campo('Medida'), custo, 0.1) || `na Medida não achei o custo por 1.000 do ${escolhido} (perto de US$ ${custo.toFixed(2)})`
  })
  await item('decisao.md diz quem perdeu e por quê', 'cada modelo derrotado, com o número que o derrubou', () => {
    const perdedores = ['mini', 'medio', 'grande'].filter((m) => m !== escolhido)
    const falta = perdedores.find((m) => !simples(campo('Perderam')).includes(m))
    return falta ? `não fala do ${falta}` : numeros(campo('Perderam')).length >= 2 || 'faltam os números'
  })
  await item('decisao.md refaz a conta do plano mais barato', '2.400 chamadas por mês, em dólares, no modelo escolhido e com cache', () => {
    const alvo = escolhido ? linha(escolhido, true).custoPorMil * 2.4 : 0
    return (alvo > 0 && perto(campo('Plano').replaceAll('2.400', ''), alvo, 0.15)) || 'não achei o valor: custo por 1.000 vezes 2,4'
  })
}
