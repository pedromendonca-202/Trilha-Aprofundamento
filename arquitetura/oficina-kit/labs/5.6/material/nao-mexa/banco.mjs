// NÃO MEXA. O banco (porta 4569) e a fila.
import path from 'node:path'
import { PgBoss } from 'pg-boss'
import { iniciarPostgres } from '../../../apoio/postgres.mjs'

export const BANCO = 'postgres://postgres@127.0.0.1:4569/postgres'

export async function abrirFila() {
  const boss = new PgBoss({ connectionString: BANCO, max: 4 })
  boss.on('error', (e) => console.error('pg-boss:', e.message))
  await boss.start()
  await boss.createQueue('resumos')
  return boss
}

export async function subirBanco() {
  const banco = await iniciarPostgres({ pasta: path.join(import.meta.dirname, '..', '.dados', 'pg'), porta: 4569, zerar: true })
  await banco.sql(`
    create table clinicas (id text primary key, plano text not null);
    insert into clinicas values ('bemviver', 'pro'), ('praca', 'free'), ('aurora', 'free');
    create table baldes (clinica text primary key references clinicas, fichas float8 not null, em timestamptz not null);
    create table execucoes (id bigint generated always as identity primary key, clinica text not null, inicio timestamptz not null default clock_timestamp(), fim timestamptz)`)
  // Uma vez só, antes dos quatro processos: quem sobe primeiro cria as tabelas da fila.
  await (await abrirFila()).stop({ graceful: false })
  return banco
}

// Quantos resumos chegaram a rodar ao mesmo tempo, de uma clínica ou de todas.
export async function simultaneos(banco, clinica) {
  const [{ n }] = await banco.sql(`select coalesce(max(n), 0)::int as n from (
      select count(b.id) as n from execucoes a join execucoes b on b.inicio <= a.inicio and b.fim > a.inicio
      where ($1::text is null or (a.clinica = $1 and b.clinica = $1)) and a.fim is not null group by a.id) t`, [clinica ?? null])
  return n
}
