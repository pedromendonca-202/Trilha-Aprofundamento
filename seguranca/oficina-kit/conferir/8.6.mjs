// Aula 8.6: os workflows corrigidos. Uso: ./oficina conferir 8.6 <pasta do repositório>
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Aviso, Relatorio, rodar } from '../ferramentas/comum.mjs'
import { garantir } from '../ferramentas/binarios.mjs'

/** Lê os workflows sem dependência de parser: basta o recuo para achar run:, uses: e permissions:. */
export function analisarWorkflow(yaml) {
  const linhas = yaml.replace(/\r/g, '').split('\n')
  const usos = [], expressoes = []
  let bloco = null // recuo do "run:" em bloco (| ou >)
  for (const bruta of linhas) {
    const recuo = bruta.search(/\S/)
    if (bloco !== null && recuo !== -1 && recuo <= bloco) bloco = null
    const l = bloco === null ? bruta.replace(/(^|\s)#.*$/, '') : bruta
    const uso = l.match(/^\s*-?\s*uses:\s*['"]?([^\s'"]+)/)
    if (uso) usos.push(uso[1])
    const run = l.match(/^(\s*(?:-\s+)?)run:\s*(.*)$/)
    const trecho = run ? run[2] : bloco !== null ? l : ''
    expressoes.push(...(trecho.match(/\$\{\{[^}]*\b(github\.event\.[\w.[\]*]+|github\.head_ref|inputs\.\w+)[^}]*\}\}/g) ?? []))
    if (run && /^[|>]/.test(run[2])) bloco = run[1].length
  }
  const semComentario = linhas.map((l) => l.replace(/(^|\s)#.*$/, ''))
  const topo = semComentario.some((l) => /^permissions\s*:/.test(l))
  // Jobs: chaves com o primeiro recuo dentro de "jobs:".
  const ini = semComentario.findIndex((l) => /^jobs\s*:/.test(l))
  const corpo = ini < 0 ? [] : semComentario.slice(ini + 1)
  const passo = corpo.find((l) => l.trim())?.search(/\S/) ?? 2
  const jobs = {}
  let atual
  for (const l of corpo) {
    if (l.trim() && l.search(/\S/) === 0) break
    const nome = l.match(/^(\s+)([\w-]+)\s*:\s*$/)
    if (nome && nome[1].length === passo) { atual = nome[2]; jobs[atual] = false } else if (atual && /^\s+permissions\s*:/.test(l) && l.search(/\S/) > passo) jobs[atual] = true
  }
  return { usos, expressoes, permissoes: topo || (Object.keys(jobs).length > 0 && Object.values(jobs).every(Boolean)), alvoDePr: semComentario.some((l) => /pull_request_target/.test(l)) }
}
export const fixadaPorSha = (uso) => uso.startsWith('./') || /@[0-9a-f]{40}$/.test(uso) || /^docker:\/\/.+@sha256:[0-9a-f]{64}$/.test(uso)

export function conferir([pasta]) {
  const raiz = resolve(pasta ?? '')
  const dir = join(raiz, '.github', 'workflows')
  if (!pasta || !existsSync(dir)) throw new Aviso('Diga a pasta do repositório: lab-8-6/verificar.sh <pasta>. Ela precisa ter .github/workflows.', 2)
  const r = new Relatorio('8.6', `Conferência da 8.6: ${raiz}`)
  const arquivos = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
  if (!r.item(arquivos.length, 'há workflows para conferir')) return r.fechar()
  const z = rodar(garantir('zizmor'), ['--offline', '--strict-collection', '--color', 'never', '--min-severity', 'high', raiz], { capturar: true, tolera: true })
  r.item(z.codigo === 0, 'zizmor sem achado de severidade alta', z.codigo >= 11 ? 'veja quais: lab-8-6/zizmor.sh <pasta> --min-severity high' : `o zizmor não rodou direito (código ${z.codigo}): ${z.erro.slice(0, 300)}`)
  const lock = existsSync(join(dir, 'actions.lock'))
  for (const f of arquivos) {
    const a = analisarWorkflow(readFileSync(join(dir, f), 'utf8'))
    const soltas = a.usos.filter((u) => !fixadaPorSha(u))
    r.item(lock || !soltas.length, `${f}: toda ação fixada por SHA completo${lock ? ' (há actions.lock)' : ''}`, soltas.join(', '))
    r.item(a.permissoes, `${f}: permissions: no topo ou em cada job`)
    r.item(!a.expressoes.length, `${f}: nenhum valor do evento dentro de run:`, `${a.expressoes.join(', ')}. Passe por env: e use "$VARIAVEL"`)
    if (a.alvoDePr) r.aviso(`${f} ainda usa pull_request_target: precisa de um motivo escrito`)
  }
  console.log('\nCom o tutor: o INJETADO-42 no log de antes, o título literal no de depois, e a política de eventos dos seus repositórios públicos.')
  return r.fechar()
}
