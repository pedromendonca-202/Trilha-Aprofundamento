// NÃO MEXA. Troca um arquivo interno do módulo ia pela versão nova, numa cópia, e gera as faturas de novo.
// A sua pasta não muda.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'agende-terca-'))
const ver = (pasta) => {
  const r = spawnSync(process.execPath, ['ver.mjs'], { cwd: pasta, encoding: 'utf8', windowsHide: true, env: { ...process.env, NODE_NO_WARNINGS: '1' } })
  return r.status === 0 ? r.stdout : `não rodou: ${r.stderr.split('\n').find((l) => /Error/.test(l)) ?? r.stderr}\n`
}
try {
  for (const p of ['src', 'ver.mjs', 'package.json']) fs.cpSync(path.join(aqui, p), path.join(copia, p), { recursive: true })
  fs.copyFileSync(path.join(aqui, 'pedido-da-terca', 'historico.ts'), path.join(copia, 'src/modulos/ia/interno/historico.ts'))
  console.log(`Antes do pedido de terça\n${ver(aqui)}\nDepois: a IA parou de guardar o texto das conversas\n${ver(copia)}`)
} finally {
  fs.rmSync(copia, { recursive: true, force: true, maxRetries: 3 })
}
