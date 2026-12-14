// Os quatro ataques da 13.1, contra a lojinha e mais nada. Uso: lojinha/lojinha.sh atacar <qual>. O conferidor usa os mesmos.
const BASE = 'http://127.0.0.1:3003'

export async function pedir(caminho, { metodo = 'GET', json, cookie } = {}) {
  const r = await fetch(BASE + caminho, {
    method: metodo, body: json && JSON.stringify(json), signal: AbortSignal.timeout(15_000),
    headers: { ...(json ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
  })
  const texto = await r.text()
  let corpo; try { corpo = JSON.parse(texto) } catch {}
  return { status: r.status, corpo, cookie: r.headers.get('set-cookie')?.split(';')[0] }
}
export const entrar = async (email, senha = 'senha-do-lab') => (await pedir('/entrar', { metodo: 'POST', json: { email, senha } }))

export const ATAQUES = {
  async senhas() {
    for (let i = 1; i <= 6; i++) await entrar('beto@flordesal.test', `chute-${i}`)
    const r = await entrar('beto@flordesal.test')
    return `seis senhas erradas na conta do beto e, na sétima, a certa (${r.status})`
  },
  async varredura() {
    // Contas das duas lojas e nomes que não existem: uma senha por conta, como faz quem não quer ser notado.
    const contas = ['ana@flordesal.test', 'beto@flordesal.test', 'carla@paonosso.test', 'davi@paonosso.test', ...Array.from({ length: 10 }, (_, i) => `pessoa${i}@exemplo.test`)]
    for (const c of contas) await entrar(c, 'Senha123')
    return `a mesma senha em ${contas.length} contas diferentes`
  },
  async negados() {
    const { cookie } = await entrar('beto@flordesal.test')
    let negados = 0
    for (let id = 1; negados < 12 && id < 100; id++) if ((await pedir(`/pedidos/${id}`, { cookie })).status === 404) negados++
    return `o beto tentou abrir ${negados} pedidos da outra loja, e todos foram negados`
  },
  async exportar() {
    const { cookie } = await entrar('beto@flordesal.test')
    const r = await pedir('/clientes/exportar', { cookie })
    return `o beto baixou a lista de clientes inteira (${r.corpo?.length} linhas)`
  },
}

if (process.argv[1]?.endsWith('atacar.mjs')) {
  const qual = process.argv[2]
  if (!ATAQUES[qual]) { console.error(`Diga qual: ${Object.keys(ATAQUES).join(', ')}`); process.exit(2) }
  console.log(`Feito: ${await ATAQUES[qual]()}.`)
}
