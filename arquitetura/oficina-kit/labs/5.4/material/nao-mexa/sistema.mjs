// NÃO MEXA. Sobe o que o servidor precisa: o banco (porta 4549) e o serviço de PDF (porta 4541).
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { iniciarPostgres } from '../../../apoio/postgres.mjs'

const LAB = path.join(import.meta.dirname, '..')

// 400 mil agendamentos de 200 clínicas, num banco que aceita 30 conexões. (O Micro do Supabase aceita 60.)
export async function subirBanco() {
  const banco = await iniciarPostgres({
    pasta: path.join(LAB, '.dados', 'pg'), porta: 4549, zerar: true,
    config: { max_connections: 30, max_parallel_workers_per_gather: 0, jit: 'off', autovacuum: 'off' },
  })
  await banco.sql(`
    create table agendamentos (id bigint primary key, clinica_id int not null, dia date not null, horario time not null, paciente text not null);
    insert into agendamentos
      select i, 1 + i % 200, date '2026-12-01' + (i / 200) % 100, time '08:00' + (i % 40) * interval '15 minutes', 'Paciente ' || i
      from generate_series(1, 400000) i;
    create table relatorios (id bigint generated always as identity primary key, clinica_id int not null, pronto boolean not null default false);
    create table fila (id bigint generated always as identity primary key, dados jsonb not null)`)
  const indices = fs.readFileSync(path.join(LAB, 'indices.sql'), 'utf8').replace(/--.*$/gm, '').trim()
  if (indices) await banco.sql(indices)
  await banco.sql('vacuum analyze agendamentos')
  return banco
}

// O serviço de PDF é de outra empresa: 250 ms por relatório, 4 por vez, e o quinto ouve "ocupado" (503).
export async function subirPdf() {
  const pdf = { fazendo: 0, recusados: 0, prontos: [], parar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(ok) }) }
  const servidor = http.createServer((req, res) => {
    if (pdf.fazendo >= 4) { pdf.recusados++; return res.writeHead(503).end() }
    pdf.fazendo++
    setTimeout(() => { pdf.fazendo--; pdf.prontos.push(req.url.slice(1)); res.end('pdf') }, 250)
  })
  await new Promise((ok, erro) => servidor.once('error', erro).listen(4541, '127.0.0.1', ok))
  return pdf
}
