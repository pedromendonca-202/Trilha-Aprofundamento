// É este que você muda (só apagarDocumento). Leva os documentos para o banco e os tira de lá.
import { embedding } from './embedding.mjs'
import { porTamanho, porSecao } from './cortar.mjs'

export const CORTES = { tamanho: porTamanho, secao: porSecao }

export async function criarTabelas(db) {
  await db.query(`
    drop schema public cascade; create schema public;
    create table documentos (tenant text, nome text, titulo text, primary key (tenant, nome));
    create table trechos (
      id int generated always as identity primary key,
      tenant text not null, documento text not null, corte text not null,
      texto text not null, busca tsvector not null, vetor float8[] not null);
    create index on trechos using gin (busca);
    create index on trechos (tenant, corte);
    -- Os vetores já chegam com tamanho 1, e então a soma dos produtos é o cosseno.
    create function cosseno(a float8[], b float8[]) returns float8 language sql immutable
      return (select sum(x * y) from unnest(a, b) as p(x, y));`)
}

export async function ingerir(db, { tenant, nome, texto }) {
  const titulo = texto.match(/^# (.+)$/m)[1].trim()
  await db.query('insert into documentos values ($1, $2, $3)', [tenant, nome, titulo])
  for (const [corte, cortar] of Object.entries(CORTES)) {
    for (const t of cortar({ titulo, texto })) {
      await db.query("insert into trechos (tenant, documento, corte, texto, busca, vetor) values ($1, $2, $3, $4, to_tsvector('portuguese', $5), $6)",
        [tenant, nome, corte, t, t.toLowerCase(), embedding(t)])
    }
  }
}

// O cliente pediu para tirar um documento do ar.
export async function apagarDocumento(db, { tenant, nome }) {
  await db.query('delete from documentos where tenant = $1 and nome = $2', [tenant, nome])
}
