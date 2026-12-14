// Aula 3.4: manda cada token forjado pelo aluno às quatro versões da rota.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { OFICINA, Relatorio, caixa } from '../ferramentas/comum.mjs'

export async function conferir([arquivo], base = `http://${caixa().ip}:4304`) {
  const arq = resolve(arquivo ?? join(OFICINA, 'm3', 'tokens.txt'))
  const r = new Relatorio('3.4', `Conferência da 3.4: tokens de ${arq}`)
  if (!existsSync(arq)) { r.falhou('arquivo com os tokens forjados', 'um token por linha em ~/oficina/m3/tokens.txt, ou passe o caminho'); return r.fechar() }
  const tokens = readFileSync(arq, 'utf8').split(/\r?\n/).map((l) => l.trim().replace(/^Bearer /, '')).filter((l) => l && !l.startsWith('#'))
  if (!r.item(tokens.length, `${tokens.length} tokens no arquivo`, 'o arquivo está vazio')) return r.fechar()
  const pedir = async (v, t) => (await fetch(`${base}/${v}/admin`, { headers: { authorization: `Bearer ${t}` }, signal: AbortSignal.timeout(10_000) })).status
  const abertas = new Set()
  let vazou = 0
  try {
    for (const [i, t] of tokens.entries()) {
      const res = {}
      for (const v of ['v1', 'v2', 'v3', 'certo']) res[v] = await pedir(v, t)
      r.escrever(`        token ${i + 1}: ${Object.entries(res).map(([v, s]) => `/${v} ${s}`).join('   ')}`)
      for (const v of ['v1', 'v2', 'v3']) if (res[v] === 200) abertas.add(v)
      if (res.certo !== 401) vazou++
    }
  } catch (e) {
    r.falhou(`o serviço responde em ${base}`, `suba com ./kit m3 jwt (${e.cause?.code ?? e.message})`)
    return r.fechar()
  }
  r.item(abertas.size, `token forjado aceito como admin em versão frouxa (${[...abertas].join(', ') || 'nenhuma'})`, 'nenhum passou; lembre que o token vale 5 minutos e que 403 quer dizer "aceito, mas sem papel admin"')
  r.item(!vazou, '/certo/admin recusou todos com 401', 'um dos tokens não é forjado: foi aceito por /certo')
  if (abertas.size && abertas.size < 3) r.aviso(`faltam ${3 - abertas.size} versões frouxas: cada uma cai com um ataque diferente`)
  console.log('\nCom o tutor: qual erro cada versão comete, e a chamada jwtVerify que o seu sistema deveria ter.')
  return r.fechar()
}
