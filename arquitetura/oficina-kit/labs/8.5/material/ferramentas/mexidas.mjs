// O que o histórico do Git conta: quem muda muito, qual o tamanho, e quem muda junto. Sem Java: é o princípio do code-maat.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const REPO = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '..', 'prontinho'))
const log = execFileSync('git', ['log', '--no-merges', '--no-renames', '--name-only', '--format=%x00'], { cwd: REPO, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 })
const commits = log.split('\0').map((c) => c.trim().split('\n').filter(Boolean)).filter((c) => c.length)
const vezes = new Map()
const pares = new Map()
for (const arquivos of commits) {
  for (const a of arquivos) vezes.set(a, (vezes.get(a) ?? 0) + 1)
  // Commit que toca o projeto inteiro (o primeiro, uma formatação) não diz quem anda junto.
  if (arquivos.length <= 12) for (const a of arquivos) for (const b of arquivos) if (a < b) pares.set(`${a}\0${b}`, (pares.get(`${a}\0${b}`) ?? 0) + 1)
}
const vivos = [...vezes].filter(([a]) => /\.(m?[jt]sx?|sql|py)$/.test(a) && fs.existsSync(path.join(REPO, a)))
  .map(([a, n]) => ({ a, n, linhas: fs.readFileSync(path.join(REPO, a), 'utf8').split('\n').length - 1 }))
console.log(`${commits.length} commits\n\nmudanças  linhas  produto  arquivo`)
for (const v of vivos.sort((x, y) => y.n * y.linhas - x.n * x.linhas).slice(0, 8)) console.log(`${String(v.n).padEnd(9)} ${String(v.linhas).padEnd(7)} ${String(v.n * v.linhas).padEnd(8)} ${v.a}`)
console.log('\nMudam juntos (vezes juntos, e quanto isso é das mudanças do que muda menos)')
const nomes = new Set(vivos.map((v) => v.a))
for (const [par, n] of [...pares].filter(([p, n]) => n >= 3 && p.split('\0').every((a) => nomes.has(a))).sort((x, y) => y[1] - x[1]).slice(0, 6)) {
  const [a, b] = par.split('\0')
  console.log(`${String(n).padEnd(4)} ${Math.round((100 * n) / Math.min(vezes.get(a), vezes.get(b)))}%  ${a} + ${b}`)
}
