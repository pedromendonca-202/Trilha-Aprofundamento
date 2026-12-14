// Aula 11.4: o que o WAF barra e o que ele não tem como ver. Sobe o WAF nos níveis 1 e 3, sem e com a exceção do aluno, e devolve ao que estava.
import { randomBytes } from 'node:crypto'
import { request } from 'node:http'
import { join } from 'node:path'
import { ALVO } from '../ferramentas/alvos.mjs'
import { KIT, Relatorio, caixa, docker } from '../ferramentas/comum.mjs'

/** fetch não deixa trocar o Host, e com o IP nele a regra 920350 soma 3 pontos em todo pedido. */
const pedir = (caminho, { metodo = 'GET', json, token } = {}) => new Promise((ok, erro) => {
  const corpo = json && JSON.stringify(json)
  const r = request({
    host: caixa().ip, port: 8081, path: caminho, method: metodo, timeout: 20_000,
    headers: {
      host: 'loja.lab', 'user-agent': 'Mozilla/5.0 (oficina)', accept: 'application/json',
      ...(corpo ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(corpo) } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  }, (res) => {
    let t = ''
    res.setEncoding('utf8').on('data', (d) => { t += d }).on('end', () => { let j; try { j = JSON.parse(t) } catch {} ok({ status: res.statusCode, j }) })
  })
  r.on('error', erro).on('timeout', () => r.destroy(new Error('demorou demais'))).end(corpo)
})

async function conta() {
  const email = `lab${randomBytes(5).toString('hex')}@loja.test`, password = `Senha${randomBytes(5).toString('hex')}`
  await pedir('/api/Users/', { metodo: 'POST', json: { email, password, passwordRepeat: password, securityQuestion: { id: 1 }, securityAnswer: 'x' } })
  return (await pedir('/rest/user/login', { metodo: 'POST', json: { email, password } })).j?.authentication
}

export async function conferir() {
  const r = new Relatorio('11.4', 'Conferência da 11.4: o CRS na frente do Juice Shop, e a sua exceção')
  const env = docker(['inspect', '-f', '{{range .Config.Env}}{{println .}}{{end}}', 'waf'], { capturar: true, tolera: true })
  if (!r.item(env.codigo === 0, 'o WAF está de pé', 'suba com: ./oficina subir waf')) return r.fechar()
  const nivel = env.saida.match(/^BLOCKING_PARANOIA=(\d)/m)?.[1] ?? '1'
  const metodosRest = /^ALLOWED_METHODS=.*PUT/m.test(env.saida)
  const semExcecao = join(KIT, 'waf', 'excecoes-modelo.conf')
  const agua = '/rest/products/search?q=%C3%A1gua', xss = '/rest/products/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E'
  const sqli = () => pedir('/rest/user/login', { metodo: 'POST', json: { email: "' OR 1=1--", password: 'x' } })
  try {
    ALVO.waf.trocarNivel('1', metodosRest, semExcecao)
    const ana = await conta(), bia = await conta()
    if (!r.item(ana?.token && bia?.token, 'nível 1: dois clientes novos se cadastram e entram pelo WAF')) return r.fechar()
    const um = await sqli(), cesta = await pedir(`/rest/basket/${bia.bid}`, { token: ana.token })
    r.item(um.status === 403, `nível 1: SQL injection no login é barrada (${um.status})`)
    r.item(cesta.status === 200 && cesta.j?.data?.id === bia.bid, `nível 1: a cesta de outra pessoa passa (${cesta.status}); para o WAF, é um pedido bem formado`)
    ALVO.waf.trocarNivel('3', metodosRest, semExcecao)
    r.item((await pedir(agua)).status === 403, 'nível 3, sem exceção: a busca por "água" é barrada; é o falso positivo')
    try { ALVO.waf.trocarNivel('3', metodosRest) } catch {
      r.falhou('o WAF sobe com o seu arquivo de exceções', 'há erro de escrita nele; veja a linha em: ./oficina logs waf'); return r.fechar()
    }
    const passou = (await pedir(agua)).status
    r.item(passou === 200, `nível 3, com a sua exceção: a busca por "água" passa (${passou})`, 'escreva a exceção em ~/oficina/waf-excecoes.conf; o molde está no próprio arquivo')
    r.item((await pedir(xss)).status === 403, 'e o XSS na mesma busca continua barrado', 'a exceção está larga: ela desligou mais que a regra do acento')
    r.item((await pedir('/rest/track-order/%C3%A1gua')).status === 403, 'e a regra do acento continua valendo nos outros caminhos', 'a exceção precisa dizer o caminho')
    r.item((await sqli()).status === 403, 'e a SQL injection no login continua barrada')
  } catch (e) { r.falhou('o WAF e o Juice Shop respondem', `${e.message}. Suba de novo: ./oficina subir waf`) } finally {
    try { ALVO.waf.trocarNivel(nivel, metodosRest) } catch { ALVO.waf.trocarNivel(nivel, metodosRest, semExcecao) }
  }
  console.log('\nCom o tutor: a sua tabela ataque × nível, com o porquê de cada linha.')
  return r.fechar()
}
