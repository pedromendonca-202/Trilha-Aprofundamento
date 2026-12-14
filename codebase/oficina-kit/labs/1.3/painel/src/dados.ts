import fs from 'node:fs'
import path from 'node:path'
import type { Dados } from './tipos.ts'

const ARQUIVO = process.env.FAROL_DADOS || path.join(import.meta.dirname, '..', 'dados', 'farol.json')

export function lerDados(): Dados {
  return JSON.parse(fs.readFileSync(ARQUIVO, 'utf8')) as Dados
}

export function gravarDados(dados: Dados): void {
  fs.writeFileSync(`${ARQUIVO}.novo`, `${JSON.stringify(dados, null, 2)}\n`)
  fs.renameSync(`${ARQUIVO}.novo`, ARQUIVO)
}

export function achar<T extends { id: string }>(lista: T[], id: string, oQue: string): T {
  const item = lista.find((i) => i.id === id)
  if (!item) throw new Error(`Não existe ${oQue} com o código ${id}`)
  return item
}

export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000)
}
