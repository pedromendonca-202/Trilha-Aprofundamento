import path from 'node:path'
import fs from 'node:fs'

export const titulo = 'Corrida de crédito e de agenda'

export function preparar(ctx) { ctx.copiar('material') }

const LIMITE = 20_000
const comLimite = (promessa) => {
  let relogio
  return Promise.race([promessa, new Promise((_, erro) => { relogio = setTimeout(() => erro(new Error('não terminou em 20 s: alguma transação ficou aberta')), LIMITE) })])
    .finally(() => clearTimeout(relogio))
}
const hora = (h, m) => `2027-03-10T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00-03:00`

const MARCA = {
  condicional: [/update[\s\S]*where[\s\S]*saldo\s*(>|>=|<>|!=|between)/i, 'a condição sobre o saldo não está dentro do UPDATE'],
  trava: [/for\s+(no\s+key\s+)?update/i, 'a leitura não trava a linha: veja SELECT ... FOR UPDATE na aula'],
  serializavel: [/serializable/i, 'a transação não pediu o nível Serializable'],
}

export async function conferir(ctx) {
  const { item } = ctx
  const { iniciarPostgres } = await ctx.apoio('postgres')
  // Um banco só da conferência, em outra porta: o seu pode até estar de pé.
  const banco = await iniciarPostgres({
    pasta: path.join(ctx.destino, '.dados', 'conferencia'), porta: 4428, zerar: true,
    config: { log_statement: 'all', statement_timeout: '12s', idle_in_transaction_session_timeout: '4s' },
  })
  const novoPool = () => banco.pool({ max: 20, connectionTimeoutMillis: 12_000 })
  let esquema = null
  try { await banco.sql(ctx.ler('esquema.sql') ?? '') } catch (e) { esquema = `o esquema.sql não roda: ${e.message}` }
  const lido = () => fs.readFileSync(banco.registro, 'utf8').length

  for (const nome of ['condicional', 'trava', 'serializavel']) {
    await item(`${nome}: 50 pedidos com saldo 10 dão 10 gastos e saldo 0, três vezes`, 'escreva a técnica em gastar.mjs', async () => {
      if (esquema) return esquema
      const gastar = (await ctx.importar('gastar.mjs'))[nome]
      if (typeof gastar !== 'function') return `gastar.mjs não exporta ${nome}`
      const pool = novoPool()
      const antes = lido()
      await Promise.all(Array.from({ length: 20 }, () => pool.query('select 1')))
      for (let rodada = 1; rodada <= 3; rodada++) {
        await banco.sql('insert into creditos values (1, 10) on conflict (clinica_id) do update set saldo = 10')
        const r = await comLimite(Promise.allSettled(Array.from({ length: 50 }, () => gastar(pool, 1))))
        const falha = r.find((x) => x.status === 'rejected')?.reason
        if (falha?.message === 'ainda não escrita') return 'ainda não escrita'
        if (falha?.code === '40001') return 'o banco devolveu 40001 e o pedido morreu com esse erro: repita a transação inteira, desde a leitura'
        if (falha) return `um pedido terminou em erro (${falha.message}). Confira se begin, consultas e commit saem todos pela mesma conexão, e se ela é devolvida ao pool`
        const gastos = r.filter((x) => x.value === 'gasto').length
        const semSaldo = r.filter((x) => x.value === 'sem saldo').length
        const [{ saldo }] = await banco.sql('select saldo from creditos where clinica_id = 1')
        if (gastos !== 10 || saldo !== 0) return `na rodada ${rodada} saíram ${gastos} gastos e o saldo terminou em ${saldo}`
        if (semSaldo !== 40) return "quem não conseguiu gastar tem de receber 'sem saldo'"
      }
      const [padrao, dica] = MARCA[nome]
      return padrao.test(fs.readFileSync(banco.registro, 'utf8').slice(antes)) ? true : `os números fecham, mas ${dica}`
    })
  }

  const agendar = async () => (await ctx.importar('agendar.mjs')).agendar
  await item('dois pedidos simultâneos que se sobrepõem: entra um, e o outro ouve "ocupado"', 'a regra "sem dois na mesma cadeira" precisa de quem veja os dois pedidos: o banco', async () => {
    if (esquema) return esquema
    const f = await agendar(), pool = novoPool()
    await banco.sql('truncate agendamentos')
    await Promise.all(Array.from({ length: 20 }, () => pool.query('select pg_sleep(0.05)')))
    const pares = await comLimite(Promise.all(Array.from({ length: 20 }, async (_, i) => Promise.allSettled([
      f(pool, { profissionalId: i + 1, inicio: hora(10, 0), fim: hora(10, 30) }),
      f(pool, { profissionalId: i + 1, inicio: i % 2 ? hora(10, 15) : hora(10, 0), fim: hora(10, 45) }),
    ]))))
    const erro = pares.flat().find((x) => x.status === 'rejected')?.reason
    if (erro?.code === '23P01' || erro?.code === '23505') return 'o banco recusou, e o erro escapou de agendar(): traduza o código da restrição para a resposta "ocupado"'
    if (erro?.code === '40001') return 'o banco pediu para repetir (40001) e ninguém repetiu'
    if (erro?.code === '40P01') return 'os dois pedidos ficaram um esperando o outro (impasse, 40P01) e o banco derrubou um. Não é "ocupado" ainda: repita, e a segunda tentativa dá a resposta certa'
    if (erro) return `agendar() terminou em erro: ${erro.message}`
    const marcados = pares.map((p) => p.filter((x) => x.value === 'marcado').length)
    if (marcados.some((n) => n > 1)) return `em ${marcados.filter((n) => n > 1).length} de 20 pares os dois entraram. Horários podem se sobrepor sem começar na mesma hora`
    return marcados.every((n) => n === 1) || 'em algum par ninguém conseguiu marcar: quem perde a corrida não pode derrubar quem ganhou'
  })
  await item('o que não se sobrepõe continua entrando', 'a regra não pode recusar o que é legítimo', async () => {
    if (esquema) return esquema
    const f = await agendar(), pool = novoPool()
    await banco.sql('truncate agendamentos')
    const marcar = (profissionalId, i, fim) => f(pool, { profissionalId, inicio: i, fim }).catch((e) => { if (e.code === '23P01' || e.code === '23505') return 'ocupado'; throw e })
    if (await marcar(1, hora(9, 0), hora(9, 30)) !== 'marcado') return 'um horário livre foi recusado'
    if (await marcar(1, hora(9, 30), hora(10, 0)) !== 'marcado') return '9:00 a 9:30 e 9:30 a 10:00 são vizinhos, não se sobrepõem, e o segundo foi recusado'
    if (await marcar(2, hora(9, 0), hora(9, 30)) !== 'marcado') return 'a mesma hora com outro profissional foi recusada'
    await banco.sql("update agendamentos set estado = 'cancelado' where profissional_id = 2")
    return await marcar(2, hora(9, 0), hora(9, 30)) === 'marcado' || 'um horário cancelado continua ocupando a vaga: a restrição pode valer só para parte das linhas'
  })
  await banco.parar()
}
