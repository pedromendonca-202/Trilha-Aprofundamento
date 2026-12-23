// ESTE É UM DOS QUATRO ARQUIVOS QUE VOCÊ MUDA.
//
// A fila chama processar() com cada tarefa que alguém enfileirou. Se a função lançar erro, a fila chama de novo depois.
// Se o programa cair no meio, também: a mesma tarefa pode rodar mais de uma vez.

import { emTransacao } from './nao-mexa/banco.mjs'
import { consultarPagamento, creditar } from './nao-mexa/efeito.mjs'

export async function processar(tarefa) {
  // Hoje ninguém enfileira nada, então isto nunca roda.
}
