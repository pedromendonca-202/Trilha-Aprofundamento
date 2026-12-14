// Exporta a turma no formato da planilha antiga. A secretaria importa este arquivo toda sexta.
export function paraPlanilha(turma: any, opcoes: any = {}) {
  const sep: any = opcoes.separador || ';'
  const linhas: any[] = []
  const cabecalho: any = ['matricula', 'nome', 'nota']
  linhas.push(cabecalho.join(sep))
  turma.alunos.forEach((aluno: any) => {
    const nota: any = turma.notas.filter((n: any) => n.matricula === aluno.matricula).pop()
    const linha: any = [aluno.matricula, limpar(aluno.nome, sep), formatar(nota)]
    linhas.push(linha.join(sep))
  })
  return linhas.join('\r\n')
}

function limpar(texto: any, sep: any) { return String(texto).split(sep).join(' ') }

function formatar(nota: any) {
  if (!nota) { return '' }
  return String(nota.valor).replace('.', ',')
}
