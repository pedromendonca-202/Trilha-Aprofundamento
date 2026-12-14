// O motor que sai na próxima versão. Este você pode mudar.
import type { Medida } from './medida.ts'

export function montarEntrega(m: Medida): string {
  const nota = Math.round((m.testes * 0.7 + m.clareza * 0.3) * 10) / 10
  return JSON.stringify({ tipo: 'entrega', aluno: m.aluno, aula: m.aula, testes: m.testes, clareza: m.clareza, nota })
}
