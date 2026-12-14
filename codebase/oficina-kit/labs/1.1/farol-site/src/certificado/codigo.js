import crypto from 'node:crypto'

export function codigoDoCertificado(aluno, turma) {
  const chave = process.env.FAROL_CHAVE_CERTIFICADO || 'exemplo'
  return crypto.createHmac('sha256', chave).update(`${turma}:${aluno}`).digest('hex').slice(0, 12)
}
