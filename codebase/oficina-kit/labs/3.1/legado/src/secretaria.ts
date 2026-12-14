// O que a secretaria faz com o boletim: lê o CSV e devolve uma linha por aluno. O programa é deles; aqui fica uma cópia.
export function importar(csv: string) {
  return csv.split('\n').slice(1, -2).map((linha, i) => {
    const campos = linha.split(';')
    if (campos.length !== 6) throw new Error(`linha ${i + 2}: esperava 6 campos e vieram ${campos.length}`)
    const [aluno, media, situacao, faltas, certificado] = campos
    return { aluno, media, situacao, faltas: Number(faltas), certificado: certificado === 'sim' }
  })
}
