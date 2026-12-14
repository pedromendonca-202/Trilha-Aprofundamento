// Confere o ~/.claude/settings.json pedido na 0.2. Sai com 0 se está como o roteiro pede.
import { readFileSync } from 'node:fs'
const arquivo = process.argv[2]
let cfg
try { cfg = JSON.parse(readFileSync(arquivo, 'utf8')) } catch (e) {
  console.log(e.code === 'ENOENT' ? 'o arquivo não existe (bloco 9 do roteiro)' : `não é JSON válido: ${e.message}`)
  process.exit(1)
}
const falta = []
for (const r of ['Read(//**/.env)', 'Read(//**/.env.*)', 'Read(~/**/.env)', 'Read(~/**/.env.*)', 'Read(~/.ssh/**)', 'Read(~/.aws/**)']) {
  if (!cfg.permissions?.deny?.includes(r)) falta.push(`deny ${r}`)
}
if (!cfg.permissions?.ask?.includes('Bash(git push *)')) falta.push('ask Bash(git push *)')
if (cfg.sandbox?.enabled !== true) falta.push('sandbox.enabled: true')
if (falta.length) { console.log(`falta: ${falta.join('; ')}`); process.exit(1) }
