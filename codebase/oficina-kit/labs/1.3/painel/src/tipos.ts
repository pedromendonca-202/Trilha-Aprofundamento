// O formato de dados/farol.json. Os campos têm o nome das colunas do banco.
export type Estudante = { id: string; nome: string; email: string }
export type Licao = { id: string; titulo: string }
export type Atividade = { id: string; titulo: string; publicada_em: string }
export type Curso = { id: string; titulo: string; horas: number; aulas: Licao[]; atividades: Atividade[] }
export type Turma = { id: string; nome: string; curso_id: string; inicio: string }
export type Matricula = { id: string; aluno_id: string; turma_id: string }
export type Progresso = { matricula_id: string; aula_id: string; percentual: number; vista_em: string }
export type Entrega = { matricula_id: string; atividade_id: string; entregue_em: string }

export type Dados = {
  alunos: Estudante[]
  cursos: Curso[]
  turmas: Turma[]
  matriculas: Matricula[]
  progresso: Progresso[]
  entregas: Entrega[]
}
