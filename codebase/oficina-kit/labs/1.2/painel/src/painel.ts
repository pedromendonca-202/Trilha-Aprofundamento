// Painel da Farol: onde a equipe acompanha as turmas.
//
//   node src/painel.ts tela T1                    a tela da turma, em HTML
//   node src/painel.ts csv T1                     a planilha que a secretaria abre
//   node src/painel.ts certificado a1 T1          o certificado, para quem foi aprovado
//   node src/painel.ts avisos T1 2026-09-21       lembra quem parou de estudar
//   node src/painel.ts registrar eventos.json     guarda o que o motor mandou
import fs from 'node:fs'
import path from 'node:path'

// ---------- Tipos ----------

type Aluno = { id: string; nome: string; email: string }
type Aula = { id: string; titulo: string }
type Atividade = { id: string; titulo: string; peso: number }
type Curso = { id: string; titulo: string; horas: number; aulas: Aula[]; atividades: Atividade[] }
type Turma = { id: string; nome: string; cursoId: string; inicio: string }
type Matricula = { id: string; alunoId: string; turmaId: string }
type Progresso = { matriculaId: string; aulaId: string; vistaEm: string }
type Nota = { matriculaId: string; atividadeId: string; valor: number }
type Aviso = { matriculaId: string; dia: string }
type Dados = {
  alunos: Aluno[]
  cursos: Curso[]
  turmas: Turma[]
  matriculas: Matricula[]
  progresso: Progresso[]
  notas: Nota[]
  avisos: Aviso[]
}
type Linha = { alunoId: string; nome: string; nota: string; presenca: string; situacao: string; cor: string }

// ---------- Utilidades ----------

function achar<T extends { id: string }>(lista: T[], id: string, oQue: string): T {
  const item = lista.find((i) => i.id === id)
  if (!item) throw new Error(`Não existe ${oQue} com o código ${id}`)
  return item
}

function escapar(texto: string): string {
  return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000)
}

function dataBr(dia: string): string {
  const [ano, mes, diaDoMes] = dia.split('-')
  return `${diaDoMes}/${mes}/${ano}`
}

function primeiroNome(nome: string): string {
  return nome.split(' ')[0] ?? nome
}

// ---------- Arquivo de dados ----------

const ARQUIVO = process.env.FAROL_DADOS || path.join(import.meta.dirname, '..', 'dados', 'farol.json')

function lerDados(): Dados {
  if (!fs.existsSync(ARQUIVO)) throw new Error(`Não achei o arquivo de dados em ${ARQUIVO}`)
  return JSON.parse(fs.readFileSync(ARQUIVO, 'utf8')) as Dados
}

function gravarDados(dados: Dados): void {
  // Grava ao lado e troca no fim: se a energia cair no meio, o arquivo antigo continua inteiro.
  fs.writeFileSync(`${ARQUIVO}.novo`, `${JSON.stringify(dados, null, 2)}\n`)
  fs.renameSync(`${ARQUIVO}.novo`, ARQUIVO)
}

// ---------- Página ----------

