import { molde, escapar, barra, dataCurta } from '../utils.js'
import { cursos, progresso } from '../dados/exemplo.js'

export function paginaCurso(busca) {
  const curso = cursos.find((c) => c.id === busca.get('id')) || cursos[0]
  const p = progresso[curso.id]
  return molde(curso.titulo, `<h1>${escapar(curso.titulo)}</h1>${barra(p.feitas, curso.aulas)}<p>Última aula em ${dataCurta(p.ultima)}</p>`)
}
