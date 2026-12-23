import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'Restaurar um cliente sem tocar nos outros'

export function preparar(ctx) {
  ctx.copiar('material')
}

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function conferir(ctx) {
  const { item } = ctx
  // As peças do laboratório voltam ao original: o que se confere é o restaurar.mjs.
  ctx.copiar('material/nao-mexa', 'nao-mexa')
  const c = await ctx.importar('nao-mexa/cenario.mjs')
  const dados = path.join(ctx.destino, '.dados', 'conferir')
  let aluno = {}
  let producao, copia
  try {
    await item('restaurar.mjs exporta configDaCopia e devolver', 'as duas funções têm de continuar com o mesmo nome', async () => {
      aluno = await ctx.importar('restaurar.mjs')
      return typeof aluno.configDaCopia === 'function' && typeof aluno.devolver === 'function'
    })
    // Um dia de trabalho em miniatura: escrita, acidente, mais escrita.
    producao = await c.iniciarProducao({ dados, porta: 4577 })
    const escrita = c.escrever(producao, dados, { cadaMs: 40 })
    await dormir(2500)
    const { instante, fim } = await c.acidente(producao, dados)
    await dormir(1200)
    await escrita.parar()
    const antes = await c.retrato(producao)
    const diario = c.lerDiario(dados)
    const daAurora = diario.filter((d) => d.clinica === 'aurora')
    const ateOInstante = daAurora.filter((d) => d.em < instante).length

    await item('a cópia para no instante pedido, com a Aurora inteira', 'a cópia reaplicou o WAL até o fim, com o acidente junto: diga a ela, em configDaCopia, até que horário ir', async () => {
      copia = await c.iniciarCopia({ dados, producao, porta: 4576, config: aluno.configDaCopia(instante) })
      const { aurora } = await c.contar(copia)
      if (aurora.agendamentos >= ateOInstante && aurora.agendamentos < daAurora.length) return true
      return aurora.agendamentos >= daAurora.length ? 'a cópia tem agendamentos de depois do instante: ela passou do ponto' : false
    })
    if (!copia) return
    const [deLa, deCa] = [await copia.cliente(), await producao.cliente()]
    let erro
    try { await aluno.devolver(deLa, deCa, 'aurora') } catch (e) { erro = e }
    const depois = await c.retrato(producao)
    const agora = await c.faltando(producao, dados)
    // Entre o instante pedido e o acidente ainda entrou agendamento, e esse pedaço nenhuma cópia parada no instante tem: é o RPO.
    const existe = new Set((await producao.sql('select id from agendamentos')).map((l) => Number(l.id)))
    const faltaDela = daAurora.filter((d) => d.em < instante && !existe.has(d.agendamento)).length

    await item('a Aurora voltou: nenhum agendamento de antes do instante está faltando', 'compare o que a cópia tem com o que chegou à produção', () => {
      if (erro) return `devolver parou com erro: ${String(erro.message).split('\n')[0]}. Se fala em foreign key, olhe a ordem: quem aponta para quem?`
      return faltaDela === 0 || `ainda faltam ${faltaDela} agendamentos da Aurora`
    })
    await item('o Salão da Praça e a Bem Viver ficaram idênticos', 'devolver mexeu em linhas de outros clientes: tudo o que ele lê, apaga ou grava tem de ser só da clínica pedida', () =>
      !erro && antes.praca === depois.praca && antes.bemviver === depois.bemviver && agora.praca === 0 && agora.bemviver === 0)
    await item('o que a Aurora marcou depois do acidente continua lá', 'a Aurora seguiu trabalhando depois do acidente. Devolver é acrescentar o que falta, e não trocar tudo pela cópia', async () => {
      const novos = daAurora.filter((d) => d.em > fim).map((d) => d.agendamento)
      const [{ n }] = await producao.sql('select count(*)::int as n from agendamentos where id = any($1)', [novos])
      return !erro && novos.length > 0 && n === novos.length
    })
    await item('devolver duas vezes não duplica nem quebra', 'no meio de um incidente alguém roda de novo: linha que já existe tem de ser pulada', async () => {
      if (erro || faltaDela) return 'primeiro ele precisa funcionar uma vez'
      await aluno.devolver(deLa, deCa, 'aurora')
      const denovo = await c.retrato(producao)
      return JSON.stringify(denovo) === JSON.stringify(depois)
    })
  } finally {
    await copia?.parar().catch(() => {})
    await producao?.parar().catch(() => {})
    fs.rmSync(dados, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  await item('medidas.md tem o RPO e o RTO que você mediu', 'preencha as duas linhas com os números que saíram na sua tela, com a unidade', () => {
    const t = ctx.ler('medidas.md') ?? ''
    return /RPO medido:.*\d/.test(t) && /RTO medido:.*\d/.test(t)
  })
}
