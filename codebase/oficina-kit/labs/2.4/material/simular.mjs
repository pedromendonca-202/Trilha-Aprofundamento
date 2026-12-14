// O simulador de acessos da Farol. Lê acessos.json e trabalho.json, e não fala com a internet nem com conta nenhuma.
//
//   node labs/2.4/simular.mjs                                  o resumo dos três olhares
//   node labs/2.4/simular.mjs sair caio                        Caio sai da empresa hoje: o que para, e o que continua aberto para ele
//   node labs/2.4/simular.mjs alcance                          quem pode mais, ou menos, do que o trabalho pede
//   node labs/2.4/simular.mjs main                             onde a main tem trava de verdade
//   node labs/2.4/simular.mjs dono <caminho> --arquivo <CODEOWNERS>     quem é chamado para revisar esse arquivo
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const FORCA = { none: 0, read: 1, triage: 2, write: 3, maintain: 4, admin: 5 }
const lista = (nomes) => nomes.join(', ') || 'ninguém'
const eTokenPessoal = (c) => c.tipo === 'token pessoal'

// O cargo que vale para uma pessoa num repositório: o maior entre ser dona, a permissão-base, os times e o acesso direto.
export function cargo(a, pessoa, repo) {
  const org = a.organizacao
  const r = a.repositorios[repo]
  if (r.conta !== org.nome) return r.conta === pessoa ? 'admin' : r.acesso[pessoa] ?? 'none'
  if (org.donos.includes(pessoa)) return 'admin'
  const daOrganizacao = org.membros.includes(pessoa)
  const cargos = daOrganizacao ? [org.permissaoBase] : []
  for (const [quem, dado] of Object.entries(r.acesso)) {
    if (quem === pessoa || (daOrganizacao && a.times[quem]?.includes(pessoa))) cargos.push(dado)
  }
  return cargos.reduce((maior, c) => (FORCA[c] > FORCA[maior] ? c : maior), 'none')
}
export const escreve = (a, pessoa, repo) => FORCA[cargo(a, pessoa, repo)] >= FORCA.write

const pessoasDe = (a) => [...new Set([...a.organizacao.membros, ...a.organizacao.donos])]
const ativos = (a) => Object.keys(a.repositorios).filter((r) => !a.repositorios[r].arquivado)

export function trava(a, repo) {
  const r = a.repositorios[repo]
  const regras = a.regrasDaMain
  const faltas = []
  if (r.conta !== a.organizacao.nome) faltas.push(`está na conta pessoal de ${r.conta}, fora das regras da organização`)
  if (a.organizacao.plano === 'free' && r.visibilidade !== 'publico') faltas.push('no plano free, a regra não vale em repositório privado')
  if (!regras.exigirPR) faltas.push('aceita push direto')
  if (!regras.checagemExigida) faltas.push('junta com a checagem vermelha')
  if (!regras.bloquearForcePush) faltas.push('aceita reescrever o histórico')
  if (regras.podemIgnorar.length) faltas.push(`não vale para ${lista(regras.podemIgnorar)}`)
  return faltas
}

