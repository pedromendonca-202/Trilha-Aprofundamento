// O programa que está no ar, pelo terminal: node src/farol.ts <banco> alunos | cadastrar "Nome" email
import { DatabaseSync } from 'node:sqlite'
import { cadastrar, listar } from './alunos.ts'

const [arquivo, comando, nome, email] = process.argv.slice(2)
const banco = new DatabaseSync(arquivo)
try {
  if (comando === 'cadastrar') {
    cadastrar(banco, { nome, email })
    console.log(`cadastrado: ${nome}`)
  } else {
    for (const aluno of listar(banco)) console.log(`${aluno.id}  ${aluno.nome}  <${aluno.email}>`)
  }
} catch (erro) {
  console.error(`ERRO no ar: ${(erro as Error).message}`)
  process.exitCode = 1
} finally {
  banco.close()
}
