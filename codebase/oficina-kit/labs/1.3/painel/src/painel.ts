// Painel da Farol: onde a equipe acompanha as turmas.
//
//   node src/painel.ts boletim T1 2026-11-03
//   node src/painel.ts avisos T1 2026-11-03
//   node src/painel.ts certificado a1 T1
//   node src/painel.ts registrar eventos.json
import fs from 'node:fs'
import { avisosDaTurma } from './avisos.ts'
import { boletimDaClasse } from './boletim.ts'
import { certificado } from './certificado.ts'
import { gravarDados, lerDados } from './dados.ts'
import { type Evento, registrarEventos } from './eventos.ts'
import { telaDoBoletim } from './tela.ts'

function principal([comando = '', a = '', b = '']: string[]): string {
  const dados = lerDados()
  switch (comando) {
    case 'boletim':
      return telaDoBoletim(boletimDaClasse(dados, a, b))
    case 'avisos':
      return avisosDaTurma(dados, a, b).join('\n\n') || 'Ninguém para avisar.'
    case 'certificado':
      return certificado(dados, a, b)
    case 'registrar': {
      const registrados = registrarEventos(dados, JSON.parse(fs.readFileSync(a, 'utf8')) as Evento[])
      gravarDados(dados)
      return `${registrados} eventos registrados`
    }
    default:
      throw new Error('Comandos: boletim <turma> <dia>, avisos <turma> <dia>, certificado <aluno> <turma>, registrar <arquivo>')
  }
}

try {
  console.log(principal(process.argv.slice(2)))
} catch (erro) {
  console.error((erro as Error).message)
  process.exitCode = 1
}
