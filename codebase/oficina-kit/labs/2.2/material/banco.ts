// O banco da Farol, em memória: começa vazio toda vez que você roda.

export type EntregaGravada = {
  aluno: string
  aula: string
  testes: number
  clareza: number
  nota: number
}

export type Separado = { texto: string; motivo: string }

export const banco = {
  entregas: [] as EntregaGravada[],
  separados: [] as Separado[],
}
