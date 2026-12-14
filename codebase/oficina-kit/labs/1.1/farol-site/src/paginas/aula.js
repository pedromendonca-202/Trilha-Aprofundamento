import { molde, duracao, montarEvento } from '../utils.js'

export function paginaAula(busca) {
  const aula = busca.get('id') || '1'
  const evento = montarEvento('aula_aberta', { aula })
  return molde(`Aula ${aula}`, `<h1>Aula ${aula}</h1><p>${duracao(1500)}</p><script type="application/json">${JSON.stringify(evento)}</script>`)
}
