// Um processo à parte que mexe no banco como a Farol mexeria. O preparar e o conferir o chamam; o aluno não precisa dele.
//   ator.mjs semear <banco> <pasta-de-migrations>    cria a produção, com quatro alunos
//   ator.mjs cadastrar <pasta-do-codigo> <banco> <nome>    usa o código daquela pasta
//   ator.mjs listar <pasta-do-codigo> <banco>              idem, e devolve os nomes em JSON
//   ator.mjs colunas <banco>                               { tabela: [colunas] } em JSON
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'
import { migrar } from './farol/ferramentas/migrar.mjs'

const [comando, ...resto] = process.argv.slice(2)
const codigo = (pasta) => import(pathToFileURL(path.join(pasta, 'src', 'alunos.ts')).href)

const comandos = {
  semear(arquivo, pasta) {
    const banco = new DatabaseSync(arquivo)
    migrar(banco, pasta)
    const nomes = ['Dora Lima', 'Igor Pires', 'Lia Nunes', 'Rui Prado']
    nomes.forEach((nome, i) => {
      banco.prepare('INSERT INTO alunos (nome, email) VALUES (?, ?)').run(nome, `${nome.split(' ')[0].toLowerCase()}@exemplo.test`)
      banco.prepare('INSERT INTO matriculas (aluno_id, turma) VALUES (?, ?)').run(i + 1, i % 2 ? 'noite' : 'manha')
      banco.prepare('INSERT INTO notas (matricula_id, valor) VALUES (?, ?)').run(i + 1, 6 + i)
    })
    banco.close()
  },
  async cadastrar(pasta, arquivo, nome) {
    const banco = new DatabaseSync(arquivo)
    // Quem arruma o código pode ter renomeado também o campo: os três nomes chegam juntos.
    const email = `${nome.split(' ')[0].toLowerCase()}@exemplo.test`
    ;(await codigo(pasta)).cadastrar(banco, { nome, nome_completo: nome, nomeCompleto: nome, email })
    banco.close()
  },
  async listar(pasta, arquivo) {
    const banco = new DatabaseSync(arquivo)
    const linhas = (await codigo(pasta)).listar(banco)
    console.log(JSON.stringify(linhas.map((l) => l.nome ?? l.nome_completo ?? l.nomeCompleto ?? null)))
    banco.close()
  },
  colunas(arquivo) {
    const banco = new DatabaseSync(arquivo, { readOnly: true })
    const tabelas = banco.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name)
    console.log(JSON.stringify(Object.fromEntries(tabelas.map((t) => [t, banco.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name)]))))
    banco.close()
  },
}

try {
  await comandos[comando](...resto)
} catch (erro) {
  console.error(erro.message)
  process.exitCode = 1
}
