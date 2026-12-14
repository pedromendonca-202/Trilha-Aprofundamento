// boletim da turma
export function emitirBoletim(t: any, o: any = {}) {
  let s = 'aluno;media;situacao;faltas;certificado;\n'
  let ap = 0
  let q = 0
  let tot = 0
  const l = t.alunos.slice()
  l.sort((a: any, b: any) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0))
  for (let i = 0; i < l.length; i++) {
    const a = l[i]
    if (a.status == 'cancelada') {
      if (!o.comCanceladas) {
        continue
      } else {
        s += a.nome.trim() + ';;Cancelada;;nao;\n'
        continue
      }
    }
    let m = 0
    let n = 0
    for (let j = 0; j < a.notas.length; j++) {
      let v = a.notas[j]
      if (v === null || v === undefined || v === '') continue
      if (typeof v == 'string') {
        v = parseFloat(v.replace(',', '.'))
        if (isNaN(v)) v = 0 // F = faltou na prova
      }
      m = m + v
      n++
    }
    if (n > 0) {
      m = m / n
      m = Math.floor(m * 10) / 10
      if (m >= 5 && m < 7) {
        if (a.recuperacao !== null && a.recuperacao !== undefined && a.recuperacao !== '') {
          let r = a.recuperacao
          if (typeof r == 'string') {
            r = parseFloat(r.replace(',', '.'))
            if (isNaN(r)) r = 0
          }
          m = (m + r) / 2
          m = Math.floor(m * 10) / 10
        }
      }
      tot = tot + m
      q++
    }
    let st = ''
    let cert = 'nao'
    if (n == 0) {
      st = 'Sem nota'
    } else {
      if ((a.faltas || 0) / t.aulas > 0.25) {
        st = 'Reprovado por falta'
      } else {
        if (m >= 7) {
          st = 'Aprovado'
          if (!a.pendencia) {
            cert = 'sim'
          }
        } else {
          if (m >= 5 && (a.recuperacao === null || a.recuperacao === undefined || a.recuperacao === '')) {
            st = 'Recuperacao'
          } else {
            st = 'Reprovado'
          }
        }
      }
    }
    if (n > 0 && m > 6.9 && !((a.faltas || 0) / t.aulas > 0.25)) ap++
    s += a.nome.trim() + ';' + (n > 0 ? m.toFixed(1).replace('.', ',') : '') + ';' + st + ';' + (a.faltas || 0) + ';' + cert + ';\n'
  }
  s += 'TURMA ' + t.nome + ';' + (q > 0 ? (Math.floor((tot / q) * 10) / 10).toFixed(1).replace('.', ',') : '') + ';' + ap + ' aprovados;;;\n'
  return s
}
