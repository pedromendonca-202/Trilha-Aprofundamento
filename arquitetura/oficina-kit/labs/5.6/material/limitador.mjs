// É ESTE QUE VOCÊ MUDA. Deixa o pedido passar ou não? Os dois servidores da api chamam esta função antes de qualquer trabalho.
//   pool     o banco, que os dois servidores enxergam. Já existe a tabela baldes (clinica text primary key, fichas float8, em timestamptz)
//   clinica  quem está pedindo
//   plano    { capacidade, porMinuto }: free é 10 e 10; pro é 100 e 100
// Devolve { passa: true } ou { passa: false, esperar: <segundos até valer a pena tentar de novo> }.

let minuto = 0
let gastos = 0

export async function deixarPassar(pool, clinica, plano) {
  const agora = Math.floor(Date.now() / 60_000)
  if (agora !== minuto) { minuto = agora; gastos = 0 }
  gastos++
  return gastos <= 100 ? { passa: true } : { passa: false, esperar: 60 }
}
