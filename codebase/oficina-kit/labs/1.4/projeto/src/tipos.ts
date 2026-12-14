export type TipoDeEvento = "aula_aberta" | "aula_pausada" | "aula_concluida";

export interface Evento { matricula: string; tipo: TipoDeEvento; aula: string }

export interface Nota { matricula: string; valor: number }

export interface Aluno {
    matricula: string
    nome: string
}

export interface Turma {
  alunos: Aluno[],
  eventos: Evento[],
  notas: Nota[]
}
