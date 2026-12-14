import { emitirBoletim } from './boletim.ts'

export const turma = {
  nome: 'Manhã',
  aulas: 40,
  alunos: [
    { nome: 'Dora Lima', notas: ['7,5', 8, 6.5], faltas: 2 },
    { nome: 'Igor Pires', notas: [5, '6,0', null], faltas: 4, recuperacao: 9 },
    { nome: 'Lia Nunes', notas: [9, 'F', 10], faltas: 11 },
    { nome: 'Rui Prado', notas: [], faltas: 0, status: 'cancelada' },
  ],
}

if (import.meta.main ?? process.argv[1]?.endsWith('exemplo.ts')) process.stdout.write(emitirBoletim(turma))
