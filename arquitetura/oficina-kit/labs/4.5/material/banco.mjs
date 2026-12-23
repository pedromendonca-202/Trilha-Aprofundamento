// NÃO MEXA. O Postgres do laboratório (porta 4459), com 20 conexões para o app inteiro e uma consulta pesada de propósito.
import path from 'node:path'
import { iniciarPostgres } from '../../apoio/postgres.mjs'

export async function abrirBanco({ porta = 4459, pasta = path.join(import.meta.dirname, '.dados', 'pg') } = {}) {
  const pg = await iniciarPostgres({ pasta, porta, zerar: true })
  await pg.sql(`create table agendamentos (id bigint generated always as identity primary key, clinica_id int not null, valor numeric not null);
    insert into agendamentos (clinica_id, valor) select c, 100 from generate_series(1, 200) c, generate_series(1, 20)`)
  const pool = pg.pool({ max: 20 })
  await Promise.all(Array.from({ length: 20 }, () => pool.query('select pg_sleep(0.05)')))
  const olho = await pg.cliente()
  return {
    // O painel da clínica. O pg_sleep faz o papel de uma soma sobre milhões de linhas: 0,3 s com uma conexão ocupada.
    async consultarPainel(clinicaId) {
      const { rows: [r] } = await pool.query('select /* painel */ count(*)::int as agendamentos, sum(valor)::int as receita, (select 1 from pg_sleep(0.3)) from agendamentos where clinica_id = $1', [clinicaId])
      return { agendamentos: r.agendamentos, receita: r.receita, lidoEm: Date.now() }
    },
    // Marcar horário é barato, e usa as mesmas 20 conexões.
    marcar: (clinicaId) => pool.query('insert into agendamentos (clinica_id, valor) values ($1, 100)', [clinicaId]),
    paineisAgora: async () => (await olho.query("select count(*)::int as n from pg_stat_activity where state = 'active' and query like '%/* painel */%' and pid <> pg_backend_pid()")).rows[0].n,
    parar: () => pg.parar(),
  }
}
