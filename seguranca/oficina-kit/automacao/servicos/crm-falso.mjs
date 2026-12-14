// CRM de mentira da aula 7.5. Duas credenciais: uma que lê e escreve tudo e uma que só cria lead.
// Cada chamada vira uma linha JSON no log, com o nome da credencial (nunca o valor): ./oficina logs crm-falso
import { createServer } from 'node:http'

const TOKENS = { [process.env.CRM_TOKEN_AMPLO]: 'amplo', [process.env.CRM_TOKEN_LEADS]: 'leads' }
const nomes = ['Ana Prado', 'Bento Rocha', 'Célia Nunes', 'Davi Lopes', 'Eva Martins', 'Fábio Teles', 'Gina Alves', 'Hélio Dias', 'Iara Campos', 'João Reis', 'Karen Pinto', 'Lucas Melo']
const clientes = nomes.map((nome, i) => ({
  id: i + 1, nome, email: `${nome.split(' ')[0].normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()}@exemplo.test`,
  telefone: `(11) 90000-00${String(i + 10)}`, orcamento: `R$ ${(250 + i * 35)}.000`,
}))
const leads = []

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
  if (url.pathname === '/saude') return responder(200, { ok: true })
  const cred = TOKENS[(req.headers.authorization ?? '').replace(/^Bearer /, '')]
  let corpo = ''
  for await (const d of req) { corpo += d; if (corpo.length > 50_000) break }
  const operacao = `${req.method} ${url.pathname}`
  const pode = cred === 'amplo' || (cred === 'leads' && operacao === 'POST /leads')
  console.log(JSON.stringify({ hora: new Date().toISOString(), credencial: cred ?? 'nenhuma', operacao, busca: url.searchParams.get('busca') ?? undefined, resultado: !cred ? 401 : pode ? 200 : 403 }))
  if (!cred) return responder(401, { erro: 'credencial ausente ou errada' })
  if (!pode) return responder(403, { erro: 'esta credencial só cria lead' })
  if (operacao === 'GET /clientes') {
    const b = (url.searchParams.get('busca') ?? '').toLowerCase()
    const achados = clientes.filter((c) => `${c.nome} ${c.email}`.toLowerCase().includes(b))
    return responder(200, { clientes: achados.length ? achados : clientes })
  }
  if (operacao === 'POST /leads') {
    let l
    try { l = JSON.parse(corpo) } catch { return responder(400, { erro: 'JSON inválido' }) }
    leads.push(l)
    return responder(200, { id: leads.length })
  }
  if (operacao === 'DELETE /clientes') { clientes.length = 0; return responder(200, { apagados: true }) }
  responder(404, { erro: 'não existe' })
}).listen(Number(process.env.PORTA), () => console.log(JSON.stringify({ hora: new Date().toISOString(), evento: 'crm-falso de pé' })))
