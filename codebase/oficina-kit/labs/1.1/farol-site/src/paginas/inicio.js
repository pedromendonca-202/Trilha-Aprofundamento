import { molde, escapar, porcentagem } from '../utils.js'
import { cursos, progresso } from '../dados/exemplo.js'

export function paginaInicio() {
  const itens = cursos.map((c) => `<li><a href="/curso?id=${c.id}">${escapar(c.titulo)}</a> ${porcentagem(progresso[c.id].feitas, c.aulas)}</li>`)
  return molde('Farol', `<h1>Seus cursos</h1><ul>${itens.join('')}</ul>`)
}
