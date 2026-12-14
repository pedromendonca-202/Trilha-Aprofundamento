import http from 'node:http'
import { lerConfig } from './config.mjs'
import { lerEventos } from './eventos/ler.mjs'
import { resumir } from './eventos/resumo.mjs'
import { paginaDaTurma } from './paginas/turma.mjs'
import { turmas } from './turmas/turmas.mjs'

try {
  const config = lerConfig()
  lerEventos(config.dados)
  http.createServer((req, res) => {
    const caminho = new URL(req.url, 'http://painel').pathname
    const { eventos, ignorados } = lerEventos(config.dados)
    if (caminho === '/saude') {
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ ok: ignorados === 0, eventos: eventos.length, ignorados }))
    }
    const turma = turmas.find((t) => caminho === `/turmas/${t.id}`)
    res.writeHead(turma ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' })
    res.end(turma ? paginaDaTurma(turma, resumir(eventos, turma)) : 'Página não encontrada')
  }).listen(config.porta, '127.0.0.1', () => console.log(`painel em http://localhost:${config.porta}/turmas/t7`))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