function pagina(titulo: string, corpo: string): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${escapar(titulo)} | Farol</title>
<style>
  :root { --papel: #fbfaf7; --tinta: #1d2433; --linha: #d9d5cb; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--papel); color: var(--tinta); font: 16px/1.5 system-ui, sans-serif; }
  header { padding: 24px 32px; border-bottom: 1px solid var(--linha); }
  header h1 { margin: 0; font-size: 22px; }
  header p { margin: 4px 0 0; font-size: 14px; opacity: 0.7; }
  main { max-width: 960px; margin: 0 auto; padding: 32px; }
  table { width: 100%; border-collapse: collapse; }
  caption { text-align: left; font-size: 14px; padding-bottom: 12px; opacity: 0.7; }
  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--linha); }
  th { font-size: 13px; font-weight: 600; }
  td.nota, td.presenca { text-align: right; font-variant-numeric: tabular-nums; }
  .verde { color: #0a7a3d; font-weight: 600; }
  .cinza { color: #6b6f7a; }
  .vazia { padding: 48px 0; text-align: center; opacity: 0.7; }
  footer { padding: 24px 32px; font-size: 13px; opacity: 0.6; }
  @media (max-width: 600px) {
    main { padding: 16px; }
    th, td { padding: 8px 6px; }
  }
  @media print {
    header, footer { display: none; }
    body { background: #fff; }
  }
</style>
</head>
<body>
<header><h1>${escapar(titulo)}</h1><p>Painel da equipe</p></header>
<main>
${corpo}
</main>
<footer>Farol, uso interno</footer>
</body>
</html>`
}

// ---------- Tela da turma ----------

function linhasDaTurma(dados: Dados, turmaId: string): Linha[] {
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.cursoId, 'curso')
  const linhas: Linha[] = []
  for (const matricula of dados.matriculas.filter((m) => m.turmaId === turmaId)) {
    const aluno = achar(dados.alunos, matricula.alunoId, 'aluno')
    let soma = 0
    let pesos = 0
    for (const atividade of curso.atividades) {
      const entregue = dados.notas.find((n) => n.matriculaId === matricula.id && n.atividadeId === atividade.id)
      soma += (entregue?.valor ?? 0) * atividade.peso
      pesos += atividade.peso
    }
    const media = pesos === 0 ? 0 : soma / pesos
    const vistas = new Set(dados.progresso.filter((p) => p.matriculaId === matricula.id).map((p) => p.aulaId))
    const presenca = curso.aulas.length === 0 ? 0 : (vistas.size / curso.aulas.length) * 100
    const situacao = media >= 7 && presenca >= 75 ? 'Aprovado' : 'Em andamento'
    const cor = situacao === 'Aprovado' ? 'verde' : 'cinza'
    const nota = media.toFixed(1)
    linhas.push({ alunoId: aluno.id, nome: aluno.nome, nota, presenca: `${Math.round(presenca)}%`, situacao, cor })
  }
  return linhas.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

function telaDaTurma(dados: Dados, turmaId: string): string {
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.cursoId, 'curso')
  const linhas = linhasDaTurma(dados, turmaId)
  if (linhas.length === 0) return pagina(turma.nome, '<p class="vazia">Ninguém matriculado ainda.</p>')
  const corpo = linhas.map(
    (l) => `<tr><td>${escapar(l.nome)}</td><td class="nota">${l.nota}</td><td class="presenca">${l.presenca}</td><td class="${l.cor}">${l.situacao}</td></tr>`,
  )
  return pagina(
    turma.nome,
    `<table>
<caption>${escapar(curso.titulo)}, desde ${dataBr(turma.inicio)}</caption>
<thead><tr><th>Aluno</th><th>Nota</th><th>Presença</th><th>Situação</th></tr></thead>
<tbody>
${corpo.join('\n')}
</tbody>
</table>`,
  )
}

// ---------- Planilha ----------

function csvDaTurma(dados: Dados, turmaId: string): string {
  const linhas = linhasDaTurma(dados, turmaId)
  return ['aluno,nota,presenca,situacao', ...linhas.map((l) => `"${l.nome.replaceAll('"', '""')}",${l.nota},${l.presenca},${l.situacao}`)].join('\n')
}

// ---------- Certificado ----------

function certificado(dados: Dados, alunoId: string, turmaId: string): string {
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.cursoId, 'curso')
  const linha = linhasDaTurma(dados, turmaId).find((l) => l.alunoId === alunoId)
  if (!linha) throw new Error(`O aluno ${alunoId} não está na turma ${turmaId}`)
  if (linha.cor !== 'verde') throw new Error(`${linha.nome} ainda não pode receber o certificado (situação: ${linha.situacao})`)
  return [
    'CERTIFICADO',
    '',
    `A Farol certifica que ${linha.nome} concluiu o curso ${curso.titulo},`,
    `com ${curso.horas} horas, na ${turma.nome}, com nota final ${linha.nota}.`,
  ].join('\n')
}

// ---------- Avisos ----------

function avisosDaTurma(dados: Dados, turmaId: string, hoje: string): string[] {
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.cursoId, 'curso')
  const textos: string[] = []
  for (const matricula of dados.matriculas.filter((m) => m.turmaId === turmaId)) {
    const aluno = achar(dados.alunos, matricula.alunoId, 'aluno')
    const vistas = dados.progresso.filter((p) => p.matriculaId === matricula.id)
    if (new Set(vistas.map((p) => p.aulaId)).size === curso.aulas.length) continue
    const ultima = vistas.map((p) => p.vistaEm).sort().at(-1) ?? turma.inicio
    const parado = diasEntre(ultima, hoje)
    if (parado < 7) continue
    const avisadoHa = dados.avisos.filter((a) => a.matriculaId === matricula.id).map((a) => diasEntre(a.dia, hoje))
    if (avisadoHa.some((dias) => dias < 7)) continue
    const proxima = curso.aulas.find((aula) => !vistas.some((p) => p.aulaId === aula.id))
    textos.push(
      [
        `Para: ${aluno.email}`,
        `Assunto: ${primeiroNome(aluno.nome)}, a próxima aula está esperando`,
        `Faz ${parado} dias que você não abre o curso. A próxima é "${proxima?.titulo}".`,
      ].join('\n'),
    )
    dados.avisos.push({ matriculaId: matricula.id, dia: hoje })
  }
  return textos
}

