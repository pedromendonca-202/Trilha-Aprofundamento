import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const titulo = 'Webhooks: o aviso que se perde e o que credita duas vezes'

const DELE = ['provedor/politica.mjs', 'agende/webhook.mjs', 'agende/trabalhador.mjs', 'agende/tabelas.sql']

export function preparar(ctx) {
  ctx.copiar('material')
}

// Roda o cenário numa cópia: o que é dele vem da pasta dele, e o que é "não mexa" vem do kit. A pasta do aluno não muda.
async function cenario(ctx) {
  const pasta = path.join(ctx.oficina, 'labs', `.conferencia-3.3-${process.pid}`)
  try {
    fs.cpSync(ctx.destino, pasta, { recursive: true, filter: (p) => !['.dados', 'node_modules', '.git'].includes(path.basename(p)) })
    const material = path.join(ctx.origem, 'material')
    fs.cpSync(material, pasta, { recursive: true, filter: (p) => !DELE.includes(path.relative(material, p).split(path.sep).join('/')) })
    const { rodarCenario } = await import(pathToFileURL(path.join(pasta, 'cenario.mjs')).href)
    return await rodarCenario()
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  }
}

const HORA = 3600
const DIA = 24 * HORA

// Faz a política viver uma queda, sem esperar de verdade. Devolve quando entregou ou desistiu, em segundos, e quantas vezes tentou.
function viver(decidir, statusEm, ate = 40 * DIA) {
  let agora = 0
  for (let tentativa = 1; tentativa <= 20_000; tentativa++) {
    const d = decidir({ tentativa, status: statusEm(agora), idadeSegundos: agora })
    if (d?.acao !== 'repetir') return { fim: d?.acao, agora, tentativas: tentativa }
    agora += Math.max(0, Number(d.emSegundos) || 0)
    if (agora > ate) return { fim: 'nunca', agora, tentativas: tentativa }
  }
  return { fim: 'nunca', agora, tentativas: 20_000 }
}

