// Aula 15.1: o pipeline do aluno no main, em cada uma das seis falhas isoladas e na sétima.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { OFICINA, Relatorio, rodar } from '../ferramentas/comum.mjs'

const REPO = join(OFICINA, 'template-15-1'), RAMO = 'falhas-15-1'
export const ETAPAS = ['segredos', 'regras', 'dependencias', 'workflows', 'imagem', 'cabecalhos', 'rotas']
// A ordem é a dos commits do falhas.sh.
const DEVIA = ['segredos', 'regras', 'dependencias', 'workflows', 'imagem', 'cabecalhos']

/** Lê o resumo do rodar.sh: { etapa: 'passou' | 'BARROU' | 'aviso' } */
export const lerResumo = (saida) => Object.fromEntries([...saida.slice(saida.lastIndexOf('== resumo')).matchAll(/^(\w+): (passou|BARROU|aviso)/gm)].map((m) => [m[1], m[2]]))

export async function conferir() {
  const r = new Relatorio('15.1', 'Conferência da 15.1: o pipeline e as seis falhas (leva uns minutos)')
  const git = (args, cwd = REPO) => rodar('git', args, { cwd, capturar: true, tolera: true })
  if (!r.item(existsSync(join(REPO, '.git')), 'o template existe', 'crie com: lab-15-1/preparar.sh')) return r.fechar()
  if (!r.item(git(['status', '--porcelain']).saida === '', 'tudo está gravado em commit', 'a conferência olha os commits: git add -A && git commit -m "pipeline"')) return r.fechar()
  const commits = git(['rev-list', '--reverse', `main..${RAMO}`]).saida.split('\n').filter(Boolean)
  if (!r.item(commits.length === 6, 'o ramo das falhas tem seis commits', 'crie com: lab-15-1/falhas.sh')) return r.fechar()

  const tmp = mkdtempSync(join(tmpdir(), 'lab-15-1-'))
  /** Um clone só com o main, e por cima dele uma mudança. Devolve o resumo do pipeline. */
  const ensaiar = (nome, mudar) => {
    const d = join(tmp, nome)
    git(['clone', '-q', '--single-branch', '-b', 'main', REPO, d], tmp)
    git(['config', 'user.name', 'conferir'], d); git(['config', 'user.email', 'conferir@oficina.invalid'], d)
    const ok = mudar ? mudar(d) : true
    rodar('cp', ['-r', join(REPO, 'node_modules'), d])
    const ini = Date.now(), x = rodar('bash', ['ci/rodar.sh'], { cwd: d, capturar: true, tolera: true })
    return { ok, codigo: x.codigo, segundos: Math.round((Date.now() - ini) / 1000), etapas: lerResumo(x.saida) }
  }
  try {
    const m = ensaiar('main')
    const faltam = ETAPAS.filter((e) => !m.etapas[e]), paradas = ETAPAS.filter((e) => m.etapas[e] && m.etapas[e] !== 'passou')
    r.item(!faltam.length, 'as sete etapas rodaram no main', `não achei no resumo: ${faltam.join(', ')}`)
    r.item(m.codigo === 0 && !paradas.length, 'no main, todas passam e o script termina com zero', paradas.length ? `paradas: ${paradas.join(', ')}` : `terminou com ${m.codigo}`)
    r.item(m.segundos < 600, `o pipeline inteiro leva menos de dez minutos (${m.segundos} s)`)
    if (faltam.length || paradas.length) return r.fechar()
    commits.forEach((c, i) => {
      const titulo = git(['log', '-1', '--format=%s', c]).saida
      const x = ensaiar(`f${i}`, (d) => git(['fetch', '-q', REPO, RAMO], d).codigo === 0 && git(['cherry-pick', c], d).codigo === 0)
      const barraram = ETAPAS.filter((e) => x.etapas[e] === 'BARROU')
      r.item(x.ok && x.codigo !== 0 && barraram.includes(DEVIA[i]), `"${titulo}": barrado por ${barraram.join(', ') || 'ninguém'}`,
        !x.ok ? 'o commit não se aplica sobre o seu main: você mudou a mesma linha' : `devia parar em "${DEVIA[i]}" (veio ${x.etapas[DEVIA[i]]}): a ferramenta não viu, viu e terminou com zero, ou não rodou?`)
    })
    const s = ensaiar('setima', (d) => { const a = join(d, 'src/dados.mjs'), t = readFileSync(a, 'utf8'); writeFileSync(a, t.replace(/p\.id === id && p\.loja === loja/, 'p.id === id')); git(['commit', '-qam', 'simplifica a busca'], d); return readFileSync(a, 'utf8') !== t })
    const so = ETAPAS.filter((e) => s.etapas[e] === 'BARROU')
    r.item(s.ok && so.join() === 'rotas', `a sétima, sem a checagem de loja, só para em "rotas" (parou em ${so.join(', ') || 'ninguém'})`)
  } finally { rmSync(tmp, { recursive: true, force: true }) }
  console.log('\nCom o tutor: a tabela de previsões, o que você poria em "avisa", e a política de vulnerabilidades.')
  return r.fechar()
}
