import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'Cobrar uma vez e responder em ordem'
const DO_ALUNO = ['comprar.mjs', 'creditar.mjs', 'atender.mjs']

export function preparar(ctx) {
  ctx.copiar('material')
}

// Mede numa cópia ao lado (para ../../apoio continuar valendo), com os arquivos "não mexa" como saíram do kit.
function medir(ctx) {
  const pasta = `${ctx.destino}-conferencia`
  const material = path.join(ctx.origem, 'material')
  fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5 })
  try {
    fs.cpSync(ctx.destino, pasta, { recursive: true, filter: (p) => path.basename(p) !== '.dados' })
    for (const f of fs.readdirSync(material).filter((f) => !DO_ALUNO.includes(f))) fs.copyFileSync(path.join(material, f), path.join(pasta, f))
    const rodar = (parte) => {
      const r = ctx.node(['medir.mjs', parte, '--json'], { cwd: pasta, limite: 60_000 })
      const linha = r.saida.split('\n').find((l) => l.startsWith('@@'))
      if (linha) return JSON.parse(linha.slice(2))
      return new Error(`a medida das ${parte} não terminou: ${(r.erro.split('\n').find((l) => /rror/.test(l)) ?? 'sem mensagem').trim()}`)
    }
    return { compras: rodar('compras'), conversas: rodar('conversas') }
  } finally { fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
}

export async function conferir(ctx) {
  const { item } = ctx
  const m = medir(ctx)
  const ler = (parte) => { if (m[parte] instanceof Error) throw m[parte]; return m[parte] }

  await item('A: 100 compras, 100 cobranças, mesmo com respostas perdidas', 'rode node medir.mjs compras', () => {
    const r = ler('compras')
    if (r.cobrancas > 100) return `foram ${r.cobrancas} cobranças para 100 compras: a repetição de um pedido está sendo tratada como uma compra nova, por você ou pelo provedor`
    return r.terminaram === 100 || `só ${r.terminaram} de 100 compras terminaram: depois de uma cobrança sem resposta, a tentativa seguinte precisa conseguir continuar`
  })
  await item('A: cada compra vira crédito uma vez só', 'a fila pode entregar o mesmo aviso de novo', () => {
    const r = ler('compras')
    return r.creditos === 10_000 || `entraram ${r.creditos} créditos, e deviam ser 10000: ${r.creditos > 10_000 ? 'um aviso repetido está somando de novo' : 'há compra cobrada que não virou crédito'}`
  })
  await item('A: a mesma chave com outro valor é recusada', 'compare o pedido que chegou com o que está guardado nessa chave', () => {
    const r = ler('compras')
    return r.outroValor === 422 || `respondeu ${r.outroValor}, e o combinado é 422`
  })
  await item('A: repetir uma compra pronta devolve a mesma resposta', 'guarde a resposta junto da chave', () => {
    const r = ler('compras')
    if (r.cobrouDeNovo) return `repetir pedidos depois de prontos gerou ${r.cobrouDeNovo} cobrança(s) a mais`
    return (r.repetida === 201 && r.mesmaResposta) || `a compra-2 já estava pronta, e a repetição respondeu ${r.repetida} ${r.mesmaResposta ? '' : 'com um conteúdo diferente do guardado em compras.resposta'}`
  })
  await item('A: dois pedidos iguais ao mesmo tempo cobram uma vez', 'entre olhar se a chave existe e gravar a chave, o outro pedido passa: quem decide é o banco, numa instrução só', () => {
    const r = ler('compras')
    if (r.cobrancasJuntos !== 1) return `os dois pedidos geraram ${r.cobrancasJuntos} cobranças. ${'Entre olhar se a chave existe e gravar a chave, o outro pedido passa: quem decide é o banco, numa instrução só'}`
    return !r.juntos.every((s) => s === 409) || 'os dois receberam 409: ninguém ficou cuidando da compra'
  })
  await item('A: uma compra abandonada no meio pode ser retomada', 'a coluna trabalhando_ate diz até quando a reserva vale', () => {
    const r = ler('compras')
    if (r.abandonada === 409) return 'respondeu 409 para sempre: quem reservou a compra morreu, e a reserva dele continua valendo (veja trabalhando_ate)'
    return (r.abandonada === 201 && r.cobrancasAbandonada === 1) || `respondeu ${r.abandonada}, com ${r.cobrancasAbandonada} cobrança(s)`
  })
  await item('B: as respostas saem na ordem das perguntas', 'rode node medir.mjs conversas', () => {
    const r = ler('conversas')
    const certas = Object.entries(r.ordem).filter(([c, o]) => c.startsWith('conversa-') && o.join() === '1,2,3').length
    if (certas < 20) return `${certas} de 20 conversas em ordem: duas mensagens da mesma conversa estão sendo atendidas ao mesmo tempo`
    const s = (r.ordem['com-soluço'] ?? []).join(', ')
    return s === '1, 2, 3' || `na conversa em que a primeira resposta falhou uma vez, a ordem foi ${s || 'nenhuma'}: enquanto a primeira espera a nova tentativa, as seguintes têm de esperar também`
  })
  await item('B: uma mensagem por vez na conversa, e várias conversas ao mesmo tempo', 'a chave é a conversa, e não a fila inteira', () => {
    const r = ler('conversas')
    if (r.juntasNaConversa > 1) return `até ${r.juntasNaConversa} mensagens da mesma conversa ao mesmo tempo`
    return r.conversasAoMesmoTempo >= 2 || 'só uma conversa por vez: um paciente demorado faz todos esperarem'
  })
  await item('B: a mensagem que nunca dá certo não prende a conversa', 'a fila de mortas recebe uma cópia; o trabalho original continua no lugar dele', () => {
    const r = ler('conversas')
    if (r.travadas.includes('com-veneno')) return 'a conversa com-veneno continua em getBlockedKeys(): a cópia foi para a fila de mortas, e o original falho continua segurando a chave'
    if ((r.ordem['com-veneno'] ?? []).join() !== '2,3') return `depois da mensagem com veneno, foram respondidas: ${(r.ordem['com-veneno'] ?? []).join(', ') || 'nenhuma'}. Deviam ser a 2 e a 3`
    return r.paraOlhar.some((p) => p.conversa === 'com-veneno' && p.mensagem === 1) || 'a mensagem sumiu sem ninguém saber: use anotar()'
  })
}
