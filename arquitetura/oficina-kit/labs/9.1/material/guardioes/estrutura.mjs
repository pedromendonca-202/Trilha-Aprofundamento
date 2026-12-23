// Não mexa. Roda o dependency-cruiser sobre src/ com as regras de regras-de-estrutura.cjs, que é o arquivo que você muda.
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { RAIZ } from './comum.mjs'

const principal = fileURLToPath(import.meta.resolve('dependency-cruiser'))
const programa = path.join(principal, '..', '..', '..', 'bin', 'dependency-cruiser.mjs')
const r = spawnSync(process.execPath, [programa, '--config', 'guardioes/regras-de-estrutura.cjs', '--output-type', 'err-long', 'src'], { cwd: RAIZ, encoding: 'utf8', windowsHide: true })
console.log((r.stdout + r.stderr).trim())
process.exitCode = r.status ?? 1
