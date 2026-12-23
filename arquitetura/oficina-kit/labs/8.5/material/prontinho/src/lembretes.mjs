import { conectar } from './banco.mjs'
import { f, h, s } from './datas.mjs'
import { TEXTOS } from './textos.mjs'

export async function lembretesDoDia(clinica, dia) {
  const banco = await conectar()
  let linhas
  try {
    linhas = (await banco.query(
      `select c.inicio, c.profissional, c.tipo, p.nome, p.telefone, p.sem_lembrete
         from consultas c join pacientes p on p.id = c.paciente_id
        where c.clinica_id = $1 order by c.inicio, c.id`, [clinica])).rows
  } finally { await banco.end() }
  const saida = []
  for (const l of linhas) {
    if (f(l.inicio) !== dia) continue
    if (l.sem_lembrete) continue
    let t = TEXTOS.padrao
    if (l.tipo === 'retorno') t = TEXTOS.retorno
    if (clinica === 2) {
      t = TEXTOS.formal
      if (l.tipo === 'exame') t = t + TEXTOS.jejum
    } else if (clinica === 3) {
      if (l.tipo !== 'retorno') t = TEXTOS.curto
      t = t + TEXTOS.estacionamento
    } else {
      if (l.tipo === 'exame') t = t + TEXTOS.jejum
    }
    if (s(l.inicio) === 'segunda' && clinica !== 3) t = t + TEXTOS.segunda
    let nome = l.nome.split(' ')[0]
    if (clinica === 2) nome = l.nome
    let tel = l.telefone.replace(/\D/g, '')
    if (tel.length === 10 || tel.length === 11) tel = '55' + tel
    if (tel.length < 12) continue
    t = t.replace('{nome}', nome).replace('{dia}', s(l.inicio)).replace('{hora}', h(l.inicio)).replace('{profissional}', l.profissional)
    saida.push({ para: tel, texto: t })
  }
  return saida
}