// O que acontece no dia em que a pessoa sai.
export function sair(a, pessoa) {
  const para = []
  const aberto = []
  const restam = pessoasDe(a).filter((p) => p !== pessoa)
  const donosQueFicam = a.organizacao.donos.filter((p) => p !== pessoa)

  if (!donosQueFicam.length) para.push('GitHub: ninguém mais é dono da organização. Não dá para convidar, remover nem mudar regra')
  for (const repo of ativos(a)) {
    if (a.repositorios[repo].conta === pessoa) { para.push(`repositório ${repo}: está na conta pessoal de ${pessoa} e vai embora junto`); continue }
    const escrevem = restam.filter((p) => escreve(a, p, repo))
    if (!escrevem.length) para.push(`repositório ${repo}: ninguém que fica pode escrever nele`)
    else if (a.regrasDaMain.exigirPR && escrevem.length <= a.regrasDaMain.aprovacoes) para.push(`repositório ${repo}: só ${lista(escrevem)} escreve, e ninguém aprova o próprio PR`)
  }
  for (const c of a.credenciais) if (eTokenPessoal(c) && c.de === pessoa) para.push(`${c.nome}: o token é de ${pessoa} e morre com o acesso de ${pessoa}`)
  for (const [nome, s] of Object.entries(a.servicos)) {
    if (s.donos.includes(pessoa) && s.donos.length === 1) para.push(`${nome}: ${pessoa} é a única pessoa dona da conta; sem ela, ninguém decide nada por lá`)
  }

  const fechado = []
  const fechaAlguem = (alvo, podem) => {
    const passo = a.roteiroDeSaida.find((p) => p.fechar === alvo && String(p.como ?? '').trim().length > 3 && (p.quemPodeFazer ?? []).some((q) => podem.includes(q)))
    if (passo) fechado.push(`${alvo}: ${passo.como} (${lista(passo.quemPodeFazer.filter((q) => podem.includes(q)))})`)
    return Boolean(passo)
  }
  if (!fechaAlguem('github', donosQueFicam)) aberto.push('github: ninguém combinado para tirar a pessoa da organização (só quem é dono consegue)')
  for (const [nome, s] of Object.entries(a.servicos)) {
    if (![...s.donos, ...s.outros].includes(pessoa)) continue
    if (!fechaAlguem(nome, s.donos.filter((p) => p !== pessoa))) aberto.push(`${nome}: a conta lá é outra; sair do GitHub não tira ninguém daqui`)
  }
  for (const c of a.credenciais) {
    if (eTokenPessoal(c) || !c.quemConhece.includes(pessoa)) continue
    if (!fechaAlguem(c.nome, restam)) aberto.push(`${c.nome}: ${pessoa} conhece o valor, e ele continua valendo até alguém trocar`)
  }
  return { para, aberto, fechado }
}

export function alcance(a, t) {
  const sobra = []
  const falta = []
  const donos = a.organizacao.donos
  for (const repo of ativos(a)) {
    for (const p of pessoasDe(a)) {
      const tem = cargo(a, p, repo)
      const precisa = t.quemEscreve[repo].includes(p) ? 'write' : t.quemSoLe[repo]?.includes(p) ? 'read' : 'none'
      if (FORCA[tem] < FORCA[precisa]) falta.push(`${p} em ${repo}: tem ${tem}, precisa de ${precisa}`)
      // Quem é dono pode tudo por definição: a conta dele se discute em porqueDestesDonos. Ler a mais, numa equipe pequena, não é problema.
      else if (!donos.includes(p) && FORCA[tem] >= FORCA.triage && FORCA[tem] > FORCA[precisa]) sobra.push(`${p} em ${repo}: tem ${tem}, precisa de ${precisa}`)
    }
  }
  return { sobra, falta }
}

