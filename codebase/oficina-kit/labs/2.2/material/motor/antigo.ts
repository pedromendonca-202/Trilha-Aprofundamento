// NÃO MUDE ESTE ARQUIVO.
// É o motor que já está instalado no computador dos alunos. Esta cópia serve só para simular o que ele envia;
// mexer aqui não muda nada na máquina de ninguém.
import type { Medida } from './medida.ts'

export function montarEntrega(m: Medida): string {
  const nota = Math.round((m.testes * 0.7 + m.clareza * 0.3) * 10) / 10
  return JSON.stringify({ tipo: 'entrega', aluno: m.aluno, aula: m.aula, testes: m.testes, clareza: m.clareza, nota })
}
