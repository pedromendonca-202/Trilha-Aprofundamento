// O que o motor mede no computador do aluno ao corrigir uma entrega. Cada critério vai de 0 a 10.
export type Medida = {
  aluno: string
  aula: string
  testes: number
  clareza: number
  explicacao: number
}
