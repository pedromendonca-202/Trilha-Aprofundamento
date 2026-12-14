// A porta do site: o motor envia o evento de entrega para cá, como texto, pela rede.
import { banco, type EntregaGravada } from '../banco.ts'

export function receber(texto: string): { status: number } {
  const entrega = JSON.parse(texto) as EntregaGravada
  banco.entregas.push(entrega)
  return { status: 200 }
}
