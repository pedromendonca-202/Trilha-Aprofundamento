// A tela em que a equipe vê quanto cada aluno da turma já concluiu.
type Filtros = Record<string, unknown>
type Banco = { consultar: (tabela: string, filtros?: Filtros) => Promise<any[]> }

export type PainelDaTurma = {
  turma: string
  aulasDoCurso: number
  linhas: { nome: string; concluidas: number }[]
}

export async function painelDaTurma(banco: Banco, turmaId: number): Promise<PainelDaTurma> {
  const [turma] = await banco.consultar('turmas', { id: turmaId })
  const aulas = await banco.consultar('aulas', { curso: turma.curso })
  const matriculas = await banco.consultar('matriculas', { turma: turmaId })
  const doCurso = new Set(aulas.map((a) => a.id))

  const linhas: PainelDaTurma['linhas'] = []
  for (const matricula of matriculas) {
    const [aluno] = await banco.consultar('alunos', { id: matricula.aluno })
    const progresso = await banco.consultar('progresso', { aluno: matricula.aluno })
    const concluidas = progresso.filter((p) => p.situacao === 'concluida' && doCurso.has(p.aula)).length
    linhas.push({ nome: aluno.nome, concluidas })
  }
  return { turma: turma.nome, aulasDoCurso: aulas.length, linhas }
}
