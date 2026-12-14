// Mostra por dentro um banco da Farol: versões aplicadas, colunas de cada tabela e as linhas de alunos. Só lê.
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(process.argv[2] ?? '../producao.db', { readOnly: true })
const versoes = banco.prepare('SELECT versao FROM historico ORDER BY versao').all().map((l) => l.versao)
console.log(`versões aplicadas: ${versoes.join(', ')}\n`)
const tabelas = banco.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name <> 'historico' ORDER BY name").all()
for (const { name } of tabelas) {
  const colunas = banco.prepare(`PRAGMA table_info(${name})`).all().map((c) => c.name)
  console.log(`${name.padEnd(11)} ${colunas.join(', ')}`)
}
console.log('\nalunos:')
for (const aluno of banco.prepare('SELECT * FROM alunos ORDER BY id').all()) {
  console.log('  ' + Object.entries(aluno).map(([c, v]) => `${c}=${v}`).join('  '))
}
banco.close()
