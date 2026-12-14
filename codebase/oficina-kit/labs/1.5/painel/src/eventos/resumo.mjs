// O progresso não é guardado: é contado a partir dos eventos, toda vez.
export function resumir(eventos, turma) {
  return turma.alunos.map((aluno) => {
    const dele = eventos.filter((e) => e.aluno === aluno.id && e.tipo === 'aula_concluida')
    return { aluno: aluno.nome, concluidas: new Set(dele.map((e) => e.aula)).size, total: turma.aulas }
  })
}
