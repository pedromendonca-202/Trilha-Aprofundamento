import http from 'node:http'
import { paginaInicio } from './src/paginas/inicio.js'
import { paginaCurso } from './src/paginas/curso.js'
import { paginaAula } from './src/paginas/aula.js'
import { paginaTurma } from './src/paginas/turma.js'
import { paginaCertificado } from './src/paginas/certificado.js'

const porta = Number(process.env.FAROL_PORTA || 4170)

const rotas = {
  '/': paginaInicio,
  '/curso': paginaCurso,
  '/aula': paginaAula,
  '/turma': paginaTurma,
  '/certificado': paginaCertificado,
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://site')
  const pagina = rotas[url.pathname]
  res.writeHead(pagina ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' })
  res.end(pagina ? pagina(url.searchParams) : 'Página não encontrada')
}).listen(porta, '127.0.0.1', () => console.log(`site em http://localhost:${porta}`))
