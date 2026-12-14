// Aula 11.2: compara as medições guardadas por lab-11-2/medir.sh.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { EVIDENCIAS, Relatorio } from '../ferramentas/comum.mjs'

const ler = (dir, n) => (existsSync(join(dir, n)) ? readFileSync(join(dir, n), 'utf8') : null)
export const portas = (nmap) => Object.fromEntries([...(nmap ?? '').matchAll(/^(\d+)\/tcp\s+(\S+)/gm)].map((m) => [m[1], m[2]]))
export const indice = (lynis) => Number((lynis ?? '').match(/hardening index\s*:?\s*\[?\s*(\d+)/i)?.[1] ?? NaN)

/** medicoes: em ordem de hora, [{ rotulo, nmap, audit, sshd, lynis }] */
export function analisar(r, medicoes) {
  const de = (x) => medicoes.find((m) => m.rotulo === x)
  const antes = de('antes'), depois = de('depois')
  if (!r.item(antes?.nmap && depois?.nmap, 'há medições com os rótulos "antes" e "depois"', 'lab-11-2/medir.sh <ip> antes, e no fim: depois')) return
  const a = indice(antes.lynis), d = indice(depois.lynis)
  r.item(d > a, `índice do Lynis subiu (${a || '?'} para ${d || '?'})`, 'meça com VPS_SSH definido, ou guarde a saída em lynis.txt na pasta da medição')
  r.item(depois.audit && !/\[fail\]/.test(depois.audit) && /\(gen\)|\(kex\)/.test(depois.audit), 'ssh-audit sem nenhuma linha [fail]', 'o guia de endurecimento do passo 2, item 6')
  const abertas = Object.entries(portas(depois.nmap)).filter(([, e]) => e === 'open').map(([p]) => p)
  const fora = abertas.filter((p) => !['22', '80', '443'].includes(p))
  r.item(abertas.includes('22') && !fora.length, `portas abertas no fim: ${abertas.join(', ') || 'nenhuma'}`, `não deviam: ${fora.join(', ') || 'a 22 sumiu; a medição pegou a máquina certa?'}`)
  const sshd = (depois.sshd ?? '').toLowerCase()
  for (const k of ['passwordauthentication', 'kbdinteractiveauthentication', 'permitrootlogin']) r.item(new RegExp(`^${k} no$`, 'm').test(sshd), `sshd -T: ${k} no`)
  const i = medicoes.findIndex((m) => portas(m.nmap)['5432'] === 'open')
  r.item(i >= 0, 'uma medição mostra a 5432 open (a porta que fura o ufw)', 'meça com outro rótulo logo depois do docker run com -p 5432:5432')
  if (i >= 0) r.item(medicoes.slice(i + 1).some((m) => portas(m.nmap)['5432'] !== 'open'), 'e uma medição posterior, sem ela aberta')
}

export function conferir() {
  const r = new Relatorio('11.2', 'Conferência da 11.2: a vps antes e depois')
  const pastas = existsSync(EVIDENCIAS) ? readdirSync(EVIDENCIAS).filter((f) => f.startsWith('11-2-') && existsSync(join(EVIDENCIAS, f, 'nmap.txt'))) : []
  const medicoes = pastas.map((f) => ({ rotulo: f.slice(5), dir: join(EVIDENCIAS, f) }))
    .map((m) => ({ ...m, hora: statSync(join(m.dir, 'nmap.txt')).mtimeMs, nmap: ler(m.dir, 'nmap.txt'), audit: ler(m.dir, 'ssh-audit.txt'), sshd: ler(m.dir, 'sshd.txt'), lynis: ler(m.dir, 'lynis.txt') }))
    .sort((a, b) => a.hora - b.hora)
  analisar(r, medicoes)
  console.log('\nCom o tutor: os avisos do ssh-audit que ficaram e as três sugestões do Lynis que você não seguiu, com o motivo.')
  return r.fechar()
}
