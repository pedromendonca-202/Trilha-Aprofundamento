// É este que você muda (2 de 2). `banco` tem .query(texto, valores), como no pg.

const CINCO_MINUTOS = 5 * 60_000
const lembranca = new Map()

// Abrir um documento passa por aqui.
export async function podeVer(banco, { tenant, usuario, documento }) {
  const chave = `${tenant}/${usuario}/${documento}`
  const guardada = lembranca.get(chave)
  if (guardada && Date.now() - guardada.em < CINCO_MINUTOS) return guardada.resposta
  const { rows } = await banco.query('select pode_ver($1, $2, $3) as pode', [tenant, usuario, documento])
  lembranca.set(chave, { resposta: rows[0].pode, em: Date.now() })
  return rows[0].pode
}

// A busca da tela, e também a que o assistente de IA chama. Os mais novos primeiro.
export async function buscar(banco, { tenant, usuario, termo, limite = 5 }) {
  const { rows } = await banco.query(
    `select id, titulo from documentos
     where tenant_id = $1 and titulo ilike '%' || $2 || '%'
     order by criado_em desc, id
     limit $3`,
    [tenant, termo, limite],
  )
  return rows
}
