// NÃO MEXA. A produção do Agendê em miniatura. Deixe rodando numa janela: node producao.mjs
// Começa do zero toda vez. Ctrl+C encerra; ela para sozinha depois de 15 minutos.
import path from 'node:path'
import { iniciarProducao, escrever, contar, agora } from './nao-mexa/cenario.mjs'

const dados = path.join(import.meta.dirname, '.dados', 'aula')
const banco = await iniciarProducao({ dados, porta: 4579 })
console.log('Produção de pé na porta 4579, com backup base feito e WAL indo para .dados/aula/wal')
const escrita = escrever(banco, dados)
const fim = Date.now() + 15 * 60_000
while (Date.now() < fim) {
  await new Promise((ok) => setTimeout(ok, 5000))
  const c = await contar(banco)
  console.log(`${agora()}  agendamentos: ${Object.values(c).map((x) => `${x.clinica} ${x.agendamentos}`).join(' | ')}`)
}
await escrita.parar()
await banco.parar()
console.log('Quinze minutos: encerrei. Para recomeçar, rode de novo.')
process.exit()
