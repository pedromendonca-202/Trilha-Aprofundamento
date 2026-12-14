import fs from 'node:fs'
import { contarEventos } from "./progresso/contar.ts"
import { paraPlanilha } from './legado/planilha.ts'
import { situacao, ultimaNota } from "./notas/situacao.ts"
import type { Turma } from './tipos.ts'

const [nome = 'turma-a', formato] = process.argv.slice(2)
const arquivo = new URL(`../dados/${nome}.json`, import.meta.url)
const turma: Turma = JSON.parse(fs.readFileSync(arquivo, 'utf8'))

if (formato === 'planilha') {
      console.log(paraPlanilha(turma))
} else {
  for (const aluno of turma.alunos) {
    const { concluidas } = contarEventos(turma.eventos.filter(e => e.matricula === aluno.matricula))
    const nota = ultimaNota(turma.notas.filter(n => n.matricula === aluno.matricula))
    console.log(`${aluno.nome}: ${concluidas} aulas, nota ${nota}, ${situacao(nota)}`)
  }
}
