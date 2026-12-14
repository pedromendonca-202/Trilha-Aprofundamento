// Aula 11.5: a zona confeitaria.test depois das correções. No domínio real, quem confere é o tutor.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { KIT, Relatorio, caixa } from '../ferramentas/comum.mjs'
import { destinos, dig } from '../lab-11-5/auditar.mjs'

const txt = (nome, s) => dig(nome, 'TXT', s).respostas.map((l) => [...l.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join(''))

/** Consultas ao DNS que um SPF gasta, seguindo include e redirect. "buscar" devolve o TXT de um nome. */
export function contarSpf(registro, buscar, vistos = new Set()) {
  let n = 0
  for (const termo of registro.split(/\s+/).slice(1)) {
    const t = termo.replace(/^[+~?-]/, '')
    if (/^(a|mx|ptr)([:/]|$)|^exists:/i.test(t)) n++
    const alvo = t.match(/^(?:include:|redirect=)(.+)$/i)?.[1]
    if (!alvo) continue
    n++
    if (vistos.has(alvo)) continue
    vistos.add(alvo)
    const filho = buscar(alvo)
    if (filho) n += contarSpf(filho, buscar, vistos)
    else n += 100 // include que não existe é erro permanente
  }
  return n
}

export function conferir() {
  const r = new Relatorio('11.5', 'Conferência da 11.5: a zona confeitaria.test')
  const s = caixa().ip, d = 'confeitaria.test'
  if (!r.item(dig(d, 'SOA', s).status === 'NOERROR', 'a zona do kit responde', 'suba com ./oficina subir dns; se acabou de editar, veja ./oficina logs dns')) return r.fechar()
  const spf = txt(d, s).filter((t) => /^v=spf1\b/i.test(t))
  if (r.item(spf.length === 1, 'há exatamente um SPF', `há ${spf.length}`)) {
    const n = contarSpf(spf[0], (alvo) => txt(alvo, s).find((t) => /^v=spf1\b/i.test(t)))
    r.item(n <= 10, `o SPF gasta ${n >= 100 ? 'uma consulta a nome que não existe' : `${n} consultas`} (o limite é 10)`, 'tire quem não envia mais e o termo que não serve para nada')
    r.item(/include:_spf\.correio\.provedores\.test/.test(spf[0]), 'controle: o provedor de correio em uso continua autorizado')
    r.item(/[~-]all\s*$/i.test(spf[0]), 'o SPF termina em ~all ou -all')
  }
  const dm = txt(`_dmarc.${d}`, s).filter((t) => /^v=DMARC1\b/i.test(t))
  if (r.item(dm.length === 1, 'há exatamente um DMARC')) {
    r.item(/;\s*p=(none|quarantine|reject)\b/i.test(dm[0]), 'DMARC com política (p=)')
    r.item(/;\s*rua=mailto:/i.test(dm[0]), 'DMARC com rua=: sem relatório, não há como avançar a política')
    r.item(!/;\s*pct=/i.test(dm[0]), 'DMARC sem pct=: a marca saiu do padrão (RFC 9989)')
  }
  r.item(txt(`correio1._domainkey.${d}`, s).some((t) => /p=[A-Za-z0-9+/]{20,}/.test(t)), 'controle: a chave DKIM do seletor correio1 continua publicada')
  const nomes = readFileSync(join(KIT, 'lab-11-5', 'nomes-confeitaria.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
  const soltos = destinos(nomes, s).filter((x) => x.estado === 'NXDOMAIN')
  r.item(!soltos.length, 'nenhum CNAME termina em nome que não existe', soltos.map((x) => `${x.nome} -> ${x.destino}`).join(', '))
  r.item(dig(`www.${d}`, 'A', s).respostas.length, 'controle: o www continua no ar')
  if (!dig(d, 'CAA', s).respostas.length) r.aviso('sem CAA: qualquer autoridade pode emitir certificado para o domínio')
  console.log('\nCom o tutor: o plano até p=reject, com datas e o sinal que autoriza cada degrau. Nos seus domínios, o relatório de lab-11-5/auditar.sh.')
  return r.fechar()
}
