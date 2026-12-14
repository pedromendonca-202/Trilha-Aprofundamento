// A Bia roda à mão no dia 1º, para mandar à secretaria:
//   node scripts/fechar-mes.mjs T1 2026-11-03
import { lerDados } from '../src/dados.ts'
import { planilhaDosEstudantes } from '../src/secretaria.ts'

const [turma, dia] = process.argv.slice(2)
console.log(planilhaDosEstudantes(lerDados(), turma, dia))
