// Três rotas de uma escola online, do jeito que o agente entregou. No dia normal, funcionam.
// Rode em outro terminal da caixa: node --watch ~/oficina/fechado/app.mjs
import { createServer } from 'node:http'
import { PostgrestClient } from '@supabase/postgrest-js'   // a parte do supabase-js que fala com o banco

const { PORTA = '4670', BANCO_URL = 'http://127.0.0.1:4671', MODERADOR_URL = 'http://127.0.0.1:4672' } = process.env
const banco = new PostgrestClient(BANCO_URL)
const CUSTO = 80

// Escreve um evento no log, uma linha de JSON no terminal. Está pronta, e ninguém a chama.
const registrar = (evento, dados) => console.log(JSON.stringify({ quando: new Date().toISOString(), evento, ...dados }))

const rotas = {
  // GET /aula?aluno=ana: só entra quem pode ver a aula paga
  async 'GET /aula'({ aluno }) {
    const { data } = await banco.from('bloqueios').select('id').eq('aluno', aluno)
    if (data?.length) return [403, { erro: 'Você não tem acesso a esta aula.' }]
    return [200, { aula: 'Aula 12: o conteúdo pago' }]
  },

  // POST /trocar {aluno, premio, resgate}: troca 80 pontos por um prêmio. "resgate" é o número deste pedido
  async 'POST /trocar'({ aluno, premio, resgate }) {
    const { data } = await banco.from('alunos').select('pontos').eq('nome', aluno).single()
    if (data.pontos < CUSTO) return [409, { erro: 'Pontos insuficientes.' }]
    await banco.from('alunos').update({ pontos: data.pontos - CUSTO }).eq('nome', aluno)
    await banco.from('vales').insert({ aluno, premio, resgate })
    return [200, { situacao: 'trocado' }]
  },

  // POST /comentar {texto}: um modelo modera antes de publicar
  async 'POST /comentar'({ texto }) {
    try {
      const r = await fetch(`${MODERADOR_URL}/avaliar`, { method: 'POST', body: texto })
      const { aprovado } = await r.json()
      return [200, { situacao: aprovado === false ? 'recusado' : 'publicado' }]
    } catch {
      return [200, { situacao: 'publicado' }]   // não travar a conversa por causa do moderador
    }
  },
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(corpo) + '\n') }
  try {
    const rota = rotas[`${req.method} ${url.pathname}`]
    if (!rota) return responder(404, { erro: 'Não existe.' })
    let texto = ''
    for await (const parte of req) texto += parte
    responder(...await rota({ ...Object.fromEntries(url.searchParams), ...(texto ? JSON.parse(texto) : {}) }))
  } catch { responder(500, { erro: 'Algo deu errado.' }) }
}).listen(Number(PORTA), '127.0.0.1', () => console.log(`Escola em http://localhost:${PORTA}`))
