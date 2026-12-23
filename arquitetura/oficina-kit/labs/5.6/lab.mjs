export const titulo = 'Plano free, plano pro e o vizinho barulhento'

export function preparar(ctx) {
  ctx.copiar('material')
}

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function conferir(ctx) {
  const { item } = ctx
  ctx.copiar('material/nao-mexa', 'nao-mexa')
  const { subirBanco, simultaneos } = await ctx.importar('nao-mexa/banco.mjs')
  const banco = await subirBanco()
  const programas = []
  try {
    await item('os dois servidores da api e os dois workers sobem', 'rode node medir.mjs e leia o erro', async () => {
      for (const porta of [4560, 4561]) programas.push(await ctx.subir(['nao-mexa/api.mjs', String(porta)], { porta, limite: 30_000 }))
      const workers = [await ctx.subir(['nao-mexa/worker.mjs']), await ctx.subir(['nao-mexa/worker.mjs'])]
      programas.push(...workers)
      for (let i = 0; workers.some((w) => !w.saida.includes('worker pronto')) && i < 200; i++) {
        const caiu = workers.find((w) => w.acabou)
        if (caiu) return `um worker parou: ${caiu.saida.trim().split('\n').slice(-3).join(' ')}`
        await dormir(100)
      }
      return workers.every((w) => w.saida.includes('worker pronto'))
    })
    if (programas.length < 4) return

    let n = 0
    const pedir = async (clinica) => {
      const r = await fetch(`http://127.0.0.1:${4560 + n++ % 2}/resumos?clinica=${clinica}`, { method: 'POST' })
      await r.text()
      return { status: r.status, esperar: r.headers.get('retry-after') }
    }
    // `quantos` pedidos, 20 por vez, alternando entre os dois servidores.
    const rajada = async (clinica, quantos) => {
      const inicio = Date.now()
      const respostas = []
      let faltam = quantos
      await Promise.all(Array.from({ length: 20 }, async () => { while (faltam-- > 0) respostas.push(await pedir(clinica)) }))
      return { passaram: respostas.filter((r) => r.status < 300).length, recusados: respostas.filter((r) => r.status === 429), erros: respostas.filter((r) => r.status >= 500).length, segundos: (Date.now() - inicio) / 1000 }
    }

    const grande = await rajada('bemviver', 260)
    const pequeno = await rajada('praca', 40)
    const doMeio = await rajada('aurora', 5)
    const teto = (r, capacidade, porMinuto) => capacidade + Math.ceil((r.segundos * porMinuto) / 60) + 1
    const erros = grande.erros + pequeno.erros + doMeio.erros

    await item('a Bem Viver (pro) passa cerca de 100 vezes, somando os dois servidores', 'conte na mesma conta para os dois servidores', () => {
      if (erros) return `${erros} pedidos deram erro 500: rode node medir.mjs e leia a mensagem`
      if (grande.passaram < 100) return `só ${grande.passaram} passaram, e o plano dá 100 de uma vez`
      return grande.passaram <= teto(grande, 100, 100) || `passaram ${grande.passaram} de 260. Se cada servidor conta sozinho, ou lê o saldo e só depois grava, o limite vira outro. Decida e grave num comando só, no banco`
    })
    await item('o Salão da Praça (free) tem o próprio limite, de 10, mesmo depois da rajada do vizinho', 'o limite é por clínica', () => {
      if (pequeno.passaram < 10) return `só ${pequeno.passaram} passaram: o que a Bem Viver gastou saiu da conta do Salão. O limite é por clínica`
      return pequeno.passaram <= teto(pequeno, 10, 10) || `passaram ${pequeno.passaram} de 40, e o plano dá 10. Dois pedidos ao mesmo tempo leem o mesmo saldo?`
    })
    await item('a Clínica Aurora não percebe nada', 'o limite de uma clínica não pode gastar o de outra', () => doMeio.passaram === 5)
    await item('o Retry-After diz a verdade: esperar aquilo basta', 'no balde de 10 por minuto entra uma ficha a cada 6 segundos', async () => {
      const s = Number(pequeno.recusados.at(-1)?.esperar)
      if (!Number.isInteger(s) || s < 1) return `veio "${pequeno.recusados.at(-1)?.esperar ?? 'nada'}": o cabeçalho pede segundos inteiros, a partir de 1`
      if (s > 7) return `veio ${s} s. No balde de 10 por minuto entra uma ficha a cada 6 s: diga quanto falta para a próxima`
      await dormir(s * 1000 + 200)
      const r = await pedir('praca')
      return r.status < 300 || `esperei os ${s} s que você mandou e fui recusado de novo`
    })

    let falta = 1
    for (const fim = Date.now() + 28_000; falta && Date.now() < fim; await dormir(400)) {
      ;[{ falta }] = await banco.sql("select count(*)::int as falta from execucoes where clinica = 'bemviver' and fim is null")
      const [{ fila }] = await banco.sql("select count(*)::int as fila from pgboss.job where name = 'resumos' and state < 'completed'")
      falta += fila
    }
    const pico = await simultaneos(banco, 'bemviver')
    const total = await simultaneos(banco)
    await item('nunca mais de 2 resumos da mesma clínica ao mesmo tempo, somando os dois workers', 'o pedido entra na fila com um grupo, e o worker limita por grupo', () =>
      (pico > 0 && pico <= 2) || `chegaram a rodar ${pico} da Bem Viver. O pedido entra na fila com um grupo, e o worker limita por grupo. O limite tem de valer nos dois workers somados`)
    await item('as outras clínicas usam a capacidade que sobra', 'limitar a clínica não é limitar o worker', () => total >= 3 || `no pico só ${total} resumos rodaram juntos: limitar a clínica não é limitar o worker`)
    await item('o Salão da Praça não espera a fila da Bem Viver acabar', 'sem limite por clínica, quem chega depois fica atrás de tudo', async () => {
      const [r] = await banco.sql(`select count(*)::int as antes from execucoes where clinica = 'bemviver'
        and fim < (select inicio from execucoes where clinica = 'praca' order by id limit 1 offset 4)`)
      return r.antes <= 60 || `${r.antes} resumos da Bem Viver passaram na frente do quinto do Salão`
    })
  } finally {
    await Promise.all(programas.map((p) => p.parar()))
    await banco.parar()
  }
}
