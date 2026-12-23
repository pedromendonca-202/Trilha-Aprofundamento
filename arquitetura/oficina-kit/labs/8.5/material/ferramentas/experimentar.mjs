// Usa o Prontinho por fora e mostra o que aconteceu. Rode depois de escrever as suas suspeitas, e de novo depois de cada conserto.
import { usar } from './comum.mjs'
import { conexoes, corrida, demora, repetido, vizinhos } from './sondas.mjs'
await usar(async (amb) => {
  const v = await vizinhos(amb)
  console.log(`1. Pacientes pela API de dados, com o login da clínica 1 (que tem 3): ${v.total} linhas, de ${v.clinicas} clínica(s)`)
  console.log(`   Sem login nenhum, só com a chave pública do painel: ${v.semLogin} linhas`)
  console.log(`   A clínica 1 conseguiu trocar a observação de um paciente da clínica 2? ${v.editouAlheio ? 'sim' : 'não'}`)
  const c = await corrida(amb)
  console.log(`2. Saldo de 5 créditos, 20 pedidos de resumo ao mesmo tempo: ${c.aceitos} aceitos, saldo final ${c.saldo}`)
  console.log(`   Saldo zero, 20 pagamentos de 10 créditos ao mesmo tempo: deveria dar 200, e deu ${c.somou}`)
  const r = await repetido(amb)
  console.log(`3. O mesmo aviso de um pagamento de 10 créditos, entregue 8 vezes: o saldo subiu ${r.somou}`)
  const d = await demora(amb)
  console.log(`4. Um pedido de resumo, com o modelo levando 4 s: a clínica esperou ${(d.ms / 1000).toFixed(1)} s`)
  const n = await conexoes(amb)
  console.log(`5. 20 pedidos de agenda, um depois do outro: ${n.abertas} conexões novas no Postgres`)
})
