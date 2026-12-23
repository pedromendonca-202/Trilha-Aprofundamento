// É ESTE QUE VOCÊ MUDA (só a `minha`). Como o Agendê se divide em programas, para marcar uma consulta.
//
// Cada lista de dentro de `programas` é um processo separado. Módulos na mesma lista conversam por chamada de função; em
// listas diferentes, pela rede. O pedido sempre chega ao programa que tem a `agenda`.
// `depois`: os módulos que rodam depois da resposta. A pessoa não espera por eles, e a falha deles não derruba o pedido.

export const divisoes = {
  'uma-peca': {
    programas: [['agenda', 'cobranca', 'prontuario', 'ia', 'aviso']],
    depois: [],
  },
  'cinco-servicos': {
    programas: [['agenda'], ['cobranca'], ['prontuario'], ['ia'], ['aviso']],
    depois: [],
  },

  // A sua. Ela nasce igual à de cinco serviços.
  minha: {
    programas: [['agenda'], ['cobranca'], ['prontuario'], ['ia'], ['aviso']],
    depois: [],
  },
}
