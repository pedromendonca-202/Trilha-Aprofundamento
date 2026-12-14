import fs from 'node:fs'
import path from 'node:path'

// O motor reenvia quando a rede cai, então o mesmo evento chega duas vezes: vale o primeiro de cada id.
export function lerEventos(pasta) {
  const arquivo = path.join(pasta, 'eventos.jsonl')
  if (!fs.existsSync(arquivo)) throw new Error(`PAINEL-2: não achei ${arquivo}`)
  const eventos = new Map()
  let ignorados = 0
  fs.readFileSync(arquivo, 'utf8').split('\n').forEach((linha, i) => {
    if (!linha.trim()) return
    try {
      const evento = JSON.parse(linha)
      if (!eventos.has(evento.id)) eventos.set(evento.id, evento)
    } catch {
      ignorados++
      console.error(`PAINEL-3: linha ${i + 1} de ${arquivo} ilegível, ignorada`)
    }
  })
  return { eventos: [...eventos.values()], ignorados }
}
