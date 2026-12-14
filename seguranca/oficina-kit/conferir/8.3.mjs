// Aula 8.3: postinstall, pnpm e SBOM. Trabalha numa cópia do app/, para não mexer no que o aluno deixou.
import { copyFileSync, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { EVIDENCIAS, KIT, Relatorio, rodar } from '../ferramentas/comum.mjs'

export function analisarWorkspace(yaml) {
  const idade = Number(yaml.match(/^\s*minimumReleaseAge\s*:\s*(\d+)/m)?.[1] ?? 0)
  const linha = yaml.match(/^\s+['"]?cores-utilitarias['"]?\s*:\s*(\S.*)$/m)?.[1]?.trim()
  const excecao = /minimumReleaseAgeExclude\s*:[^]*?cores-utilitarias/.test(yaml)
  return { idade, aprovado: linha === 'true' || /^onlyBuiltDependencies[^]*cores-utilitarias/m.test(yaml), recusado: linha === 'false', excecao }
}

export async function conferir() {
  const r = new Relatorio('8.3', 'Conferência da 8.3: scripts de instalação, cooldown e SBOM')
  const no_ar = await fetch('http://127.0.0.1:4873/cores-utilitarias').then((x) => x.ok, () => false)
  if (!r.item(no_ar, 'o registro local responde, com o pacote', 'suba com: lab-8-3/subir.sh')) return r.fechar()

  const marca = join(EVIDENCIAS, 'postinstall-rodou.txt')
  const guardada = existsSync(marca) ? `${marca}.guardado` : null
  const tmp = mkdtempSync(join(tmpdir(), 'lab-8-3-'))
  try {
    if (guardada) { copyFileSync(marca, guardada); rmSync(marca) }
    for (const a of ['package.json', '.npmrc', 'index.js']) cpSync(join(KIT, 'lab-8-3', 'app', a), join(tmp, a))
    const npm = (...a) => rodar('npm', [...a, '--no-audit', '--no-fund'], { cwd: tmp, capturar: true, tolera: true })
    r.item(npm('install').codigo === 0 && existsSync(marca), 'com npm install, o postinstall roda e deixa o arquivo')
    rmSync(marca, { force: true }); rmSync(join(tmp, 'node_modules'), { recursive: true, force: true })
    r.item(npm('ci', '--ignore-scripts').codigo === 0 && !existsSync(marca), 'com npm ci --ignore-scripts, o pacote instala e o arquivo não aparece')
  } finally {
    rmSync(tmp, { recursive: true, force: true }); rmSync(marca, { force: true })
    if (guardada) { copyFileSync(guardada, marca); rmSync(guardada) }
  }

  const w = analisarWorkspace(readFileSync(join(KIT, 'lab-8-3', 'app', 'pnpm-workspace.yaml'), 'utf8'))
  r.item(w.idade > 0, 'pnpm-workspace.yaml: minimumReleaseAge maior que zero', 'escreva minimumReleaseAge: 1440 (minutos)')
  r.item(!w.aprovado, 'pnpm-workspace.yaml: o script de cores-utilitarias não está aprovado', 'em allowBuilds, deixe false')
  if (!w.recusado) r.aviso('a recusa do script não está escrita em allowBuilds: o pnpm vai parar e perguntar de novo')
  r.item(!w.excecao, 'pnpm-workspace.yaml: sem exceção de idade para cores-utilitarias', 'apague as linhas dele em minimumReleaseAgeExclude')

  const sboms = existsSync(EVIDENCIAS) ? readdirSync(EVIDENCIAS).filter((f) => /^sbom.*\.json$/.test(f)) : []
  const bons = sboms.filter((f) => { try { const j = JSON.parse(readFileSync(join(EVIDENCIAS, f), 'utf8')); return j.bomFormat === 'CycloneDX' && j.components?.length } catch { return false } })
  r.item(bons.length, 'há um SBOM CycloneDX com componentes nas evidências', 'gere com: lab-8-3/sbom.sh <pasta do seu projeto>')
  console.log('\nCom o tutor: por que a mesma instalação passou e depois foi recusada no passo 4, e a decisão com prazo de cada achado do osv-scanner.')
  return r.fechar()
}