// CODEOWNERS: vale a última linha que casa com o caminho.
export function regrasDeDono(texto) {
  return texto.split(/\r?\n/)
    .map((l, i) => ({ linha: i + 1, partes: l.replace(/(^|\s)#.*$/, '').trim().split(/\s+/).filter(Boolean) }))
    .filter((r) => r.partes.length)
    .map(({ linha, partes }) => ({ linha, padrao: partes[0], donos: partes.slice(1) }))
}
export function casa(padrao, caminho) {
  const preso = padrao.replace(/\/$/, '').includes('/')
  const pasta = padrao.endsWith('/')
  const miolo = padrao.replace(/^\/|\/$/g, '')
  const re = miolo.split(/(\*\*\/|\*\*|\*|\?)/).map((p) => ({ '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]' })[p] ?? p.replace(/[.+^${}()|[\]\\]/g, '\\$&')).join('')
  // "docs/*" pega docs/a.md, e não docs/sub/b.md; os outros padrões também valem para o que está dentro da pasta.
  const fim = pasta ? '/.+' : /\/\*$/.test(miolo) ? '' : '(?:/.+)?'
  return new RegExp(`^${preso || padrao.startsWith('/') ? '' : '(?:.*/)?'}${re}${fim}$`).test(caminho.replace(/\\/g, '/').replace(/^\.?\//, ''))
}
export const quemRevisa = (regras, caminho) => regras.findLast((r) => casa(r.padrao, caminho))

function ler(nome) { return JSON.parse(fs.readFileSync(new URL(nome, import.meta.url), 'utf8')) }

function mostrar(titulo, linhas, vazio) {
  console.log(`\n${titulo}`)
  for (const l of linhas) console.log(`  - ${l}`)
  if (!linhas.length) console.log(`  ${vazio}`)
}

function principal() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { arquivo: { type: 'string', default: '.github/CODEOWNERS' } } })
  const [comando, alvo] = positionals
  if (comando === 'dono') {
    if (!alvo) throw new Error('diga o caminho: node labs/2.4/simular.mjs dono src/notas/regra.ts --arquivo <CODEOWNERS>')
    const regra = quemRevisa(regrasDeDono(fs.readFileSync(values.arquivo, 'utf8')), alvo)
    console.log(regra ? `${alvo}: vale a linha ${regra.linha} (${regra.padrao}), que chama ${lista(regra.donos)}` : `${alvo}: nenhuma linha casa; ninguém é chamado`)
    return
  }
  const a = ler('./acessos.json')
  const t = ler('./trabalho.json')
  const pessoas = pessoasDe(a)
  if (comando === 'sair') {
    if (!pessoas.includes(alvo)) throw new Error(`quem sai? As pessoas são: ${lista(pessoas)}`)
    const r = sair(a, alvo)
    console.log(`${alvo} sai hoje.`)
    mostrar('PARA:', r.para, 'nada')
    mostrar(`CONTINUA ABERTO para ${alvo}:`, r.aberto, 'nada')
    if (r.fechado.length) mostrar('O ROTEIRO FECHA, e quem faz:', r.fechado)
    return
  }
  if (comando === 'alcance') {
    for (const p of pessoas) console.log(`${p.padEnd(5)} ${ativos(a).map((r) => `${r}: ${cargo(a, p, r)}`).join('   ')}`)
    const r = alcance(a, t)
    mostrar('PODE MAIS do que o trabalho pede:', r.sobra, 'ninguém')
    mostrar('PODE MENOS do que precisa:', r.falta, 'ninguém')
    console.log(`\nDonos da organização, que podem tudo em todos: ${lista(a.organizacao.donos)}`)
    return
  }
  if (comando === 'main') {
    for (const repo of ativos(a)) {
      const faltas = trava(a, repo)
      const nota = t.publicaSozinho.includes(repo) ? ' (o merge publica)' : ''
      console.log(`${repo}${nota}: ${faltas.length ? 'SEM TRAVA' : `trava ligada; aprovações: ${a.regrasDaMain.aprovacoes}; mexeu em pasta com dono, espera o dono: ${a.regrasDaMain.exigirDonoDaPasta ? 'sim' : 'não'}`}`)
      for (const f of faltas) console.log(`  - ${f}`)
    }
    return
  }
  if (comando) throw new Error(`não conheço "${comando}". Os comandos: sair, alcance, main, dono`)
  for (const p of pessoas) { const r = sair(a, p); console.log(`${p} sai hoje: ${r.para.length} coisa(s) param, ${r.aberto.length} continua(m) aberta(s)`) }
  const al = alcance(a, t)
  console.log(`alcance: ${al.sobra.length} acesso(s) a mais, ${al.falta.length} a menos`)
  console.log(`main sem trava em: ${lista(ativos(a).filter((r) => trava(a, r).length))}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { principal() } catch (e) { console.error(e.message); process.exitCode = 2 }
}
