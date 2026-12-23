// NÃO MEXA. O que o medir.mjs e o rajada.mjs têm em comum.
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { subirBanco, subirPdf } from './sistema.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const aberta = (porta) => new Promise((ok) => { const s = net.connect(porta, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true) }); s.once('error', () => ok(false)) })

// Sobe tudo, roda `fazer` e desliga tudo, mesmo se der erro.
export async function comSistema(fazer) {
  if (await aberta(4540)) throw new Error('a porta 4540 está em uso: feche o outro programa deste laboratório')
  const banco = await subirBanco()
  const pdf = await subirPdf()
  const servidor = spawn(process.execPath, [path.join(import.meta.dirname, '..', 'servidor.mjs')], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true })
  try {
    for (let i = 0; !(await aberta(4540)); i++) {
      if (i > 100 || servidor.exitCode !== null) throw new Error('o servidor.mjs não abriu a porta 4540')
      await dormir(100)
    }
    await fazer({ banco, pdf })
  } finally {
    servidor.kill()
    await pdf.parar()
    await banco.parar()
  }
}
export const agenda = (i) => ({ alvo: `http://127.0.0.1:4540/agenda?clinica=${1 + i % 200}&dia=2026-12-${String(1 + i % 28).padStart(2, '0')}` })
