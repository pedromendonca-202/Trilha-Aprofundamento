// É este que você muda. As três buscas. Todas recebem { db, tenant, corte, pergunta, limite } e devolvem
// [{ id, tenant, documento, texto }], do melhor trecho para o pior.
import { embedding } from './embedding.mjs'
import { fundir } from './fusao.mjs'

// Por palavra: o índice de texto do Postgres, em português. Basta uma palavra da pergunta aparecer no trecho.
export async function lexical({ db, tenant, corte, pergunta, limite = 5 }) {
  const { rows } = await db.query(
    `with q as (select replace(plainto_tsquery('portuguese', $1)::text, '&', '|')::tsquery as q)
     select t.id, t.tenant, t.documento, t.texto
       from trechos t, q
      where t.corte = $2 and t.busca @@ q.q
      order by ts_rank(t.busca, q.q) desc, t.id
      limit $3`,
    [pergunta.toLowerCase(), corte, limite])
  return rows
}

// Por sentido: o vetor da pergunta contra o vetor de cada trecho (o maior cosseno primeiro).
export async function vetorial({ db, tenant, corte, pergunta, limite = 5 }) {
  const { rows } = await db.query(
    `select t.id, t.tenant, t.documento, t.texto
       from trechos t
      where t.corte = $2
      order by cosseno(t.vetor, $1) desc, t.id
      limit $3`,
    [embedding(pergunta), corte, limite])
  return rows
}

// Híbrida. Escreva: peça 20 candidatos a cada uma das duas, junte com fundir() e devolva os melhores.
export async function hibrida({ db, tenant, corte, pergunta, limite = 5 }) {
  return lexical({ db, tenant, corte, pergunta, limite })
}
