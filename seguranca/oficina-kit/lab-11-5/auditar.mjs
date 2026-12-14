// Chamado pelo auditar.sh: checkdmarc, CAA e o destino de cada CNAME.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { Aviso, EVIDENCIAS, KIT, caixa, docker, exigirDocker, rodar } from '../ferramentas/comum.mjs'

const IMG = 'oficina-checkdmarc:6.0.4'
const linhas = []
const dizer = (l = '') => { linhas.push(l); console.log(l) }

/** Nomes de certificado emitidos para o domínio, pelo crt.sh. Ele cai com frequência: três tentativas. */
async function nomesDoCrt(dominio) {
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(`https://crt.sh/?q=${encodeURIComponent(`%.${dominio}`)}&output=json`, { signal: AbortSignal.timeout(40_000) })
      if (r.ok) return extrairNomes(await r.json(), dominio)
    } catch {}
    console.error(`O crt.sh não respondeu (tentativa ${i} de 3).`)
    if (i < 3) await new Promise((ok) => setTimeout(ok, 4000 * i))
  }
  return null
}
export const extrairNomes = (json, dominio) => [...new Set(json.flatMap((c) => `${c.name_value}\n${c.common_name ?? ''}`.split('\n')).map((n) => n.trim().toLowerCase().replace(/^\*\./, '')).filter((n) => n.endsWith(`.${dominio}`)))].sort()

/** Uma consulta com o dig: { status, respostas: [valores] } */
export function dig(nome, tipo, servidor) {
  const r = rodar('dig', [...(servidor ? [`@${servidor}`] : []), '+time=4', '+tries=2', '+noall', '+comments', '+answer', nome, tipo], { capturar: true, tolera: true })
  return {
    status: r.saida.match(/status: (\w+)/)?.[1] ?? 'SEM RESPOSTA',
    respostas: r.saida.split('\n').filter((l) => l && !l.startsWith(';')).map((l) => l.split(/\s+/)).filter((c) => c[3] === tipo).map((c) => c.slice(4).join(' ')),
  }
}

/** CNAME de cada nome e se o destino existe. Devolve [{ nome, destino, estado }]. */
export const destinos = (nomes, servidor) => nomes.flatMap((nome) => {
  const destino = dig(nome, 'CNAME', servidor).respostas[0]
  return destino ? [{ nome, destino, estado: dig(destino, 'A', servidor).status }] : []
})

async function principal() {
  const { values: o, positionals: [bruto] } = parseArgs({ allowPositionals: true, options: { servidor: { type: 'string' }, nomes: { type: 'string' } } })
  const dominio = (bruto ?? '').toLowerCase().replace(/\.$/, '')
  if (!/^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(dominio)) throw new Aviso('Diga o domínio. Ex.: lab-11-5/auditar.sh seudominio.com.br', 2)
  const doKit = dominio.endsWith('.test')
  const servidor = o.servidor ?? (doKit ? caixa().ip : undefined)
  const arquivo = o.nomes ?? (doKit ? join(KIT, 'lab-11-5', 'nomes-confeitaria.txt') : undefined)
  if (arquivo && !existsSync(arquivo)) throw new Aviso(`Não achei o arquivo ${arquivo}`, 2)
  if (doKit && dig(dominio, 'SOA', servidor).status !== 'NOERROR') throw new Aviso('A zona do kit não responde. Suba com: ./oficina subir dns')
  exigirDocker()
  dizer(`Auditoria de ${dominio}, ${new Date().toISOString()}${servidor ? `, perguntando a ${servidor}` : ''}\n`)

  dizer('== 1. Email: SPF, DMARC e MX (checkdmarc)')
  if (docker(['image', 'inspect', IMG], { capturar: true, tolera: true }).codigo) {
    console.error('Construindo o checkdmarc (só na primeira vez)...')
    docker(['build', '-q', '-t', IMG, join(KIT, 'lab-11-5', 'checkdmarc')], { capturar: true })
  }
  const c = docker(['run', '--rm', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', IMG, dominio, '--skip-tls', '-t', '6', ...(servidor ? ['-n', servidor] : [])], { capturar: true, tolera: true })
  let j
  try { j = JSON.parse(c.saida) } catch {}
  if (!j) dizer(`   o checkdmarc falhou: ${c.erro.split('\n').slice(-2).join(' ')}`)
  else {
    const { spf = {}, dmarc = {}, mx = {} } = j
    dizer(`   MX: ${(mx.hosts ?? []).map((h) => h.hostname).join(', ') || 'nenhum'}`)
    dizer(`   SPF: ${spf.record ?? 'não há'}`)
    dizer(`        ${spf.valid ? 'válido' : `INVÁLIDO: ${spf.error ?? 'sem registro'}`}; consultas ao DNS: ${spf.dns_lookups ?? '?'} (o limite é 10)`)
    dizer(`   DMARC: ${dmarc.record ?? 'não há'}`)
    dizer(`        ${dmarc.valid ? `válido; p=${dmarc.tags?.p?.value}` : `INVÁLIDO: ${dmarc.error ?? 'sem registro'}`}`)
    for (const a of [...(spf.warnings ?? []), ...(dmarc.warnings ?? []), ...(mx.warnings ?? [])]) dizer(`        aviso: ${a}`)
    dizer('   DKIM: não se descobre de fora. Abra um email real do sistema, ache d= e s= em DKIM-Signature e consulte:')
    dizer(`        dig${servidor ? ` @${servidor}` : ''} TXT <s>._domainkey.<d>`)
  }

  dizer('\n== 2. Quem pode emitir certificado (CAA)')
  const caa = dig(dominio, 'CAA', servidor).respostas
  dizer(caa.length ? caa.map((l) => `   ${l}`).join('\n') : '   nenhum registro: qualquer autoridade certificadora pode emitir')

  dizer('\n== 3. Subdomínios e para onde cada CNAME leva')
  let nomes = arquivo ? readFileSync(arquivo, 'utf8').split(/\r?\n/).map((l) => l.trim().toLowerCase().replace(/\.$/, '')).filter((l) => l && !l.startsWith('#')) : await nomesDoCrt(dominio)
  if (!nomes) { dizer('   O crt.sh não respondeu. Exporte a lista do painel de DNS e rode de novo com --nomes <arquivo>.'); nomes = [] }
  nomes = nomes.filter((n) => n === dominio || n.endsWith(`.${dominio}`))
  const d = destinos(nomes, servidor)
  dizer(`   ${nomes.length} nomes, ${d.length} com CNAME`)
  for (const { nome, destino, estado } of d) {
    dizer(`   ${nome} -> ${destino}  ${estado === 'NXDOMAIN' ? 'SUSPEITO: o destino não existe. Remova o registro; não tente reivindicar.' : estado === 'NOERROR' ? 'confira de quem é e se você ainda usa' : `o DNS respondeu ${estado}; repita`}`)
  }
  dizer('\nUm destino que responde também pode estar solto: o provedor pode atender qualquer nome. Só o painel do provedor confirma que o projeto é seu.')
  const arq = join(EVIDENCIAS, `11-5-${dominio}.txt`)
  writeFileSync(arq, linhas.join('\n') + '\n')
  console.log(`\nRelatório em ${arq}`)
}

if (process.argv[1]?.endsWith('auditar.mjs')) {
  principal().catch((e) => { if (!(e instanceof Aviso)) throw e; console.error(e.message); process.exitCode = e.codigo })
}
