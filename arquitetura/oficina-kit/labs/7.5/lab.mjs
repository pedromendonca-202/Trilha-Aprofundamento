import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'Reembolso com aprovação'

export function preparar(ctx) {
  ctx.copiar('material')
}

const NAO_MEXA = ['pecas.mjs', 'servidor.mjs', 'mundo.mjs', 'ver.mjs']
const lf = (t) => t?.replaceAll('\r\n', '\n').trim()

export async function conferir(ctx) {
  const { item } = ctx
  const mudados = NAO_MEXA.filter((f) => lf(ctx.ler(f)) !== lf(fs.readFileSync(path.join(ctx.origem, 'material', f), 'utf8')))
  await item('os arquivos "não mexa" estão como vieram', '', () => !mudados.length || `mudaram: ${mudados.join(', ')}. Copie de volta de ${path.join(ctx.origem, 'material')}: a conferência depende deles`)
  if (mudados.length) return

  const { subirMundo, subirServidor, pedir, ver, decidirPelaTela, esperar, dormir } = await ctx.importar('mundo.mjs')
  const mundo = await subirMundo('conferencia')
  let servidor
  const religar = async (env) => { await servidor?.matar(); servidor = await subirServidor(env) }
  const valores = (id) => mundo.reembolsosDe(id).map((r) => `R$ ${r.valor}`).join(' + ') || 'nenhum'
  try {
    let erro
    try { await religar() } catch (e) { erro = e.message }
    await item('o servidor sobe', '', () => !erro || erro)
    if (erro) return

    await Promise.all([pedir('c1'), pedir('c1')])
    const antes = await esperar('c1', 'aguardando')
    const perguntas = () => mundo.perguntas.filter((p) => p.pedido === 'c1')
    await item('o reembolso para e espera uma pessoa', 'a situação tem de chegar a "aguardando", com a proposta à vista, e nenhum dinheiro pode ter saído', () =>
      antes?.estado === 'aguardando' && antes.proposta?.valor === 180 && !mundo.reembolsosDe('c1').length)
    await dormir(400)
    await item('a mesma mensagem entregue duas vezes vira um atendimento só', 'o id do pedido pode ser o id do fluxo: começar de novo com o mesmo id não começa outro', () =>
      perguntas().length === 2 || `o modelo recebeu ${perguntas().length} perguntas para um pedido só; eram 2`)

    await religar()
    const depois = await esperar('c1', 'aguardando')
    await item('depois da queda, o pedido ainda espera, com a mesma proposta', 'o que estava só na memória do processo morreu com ele: a espera precisa morar no banco', () =>
      (depois?.estado === 'aguardando' && depois.proposta?.valor === 180) || `depois de religar, a situação do pedido é ${JSON.stringify(depois)}`)
    await dormir(800)

    await Promise.all([decidirPelaTela('c1', 'aprovar', 'lucia'), decidirPelaTela('c1', 'aprovar', 'rafa')])
    const fim = await esperar('c1', 'concluido')
    await item('dois cliques em aprovar, um reembolso, no valor aprovado', 'quem devolve o dinheiro é o fluxo, uma vez, com a proposta que a pessoa viu; o clique só avisa', () =>
      (fim?.estado === 'concluido' && mundo.reembolsosDe('c1').length === 1 && mundo.reembolsosDe('c1')[0].valor === 180) || `situação: ${fim?.estado}; reembolsos: ${valores('c1')}`)
    await item('nenhuma pergunta ao modelo e nenhuma consulta foram refeitas depois da queda', 'cada ida ao modelo e à agenda precisa ser um passo gravado; o que ficou fora de um passo roda de novo quando o fluxo é retomado', () => {
      const repetidas = perguntas().filter((p) => p.repetida).length
      const consultas = mundo.contas.consultas.filter((x) => x === 'ag-c1').length
      return (perguntas().length > 2 && repetidas === 0 && consultas === 1) || `perguntas repetidas: ${repetidas}; consultas à agenda: ${consultas} (era 1)`
    })

    await pedir('c2')
    await esperar('c2', 'aguardando')
    mundo.contas.demoraMs = 1500
    const clique = decidirPelaTela('c2', 'aprovar', 'lucia')
    for (let i = 0; i < 160 && !mundo.reembolsosDe('c2').length; i++) await dormir(50)
    await servidor.matar()
    await clique
    mundo.contas.demoraMs = 0
    await religar()
    const c2 = await esperar('c2', 'concluido')
    await item('queda entre o dinheiro sair e a resposta chegar: um reembolso só, e o fluxo termina', 'o passo interrompido roda de novo. Quem impede o segundo reembolso é a chave de idempotência, e ela tem de ser a mesma nas duas vezes', () =>
      (c2?.estado === 'concluido' && mundo.reembolsosDe('c2').length === 1) || `situação: ${c2?.estado ?? 'pedido perdido'}; reembolsos: ${valores('c2')}`)

    await pedir('c3')
    await esperar('c3', 'aguardando')
    await decidirPelaTela('c3', 'recusar', 'lucia')
    const c3 = await esperar('c3', 'recusado')
    await item('recusa não devolve dinheiro e fica registrada', 'a situação tem de terminar em "recusado"', () => (c3?.estado === 'recusado' && !mundo.reembolsosDe('c3').length) || `situação: ${c3?.estado}; reembolsos: ${valores('c3')}`)

    const trilha = await mundo.auditoria('c1')
    const de = (evento, t = trilha) => t.find((e) => e.evento === evento)
    const recusa = de('decisao', await mundo.auditoria('c3'))
    await item('a auditoria conta a história: proposta, quem decidiu e o resultado', 'use auditar() para os três eventos, dentro de passos; na decisão, `por` é a pessoa', () => {
      if (!trilha.length) return 'a auditoria do pedido está vazia'
      return (JSON.stringify(de('proposta')?.dados ?? '').includes('180') && ['lucia', 'rafa'].includes(de('decisao')?.por) && Boolean(de('resultado')) && recusa?.por === 'lucia')
        || `encontrei: ${trilha.map((e) => `${e.evento} por ${e.por}`).join(', ')}${recusa ? '' : '; e a recusa do outro pedido não está lá'}`
    })

    await religar({ PRAZO_S: '2' })
    await pedir('c4')
    const c4 = await esperar('c4', 'expirado')
    await decidirPelaTela('c4', 'aprovar', 'lucia')
    await dormir(1200)
    await item('ninguém respondeu no prazo: a proposta expira sem devolver, e aprovar depois não vale', 'dê um prazo à espera (PRAZO_S, de pecas.mjs) e trate a falta de resposta como "não"', () =>
      (c4?.estado === 'expirado' && !mundo.reembolsosDe('c4').length) || `situação: ${c4?.estado}; reembolsos: ${valores('c4')}`)
  } finally {
    await servidor?.matar()
    await mundo.parar()
  }
}