const palavras = (t) => (t.replace(/_{2,}/g, '').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length

export async function conferir(ctx) {
  const { item } = ctx
  let r, falhou
  try { r = await cenario(ctx) } catch (e) { falhou = e.message.split('\n').slice(0, 4).join(' ') }
  const no = (teste) => () => (falhou ? `o cenário não rodou: ${falhou}` : teste())
  const erro = () => { const l = r.registro.split('\n').find((x) => /^(webhook|trabalhador|fila):/.test(x)); return l ? ` O Agendê escreveu: "${l}"` : '' }

  await item('todo pagamento virou crédito, mesmo com o Agendê fora do ar no meio', '', no(() => {
    if (r.desistidos) return `o provedor desistiu de ${r.desistidos} avisos. Uma hora e pouco fora do ar é um dia comum: quem envia precisa insistir por mais tempo (politica.mjs)`
    if (r.pendentes && r.semResposta > 6) return `${r.pendentes} avisos continuam sendo mandados de novo, sem fim: o Agendê nunca respondeu a eles a tempo`
    if (r.pendentes) return `${r.pendentes} avisos ainda esperavam a próxima tentativa muito depois de o Agendê voltar: a espera cresce depressa demais no começo (politica.mjs)`
    if (r.semCredito) return `${r.semCredito} pagamentos ficaram sem crédito, e o provedor acha que entregou todos. Se o Agendê respondeu 2xx antes de guardar o aviso num lugar que sobrevive à queda, ele prometeu o que não podia cumprir.${erro()}`
    return true
  }))
  await item('nenhum pagamento foi creditado duas vezes por aviso repetido', '', no(() => {
    if (!r.creditos) return `ninguém foi creditado.${erro()}`
    return r.aMaisAntesDaFila ? `há ${r.aMaisAntesDaFila} créditos a mais. O mesmo aviso chega de novo com o mesmo webhook-id: o banco precisa saber que já o viu, antes do efeito` : true
  }))
  await item('nenhum pagamento foi creditado duas vezes por tarefa repetida', '', no(() => {
    if (!r.repetidas) return 'nenhuma tarefa passou pela fila: o trabalho demorado ainda acontece dentro da requisição'
    const n = r.aMais - r.aMaisAntesDaFila
    return n > 0 ? `a fila rodou ${r.repetidas} tarefas de novo e isso criou ${n} créditos a mais. Anotar o aviso na chegada não basta: quem credita também precisa saber, na mesma transação, se já creditou` : true
  }))
  // A folga é para máquina ocupada. Com a consulta dentro da requisição, são de 15 para cima.
  await item('o Agendê responde antes de o provedor cansar de esperar', '', no(() => (r.semResposta <= 6 ? true : `${r.semResposta} avisos ficaram sem resposta em 1 segundo, com o Agendê no ar. O que é demorado não cabe dentro da requisição`)))
  await item('aviso falso e aviso velho são recusados e não mudam nada', '', no(() => {
    for (const [nome, x] of [['com a assinatura errada', r.falso], ['de dez minutos atrás', r.velho]]) {
      if (x.creditou) return `o aviso ${nome} creditou dinheiro. A conferência vem antes de tudo, sobre o corpo cru`
      if (!(x.status >= 400 && x.status < 500)) return `o aviso ${nome} não creditou, mas a resposta foi ${x.status}: diga que recusou, com 401`
    }
    return true
  }))

  await item('a política de quem envia insiste, recua e sabe parar', 'olhe provedor/politica.mjs', async () => {
    const { decidir } = await ctx.importar('provedor/politica.mjs')
    if (viver(decidir, () => 410).tentativas !== 1 || viver(decidir, () => 410).fim !== 'desistir') return 'o destino respondeu 410, que quer dizer "não me mande mais", e a política insistiu'
    const espera = (tentativa) => decidir({ tentativa, status: 503, idadeSegundos: 60 })?.emSegundos ?? 0
    const varias = (tentativa) => Array.from({ length: 200 }, () => espera(tentativa))
    const media = (v) => v.reduce((s, x) => s + x, 0) / v.length
    if (media(varias(6)) < 4 * media(varias(1)) || media(varias(6)) === 0) return 'a espera não cresce de uma tentativa para a outra: um destino sobrecarregado leva a mesma pancada a cada vez'
    if (new Set(varias(5)).size < 5) return 'todos os avisos que falharam juntos voltam juntos, no mesmo segundo: falta um pouco de sorteio na espera'
    for (let i = 0; i < 20; i++) {
      const queda = viver(decidir, (s) => (s < DIA ? null : 200))
      if (queda.fim !== 'entregue') return 'um destino que ficou um dia inteiro fora do ar perdeu o aviso'
      if (queda.tentativas > 300) return `num dia fora do ar foram ${queda.tentativas} tentativas para um aviso só: a espera precisa crescer mais`
      if (queda.agora > 3 * DIA) return 'o destino voltou depois de um dia e só recebeu o aviso mais de dois dias depois: ponha um teto na espera'
      if (viver(decidir, () => 503).fim !== 'desistir') return 'um destino que nunca mais responde fica na fila para sempre: ponha um prazo'
    }
    return true
  })

  await item('previsao.md tem a sua previsão e o que cada peça evita', 'preencha as duas partes, com as suas palavras', () => {
    const lf = (x) => (x ?? '').replace(/\r\n/g, '\n')
    const pronto = new Set(lf(fs.readFileSync(path.join(ctx.origem, 'material', 'previsao.md'), 'utf8')).split('\n').map((l) => l.trim()))
    const partes = lf(ctx.ler('previsao.md')).split(/^## .*$/m).slice(1).map((p) => p.split('\n').filter((l) => !pronto.has(l.trim())).join(' ').replace(/escreva aqui[^:]*:/g, ''))
    if (partes.length < 2) return 'faltam as duas partes de previsao.md'
    if (palavras(partes[0]) < 8) return 'falta a previsão, em "Antes de rodar"'
    return palavras(partes[1]) >= 20 || 'falta dizer o que cada peça evita, em "Depois de corrigir"'
  })
}
