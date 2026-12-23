import { conectar } from './banco.mjs'

export async function listarAgenda(clinica) {
  const banco = await conectar()
  try {
    const { rows } = await banco.query(
      `select c.id, c.inicio, c.profissional, p.nome as paciente
         from consultas c join pacientes p on p.id = c.paciente_id
        where c.clinica_id = $1 order by c.inicio`, [clinica])
    return rows
  } finally { await banco.end() }
}

export async function marcarConsulta(clinica, { paciente_id, profissional, inicio }) {
  const banco = await conectar()
  try {
    const { rows } = await banco.query(
      `insert into consultas (clinica_id, paciente_id, profissional, inicio, fim)
       select $1, p.id, $3, $4, $4::timestamptz + interval '30 minutes' from pacientes p where p.id = $2 and p.clinica_id = $1
       returning id`, [clinica, paciente_id, profissional, inicio])
    if (!rows.length) throw Object.assign(new Error('paciente não encontrado'), { status: 404 })
    return rows[0]
  } catch (e) {
    if (e.code === '23P01') throw Object.assign(new Error('horário ocupado'), { status: 409 })
    throw e
  } finally { await banco.end() }
}
