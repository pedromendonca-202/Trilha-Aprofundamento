import { codigoDoCertificado } from './codigo.js'

// o codigo muda se a chave mudar. ja aconteceu uma vez
export function certificadoVale(codigo, aluno, turma) {
  return codigo === codigoDoCertificado(aluno, turma)
}
