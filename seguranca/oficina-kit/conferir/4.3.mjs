// Aula 4.3: o cliente balcao-lab no Keycloak, lido pela API de administração.
import { Relatorio, caixa } from '../ferramentas/comum.mjs'

export async function conferir(_args, base = process.env.OFICINA_KEYCLOAK ?? `http://${caixa().ip}:8180`) {
  const r = new Relatorio('4.3', 'Conferência da 4.3: cliente balcao-lab no realm lab')
  const op = (o = {}) => ({ signal: AbortSignal.timeout(15_000), ...o })
  let token
  try {
    const res = await fetch(`${base}/realms/master/protocol/openid-connect/token`, op({
      method: 'POST', body: new URLSearchParams({ grant_type: 'password', client_id: 'admin-cli', username: 'admin', password: process.env.OFICINA_KEYCLOAK_SENHA ?? 'admin-do-lab' }),
    }))
    if (res.status === 401) { r.falhou('entrar como admin no Keycloak', 'você trocou a senha? Passe com OFICINA_KEYCLOAK_SENHA=<senha> ./oficina conferir 4.3'); return r.fechar() }
    token = (await res.json()).access_token
  } catch { r.falhou('o Keycloak responde', 'suba com: ./oficina subir keycloak'); return r.fechar() }
  const admin = async (c) => { const x = await fetch(`${base}/admin/realms/lab${c}`, op({ headers: { authorization: `Bearer ${token}` } })); return x.ok ? x.json() : null }

  if (!r.item(await admin(''), 'realm "lab" existe')) return r.fechar()
  r.item((await admin('/users?username=ana&exact=true'))?.length, 'usuária "ana" existe')
  const c = (await admin('/clients?clientId=balcao-lab'))?.[0]
  if (!r.item(c, 'cliente "balcao-lab" existe')) return r.fechar()
  r.item(c.publicClient === true, 'é cliente público (sem segredo)')
  r.item(c.redirectUris?.length === 1 && c.redirectUris[0] === 'http://localhost:3000/callback', 'redirect exato: só http://localhost:3000/callback', `está: ${c.redirectUris?.join(', ') || 'vazio'}`)
  r.item(c.attributes?.['pkce.code.challenge.method'] === 'S256', 'PKCE S256 obrigatório', `está: ${c.attributes?.['pkce.code.challenge.method'] || 'sem exigência'}`)
  r.item(c.standardFlowEnabled === true, 'fluxo authorization code ligado')
  r.item(c.implicitFlowEnabled === false, 'fluxo implicit desligado')
  r.item(c.directAccessGrantsEnabled === false, 'direct access grants desligado')
  console.log('\nCom o tutor: a segunda troca do mesmo código recusada, o verifier errado recusado, o código que chegou à escuta e o que o iss impede.')
  return r.fechar()
}
