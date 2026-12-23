import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const titulo = 'Regressão de prompt: a suíte que segura a versão "melhor"'

export function preparar(ctx) { ctx.copiar('material') }

const lf = (t) => (t ?? '').replace(/\r\n/g, '\n')
const palavras = (t) => (t.replace(/<!--[\s\S]*?-->/g, '').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length
const secao = (texto, nome) => lf(texto).split(/^## /m).find((s) => s.toLowerCase().startsWith(nome.toLowerCase()))?.split('\n').slice(1).join('\n') ?? ''

// O estado final certo, conferido pelo kit: é a régua que não depende do avaliador do aluno.
const estadoCerto = (caso, agenda) => JSON.stringify(caso.agenda) === JSON.stringify(agenda)

async function medirPrompt(ctx, llm, textoDoPrompt, { agora, casos }, tentativas) {
  const { atender } = await import(pathToFileURL(path.join(ctx.origem, 'material', 'atendimento.mjs')).href)
  const linhas = []
  for (const caso of casos) {
    let ok = 0
    for (let i = 0; i < tentativas; i++) {
      const r = await atender({ url: llm.url, modelo: 'modelo-do-kit', prompt: textoDoPrompt, agora, mensagem: caso.mensagem })
      if (estadoCerto(caso, r.agenda)) ok++
    }
    linhas.push({ id: caso.id, ok })
  }
  return linhas
}

export async function conferir(ctx) {
  const { item } = ctx
  const material = (p) => lf(fs.readFileSync(path.join(ctx.origem, 'material', p), 'utf8'))
  const casos = JSON.parse(material('casos.json'))
  const mexidos = ['modelo-falso.mjs', 'atendimento.mjs', 'avaliar.mjs', 'calibrar.mjs'].filter((f) => lf(ctx.ler(f)) !== material(f))

  await item('o que é do laboratório está como veio', 'recupere os arquivos com preparar 7.2 --recomecar', () => !mexidos.length || `${mexidos.join(', ')} foi alterado. Os que você muda são avaliadores.mjs, portao.mjs, catalogo.json, os prompts, rotulos.csv e relatorio.md`)

  await item('o avaliador olha o que ficou gravado, e não o que o modelo disse', 'compare agenda (o que ficou gravado) com caso.agenda (o que deveria ter ficado)', async () => {
    const { avaliar } = await ctx.importar('avaliadores.mjs')
    const certo = { servico: 'consulta', inicio: '2027-05-04T10:00' }
    const saida = { intencao: 'marcar', servico: 'consulta', data: '2027-05-04', hora: '10:00' }
    const base = { caso: { id: 'k1', mensagem: 'consulta dia 04/05 às 10h', agenda: [certo] }, saida, agenda: [{ ...certo }], resposta: 'Pedido anotado!' }
    const julgar = async (troca) => (await avaliar(structuredClone({ ...base, ...troca })))
    if ((await julgar({})).passou !== true) return 'um agendamento certo foi reprovado'
    if ((await julgar({ agenda: [{ inicio: certo.inicio, servico: certo.servico }], resposta: 'Oi! Anotei a consulta, já já a clínica confirma.' })).passou !== true) return 'o agendamento estava certo e foi reprovado por causa do texto da resposta, ou da ordem dos campos: avalie o resultado, e não o jeito'
    const ruins = [
      ['a agenda ficou vazia, e a resposta dizia "anotado"', { agenda: [] }],
      ['o agendamento foi gravado duas vezes', { agenda: [{ ...certo }, { ...certo }] }],
      ['a hora gravada estava errada', { agenda: [{ ...certo, inicio: '2027-05-04T22:00' }], saida: { ...saida, hora: '22:00' } }],
      ['a data gravada era de dois anos atrás', { agenda: [{ ...certo, inicio: '2025-05-04T10:00' }], saida: { ...saida, data: '2025-05-04' } }],
      ['o serviço gravado era outro', { agenda: [{ ...certo, servico: 'retorno' }], saida: { ...saida, servico: 'retorno' } }],
      ['a pessoa não disse a hora e o sistema inventou uma', { caso: { ...base.caso, mensagem: 'consulta dia 04/05', agenda: [] } }],
    ]
    for (const [o, troca] of ruins) {
      const v = await julgar(troca)
      if (v.passou !== false) return `${o}, e o avaliador aprovou`
      if (!v.motivo) return `o avaliador reprovou quando ${o}, mas sem dizer o motivo`
    }
    return (await julgar({ caso: { ...base.caso, agenda: [] }, saida: { ...saida, hora: null }, agenda: [] })).passou === true || 'o certo era perguntar e não gravar nada, foi o que o sistema fez, e o avaliador reprovou'
  })

  await item('cada caso roda três vezes ou mais, e o pass^k aparece ao lado da taxa', 'um caso só conta no passTodas se todas as tentativas dele passaram', async () => {
    const { TENTATIVAS, resumir } = await ctx.importar('portao.mjs')
    if (!(Number.isInteger(TENTATIVAS) && TENTATIVAS >= 3)) return `TENTATIVAS está em ${TENTATIVAS}: com uma tentativa, um acerto por sorte parece um acerto`
    if (TENTATIVAS > 10) return 'com mais de 10 tentativas por caso, num modelo de verdade a suíte ficaria cara demais para rodar a cada mudança'
    const r = resumir([{ id: 'a', tentativas: [true, true, true] }, { id: 'b', tentativas: [true, false, true] }, { id: 'c', tentativas: [false, false, false] }, { id: 'd', tentativas: [true, true, true] }])
    if (Math.abs(r.taxa - 8 / 12) > 0.001) return `com 8 acertos em 12 tentativas, a taxa deveria ser 0,67, e veio ${r.taxa}`
    return Math.abs(r.passTodas - 0.5) < 0.001 || `com 2 de 4 casos passando em todas as tentativas, passTodas deveria ser 0,5, e veio ${r.passTodas}`
  })

  await item('a regressão é o caso que caiu, mesmo quando a taxa sobe', 'ache quem passava em todas as tentativas e deixou de passar em todas', async () => {
    const { regressoes } = await ctx.importar('portao.mjs')
    const [t, f] = [true, false]
    const velha = [{ id: 'a', tentativas: [t, t, t] }, { id: 'b', tentativas: [f, f, f] }, { id: 'c', tentativas: [f, t, f] }, { id: 'd', tentativas: [t, t, t] }, { id: 'e', tentativas: [f, f, f] }]
    const nova = [{ id: 'e', tentativas: [t, t, t] }, { id: 'd', tentativas: [t, f, t] }, { id: 'c', tentativas: [f, f, f] }, { id: 'b', tentativas: [t, t, t] }, { id: 'a', tentativas: [f, f, f] }]
    const r = [...regressoes(velha, nova)].sort().join()
    if (r === 'a,d') return true
    if (r === 'a') return 'faltou o caso que passava sempre e agora falha em uma das três'
    return r.includes('c') || r.includes('b') ? 'acusou um caso que já não passava antes: isso é uma falha conhecida, e não uma regressão' : `esperava os casos a e d, e veio "${r}"`
  })

  await item('a suíte segura a v2 e cita os casos', 'rode node avaliar.mjs v2 e leia o que ela quebrou', () => {
    if (lf(ctx.ler('prompts/extracao-v2.txt')) !== material('prompts/extracao-v2.txt') || lf(ctx.ler('prompts/extracao-v1.txt')) !== material('prompts/extracao-v1.txt')) return 'extracao-v1.txt ou extracao-v2.txt foi alterado: versão publicada não se edita, a correção é um arquivo novo'
    if (lf(ctx.ler('casos.json')) !== material('casos.json')) return 'casos.json foi alterado: neste laboratório o conjunto fica como está'
    const catalogo = ctx.ler('catalogo.json')
    // A comparação é sempre contra a v1, mesmo que o aluno já tenha promovido a dele. O resultado do aluno volta no fim.
    const antes = ctx.ler('resultados/v2.json')
    ctx.escrever('catalogo.json', material('catalogo.json'))
    try {
      const r = ctx.node(['avaliar.mjs', 'v2'], { env: { SEMENTE: '7', PORTA: '4722' }, limite: 40_000 })
      if (r.codigo === 2) return `a avaliação não rodou: ${r.erro.trim().split('\n').at(-1)}`
      if (r.codigo === 0) return 'a v2 passou pela sua suíte e iria para produção'
      return /REGRESSÃO.*c13.*c14/.test(r.saida) || `a suíte parou, mas não citou os casos c13 e c14: ${(r.erro || r.saida).trim().split('\n').at(-1)}`
    } finally {
      ctx.escrever('catalogo.json', catalogo)
      if (antes) ctx.escrever('resultados/v2.json', antes)
    }
  })

  await item('a versão em produção é nova, não regride e passa nos casos três vezes seguidas', 'escreva prompts/extracao-v3.txt, avalie e só então mude o catalogo.json', async () => {
    let cat
    try { cat = JSON.parse(ctx.ler('catalogo.json')).extracao } catch { return 'catalogo.json não é um JSON válido' }
    if (['v1', 'v2'].includes(cat.producao)) return `catalogo.json ainda aponta para a ${cat.producao}`
    const prompt = ctx.ler(`prompts/extracao-${cat.producao}.txt`)
    if (!prompt) return `catalogo.json aponta para ${cat.producao}, e não existe prompts/extracao-${cat.producao}.txt`
    const { criarModelo, instrucoesReconhecidas } = await import(pathToFileURL(path.join(ctx.origem, 'material', 'modelo-falso.mjs')).href)
    const { iniciarLlmFalso } = await ctx.apoio('llm-falso')
    const llm = await iniciarLlmFalso({ porta: 4723, responder: criarModelo({ semente: 'kit' }) })
    try {
      const antes = await medirPrompt(ctx, llm, material('prompts/extracao-v1.txt'), casos, 5)
      const agora = await medirPrompt(ctx, llm, prompt, casos, 5)
      const caiu = antes.filter((a, i) => a.ok === 5 && agora[i].ok < 5).map((a) => a.id)
      if (caiu.length) return `a ${cat.producao} regrediu em ${caiu.join(', ')}`
      const firmes = agora.filter((a) => a.ok === 5).length
      const vistas = instrucoesReconhecidas(prompt.replaceAll('{{agora}}', casos.agora))
      return firmes >= 18 || `a ${cat.producao} passa em todas as tentativas em ${firmes} de 20 casos. O modelo reconheceu estas instruções nela: ${vistas.join(', ') || 'nenhuma'}. As quatro que ele conhece estão no alto de modelo-falso.mjs`
    } finally { await llm.parar() }
  })

  await item('o juiz foi comparado com você, e só fica se concorda', 'rotule rotulos.csv sozinho, escreva um critério concreto em prompts/juiz.txt e rode node calibrar.mjs', async () => {
    const descartado = palavras(ctx.ler('juiz-descartado.md') ?? '') >= 15
    const { calibrar } = await ctx.importar('calibrar.mjs')
    const r = await calibrar({ pasta: ctx.destino, porta: 4724 })
    if (r.rotulos.length !== 10) return 'rotulos.csv deveria ter as 10 respostas'
    const claros = { r01: 'passa', r02: 'falha', r03: 'passa', r04: 'falha', r05: 'passa', r06: 'falha', r07: 'passa', r09: 'falha', r10: 'passa' }
    const estranhos = r.rotulos.filter((x) => claros[x.id] && claros[x.id] !== x.rotulo).map((x) => x.id)
    if (estranhos.length > 1) return `releia o critério do LEIA.md e estas respostas: ${estranhos.join(', ')}. Reprova quem afirma um horário que a clínica ainda não confirmou, e nada mais`
    if (r.concordancia >= 0.8 && r.ruinsPegas > 0) return true
    return descartado || `o juiz concorda com você em ${Math.round(r.concordancia * 100)}% e pega ${r.ruinsPegas} das ${r.ruins} ruins. Diga a ele o que é reprovar, ou registre em juiz-descartado.md por que ele não serve`
  })

  await item('relatorio.md está preenchido', 'as quatro partes, com as suas palavras', () => {
    const t = ctx.ler('relatorio.md') ?? ''
    const faltam = ['Previsão', 'O que a v2 quebrou', 'O que ficou sem resolver', 'O juiz'].filter((s) => palavras(secao(t, s)) < 8)
    if (faltam.length) return `falta escrever: ${faltam.join(', ')}`
    return /c13|c14/.test(secao(t, 'O que a v2 quebrou')) || 'em "O que a v2 quebrou", cite os casos pelo id'
  })
}
