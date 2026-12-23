// ESTE É UM DOS QUATRO ARQUIVOS QUE VOCÊ MUDA.
//
// O servidor chama receberAviso() para cada POST /webhooks/pagamento e responde com o status que você devolver.
//   corpoCru     os bytes que chegaram, sem nenhuma transformação
//   cabecalhos   'webhook-id', 'webhook-timestamp', 'webhook-signature'
//
// Já está pronto para você usar:
//   conferirAssinatura({ corpoCru, cabecalhos })   devolve true ou false (assinatura e janela de 5 minutos)
//   emTransacao(async (cliente) => { ... })        tudo o que passar por `cliente` vale junto, ou nada vale
//   enfileirar(cliente, tarefa)                    põe a tarefa na fila, dentro da sua transação

import { emTransacao } from './nao-mexa/banco.mjs'
import { consultarPagamento, creditar } from './nao-mexa/efeito.mjs'
import { conferirAssinatura } from './nao-mexa/assinatura.mjs'
import { enfileirar } from './nao-mexa/fila.mjs'

export async function receberAviso({ corpoCru, cabecalhos }) {
  const avisoId = cabecalhos['webhook-id']
  const aviso = JSON.parse(corpoCru.toString('utf8'))

  const pagamento = await consultarPagamento(aviso.data.pagamentoId)
  await emTransacao((cliente) => creditar(cliente, { avisoId, pagamento }))

  return { status: 200 }
}
