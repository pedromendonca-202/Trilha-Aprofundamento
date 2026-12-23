// Não mexa. A história do laboratório: um pedido, uma queda durante a espera, dois cliques em aprovar e uma queda no pior
// momento. Rode com: node ver.mjs
import { subirMundo, subirServidor, pedir, ver, decidirPelaTela, esperar, dormir } from './mundo.mjs'

const mundo = await subirMundo()
let servidor
const linha = (rotulo, valor) => console.log(`  ${rotulo.padEnd(46, '.')} ${valor}`)
try {
  console.log('1. O paciente pede o reembolso (pedido p1)')
  servidor = await subirServidor()
  await pedir('p1')
  const antes = await esperar('p1', 'aguardando')
  linha('situação', antes?.estado)
  linha('proposta', antes?.proposta ? `devolver R$ ${antes.proposta.valor}` : 'nenhuma')
  linha('perguntas ao modelo até aqui', mundo.perguntas.length)

  console.log('\n2. O servidor cai enquanto espera, e volta')
  await servidor.matar()
  servidor = await subirServidor()
  await dormir(2500)
  const depois = await ver('p1')
  linha('situação', depois.corpo?.estado ?? depois.corpo?.motivo)
  linha('proposta', depois.corpo?.proposta ? `devolver R$ ${depois.corpo.proposta.valor}` : 'nenhuma')

  console.log('\n3. A Lúcia clica em aprovar duas vezes')
  if (depois.corpo?.estado !== 'aguardando') { console.log('  (o p1 se perdeu; seguimos com um pedido novo, o p2)'); await pedir('p2'); await esperar('p2', 'aguardando') }
  const id = depois.corpo?.estado === 'aguardando' ? 'p1' : 'p2'
  await Promise.all([decidirPelaTela(id, 'aprovar', 'lucia'), decidirPelaTela(id, 'aprovar', 'lucia')])
  linha('situação', (await esperar(id, 'concluido'))?.estado)
  linha(`reembolsos do ${id}`, mundo.reembolsosDe(id).map((r) => `R$ ${r.valor}`).join(' + ') || 'nenhum')

  console.log('\n4. Outro pedido (p3): o servidor cai DEPOIS de o dinheiro sair e ANTES de a resposta chegar')
  await pedir('p3')
  await esperar('p3', 'aguardando')
  mundo.contas.demoraMs = 1500
  decidirPelaTela('p3', 'aprovar', 'lucia')
  for (let i = 0; i < 100 && !mundo.reembolsosDe('p3').length; i++) await dormir(50)
  await servidor.matar()
  servidor = await subirServidor()
  linha('situação', (await esperar('p3', 'concluido', 8))?.estado ?? 'não conheço esse pedido')
  linha('reembolsos do p3', mundo.reembolsosDe('p3').map((r) => `R$ ${r.valor}`).join(' + ') || 'nenhum')

  console.log('\nContas do fim')
  linha('perguntas ao modelo', mundo.perguntas.length)
  linha('  delas, repetidas (pagas de novo)', mundo.perguntas.filter((p) => p.repetida).length)
  for (const p of [id, 'p3']) {
    const t = await mundo.auditoria(p)
    linha(`auditoria do ${p}`, t.map((e) => `${e.evento} (${e.por})`).join(', ') || 'vazia')
  }
} finally {
  await servidor?.matar()
  await mundo.parar()
}
process.exit(0)
