import { molde, escapar, hoje, situacao } from '../utils.js'
import { textoDoCertificado } from '../certificado/texto.js'
import { codigoDoCertificado } from '../certificado/codigo.js'
import { turma } from '../dados/exemplo.js'

export function paginaCertificado(busca) {
  const aluno = turma.alunos.find((a) => a.id === busca.get('aluno')) || turma.alunos[0]
  if (situacao(aluno.notas) !== 'aprovado') return molde('Certificado', '<p>Ainda não há certificado.</p>')
  return molde('Certificado', `<p>${escapar(textoDoCertificado(aluno.nome, turma.nome, hoje()))}</p><code>${codigoDoCertificado(aluno.id, turma.id)}</code>`)
}
