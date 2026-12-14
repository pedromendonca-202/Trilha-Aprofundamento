// Aula 3.3: confere os dois arquivos de hash e o que o hashcat quebrou.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { OFICINA, Relatorio } from '../ferramentas/comum.mjs'

const linhas = (arq) => (existsSync(arq) ? readFileSync(arq, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean) : null)

export function analisar(r, { sha, argon, pot }) {
  if (!sha) r.falhou('sha256.txt existe', 'gere com o seu gerar-hashes.mjs, em ~/oficina/m3')
  else r.item(sha.length === 20 && sha.every((l) => /^[0-9a-f]{64}$/i.test(l)), 'sha256.txt: 20 hashes SHA-256, um por linha, sem mais nada', `${sha.length} linhas`)
  if (!argon) r.falhou('argon2id.txt existe', 'gere com o seu gerar-hashes.mjs, em ~/oficina/m3')
  else {
    const p = argon.map((l) => l.match(/^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([^$]+)\$([^$]+)$/))
    r.item(argon.length === 20 && p.every(Boolean), 'argon2id.txt: 20 linhas no formato PHC ($argon2id$v=19$m=...)', `${p.filter(Boolean).length} de ${argon.length} linhas no formato`)
    const bons = p.filter(Boolean)
    r.item(bons.length && bons.every((m) => +m[1] >= 19456 && +m[2] >= 2 && +m[3] >= 1), 'argon2id com ao menos 19 MiB, t=2, p=1 (m=19456,t=2,p=1)')
    r.item(bons.length && new Set(bons.map((m) => m[4])).size === argon.length, 'um sal diferente por senha')
  }
  const meus = new Set((sha ?? []).map((l) => l.toLowerCase()))
  const caiu = new Set((pot ?? []).map((l) => l.split(':')[0].toLowerCase()).filter((h) => meus.has(h))).size
  r.item(caiu >= 15, `hashcat quebrou ao menos 15 dos SHA-256 (${caiu} de ${meus.size})`, 'em ./kit m3 senhas: hashcat -m 1400 -a 0 sha256.txt listas/10k-most-common.txt')
}

export function conferir([pasta]) {
  const p = resolve(pasta ?? join(OFICINA, 'm3'))
  const r = new Relatorio('3.3', `Conferência da 3.3: ${p}`)
  analisar(r, { sha: linhas(join(p, 'sha256.txt')), argon: linhas(join(p, 'argon2id.txt')), pot: linhas(join(p, 'hashcat.potfile')) })
  console.log('\nCom o tutor: a sua tabela (formato, tentativas por segundo, quantas caíram, tempo da lista) e a explicação pelo custo.')
  return r.fechar()
}