// ---------- Eventos do motor ----------

type Evento = { tipo: string; aluno: string; turma: string; aula: string; quando: string }

function registrarEventos(dados: Dados, eventos: Evento[]): { novos: number; repetidos: number; ignorados: number } {
  const conta = { novos: 0, repetidos: 0, ignorados: 0 }
  for (const evento of eventos) {
    const matricula = dados.matriculas.find((m) => m.alunoId === evento.aluno && m.turmaId === evento.turma)
    if (evento.tipo !== 'aula_vista' || !matricula) {
      conta.ignorados++
      continue
    }
    // O motor reenvia tudo quando a internet do aluno volta. Vale a primeira vez que a aula foi vista.
    if (dados.progresso.some((p) => p.matriculaId === matricula.id && p.aulaId === evento.aula)) {
      conta.repetidos++
      continue
    }
    dados.progresso.push({ matriculaId: matricula.id, aulaId: evento.aula, vistaEm: evento.quando.slice(0, 10) })
    conta.novos++
  }
  return conta
}

// ---------- Comandos ----------

function principal(argumentos: string[]): string {
  const [comando = '', a = '', b = ''] = argumentos
  const dados = lerDados()
  switch (comando) {
    case 'tela':
      return telaDaTurma(dados, a)
    case 'csv':
      return csvDaTurma(dados, a)
    case 'certificado':
      return certificado(dados, a, b)
    case 'avisos': {
      const textos = avisosDaTurma(dados, a, b)
      gravarDados(dados)
      return textos.length === 0 ? 'Ninguém para avisar.' : textos.join('\n\n')
    }
    case 'registrar': {
      const conta = registrarEventos(dados, JSON.parse(fs.readFileSync(a, 'utf8')) as Evento[])
      gravarDados(dados)
      return `${conta.novos} novos, ${conta.repetidos} repetidos, ${conta.ignorados} ignorados`
    }
    default:
      throw new Error('Comandos: tela <turma>, csv <turma>, certificado <aluno> <turma>, avisos <turma> <dia>, registrar <arquivo>')
  }
}

try {
  console.log(principal(process.argv.slice(2)))
} catch (erro) {
  console.error((erro as Error).message)
  process.exitCode = 1
}
