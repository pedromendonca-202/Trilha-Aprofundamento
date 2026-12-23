import fs from 'node:fs'

export type Entendido = { acao: 'marcar' | 'cancelar' | 'outro'; servico: string | null; inicio: string | null }
export type Modelo = (entrada: { instrucao: string; mensagem: string }) => Promise<{ texto: string; tokens: number }>

const PROMPT = new URL('../prompts/entender-pedido.md', import.meta.url)

export async function entender(mensagem: string, modelo: Modelo): Promise<{ pedido: Entendido; tokens: number }> {
  const r = await modelo({ instrucao: fs.readFileSync(PROMPT, 'utf8'), mensagem })
  return { pedido: JSON.parse(r.texto) as Entendido, tokens: r.tokens }
}
