// O banco de mentira da Farol. Não mexa neste arquivo: o exercício está em painel-da-turma.ts.
// consultar('progresso', { aluno: 7 })         linhas em que aluno é 7
// consultar('progresso', { aluno: [7, 8] })    linhas em que aluno é 7 ou 8, numa consulta só
// Cada consulta é uma viagem de ida e volta até a cidade do banco.
import { setImmediate as vez } from 'node:timers/promises'

// Uma turma com tantos alunos, sempre igual para o mesmo número.
export function dadosDaFarol(quantos) {
  const turmas = [{ id: 1, nome: 'Turma da noite', curso: 'logica' }, { id: 2, nome: 'Turma da manhã', curso: 'redes' }]
  const aulas = []
  for (let n = 1; n <= 8; n++) aulas.push({ id: `logica-${n}`, curso: 'logica' }, { id: `redes-${n}`, curso: 'redes' })
  const alunos = []
  const matriculas = []
  const progresso = []
  for (let i = 1; i <= quantos; i++) {
    alunos.unshift({ id: i, nome: `Aluno ${String(i).padStart(2, '0')}` })
    matriculas.push({ turma: 1, aluno: i })
    for (let n = 1; n <= (i * 3) % 8; n++) progresso.push({ aluno: i, aula: `logica-${n}`, situacao: n % 4 === 0 ? 'iniciada' : 'concluida' })
    // Quem também faz o outro curso: estas aulas não contam nesta turma.
    if (i % 3 === 0) progresso.push({ aluno: i, aula: 'redes-1', situacao: 'concluida' })
  }
  alunos.push({ id: 999, nome: 'Aluno de outra turma' })
  matriculas.push({ turma: 2, aluno: 999 })
  progresso.push({ aluno: 999, aula: 'logica-1', situacao: 'concluida' })
  return { turmas, aulas, alunos, matriculas, progresso }
}

function procurar(dados, tabela, filtros) {
  if (!dados[tabela]) throw new Error(`a tabela "${tabela}" não existe; as que existem: ${Object.keys(dados).join(', ')}`)
  return dados[tabela]
    .filter((linha) => Object.entries(filtros).every(([campo, v]) => (Array.isArray(v) ? v.includes(linha[campo]) : linha[campo] === v)))
    .map((linha) => ({ ...linha }))
}

// Espera de verdade o tempo da viagem.
export function bancoDistante(dados, ms) {
  const banco = {
    consultas: 0,
    async consultar(tabela, filtros = {}) {
      banco.consultas++
      const chegada = performance.now() + ms
      while (performance.now() < chegada) await vez()
      return procurar(dados, tabela, filtros)
    },
  }
  return banco
}

// Não espera: conta. Consultas pedidas juntas viajam juntas e valem uma viagem em fila.
export function bancoQueConta(dados) {
  const naEstrada = []
  const banco = {
    consultas: 0,
    viagensEmFila: 0,
    consultar(tabela, filtros = {}) {
      banco.consultas++
      if (!naEstrada.length) {
        setImmediate(() => {
          banco.viagensEmFila++
          for (const chegar of naEstrada.splice(0)) chegar()
        })
      }
      return new Promise((certo, errado) => naEstrada.push(() => {
        try { certo(procurar(dados, tabela, filtros)) } catch (e) { errado(e) }
      }))
    },
  }
  return banco
}
