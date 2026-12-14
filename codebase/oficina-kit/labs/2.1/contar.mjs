// Usado pelo conferir: roda a tela que o aluno escreveu com o banco que conta viagens, para os tamanhos de turma pedidos.
//   node contar.mjs <painel-da-turma.ts do aluno> 12 40 90
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { bancoQueConta, dadosDaFarol } from './material/src/banco.mjs'
import { painelDaTurma as original } from './material/src/painel-da-turma.ts'

const [arquivo, ...tamanhos] = process.argv.slice(2)
const { painelDaTurma } = await import(pathToFileURL(arquivo).href)
const medidas = []
for (const alunos of tamanhos.map(Number)) {
  const dados = dadosDaFarol(alunos)
  const banco = bancoQueConta(dados)
  const tela = await painelDaTurma(banco, 1)
  medidas.push({ alunos, viagensEmFila: banco.viagensEmFila, igual: isDeepStrictEqual(tela, await original(bancoQueConta(dados), 1)) })
}
console.log(JSON.stringify(medidas))
