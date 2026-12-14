// Dados de exemplo para rodar na sua máquina. Nunca aponta para os dados de verdade.
import fs from 'node:fs'

const eventos = []
for (const [aluno, feitas] of [['a1', 9], ['a2', 4], ['a3', 12]]) {
  for (let aula = 1; aula <= feitas; aula++) {
    eventos.push({ id: `${aluno}-${aula}`, tipo: 'aula_concluida', aluno, aula, quando: `2026-05-${String(aula + 3).padStart(2, '0')}T13:00:00Z` })
  }
}
// O motor reenviou estes dois: a contagem não pode mudar.
eventos.push(eventos[0], eventos[5])

fs.mkdirSync('dados', { recursive: true })
fs.writeFileSync('dados/eventos.jsonl', eventos.map((e) => JSON.stringify(e)).join('\n') + '\n')
console.log(`dados/eventos.jsonl: ${eventos.length} linhas`)
