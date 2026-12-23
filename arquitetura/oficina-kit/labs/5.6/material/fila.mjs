// É ESTE QUE VOCÊ MUDA. A fila dos resumos feitos por IA: como o pedido entra e como os dois workers dividem o trabalho.
export const FILA = 'resumos'

export const colocarNaFila = (boss, { clinica }) => boss.send(FILA, { clinica })

// Cada worker faz até 3 resumos ao mesmo tempo. São dois workers: 6 no total.
export const OPCOES_DO_WORKER = { localConcurrency: 3 }
