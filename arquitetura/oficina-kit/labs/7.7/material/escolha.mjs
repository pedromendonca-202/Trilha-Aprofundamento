// É este que você muda. Como se mede e como se escolhe.

// Quantas vezes cada mensagem é perguntada a cada modelo.
export const REPETICOES = 1

// Recebe as linhas da tabela e devolve o nome do modelo escolhido, ou null se nenhum serve.
//   { modelo, acerto (0 a 1), passaEmTodas (0 a 1), criticosErrados, custoPorMil, p50 }
// criticosErrados: quantos casos de urgência erraram em pelo menos uma das repetições.
export function escolher(linhas) {
  const servem = linhas.filter((l) => l.acerto >= 0.9)
  servem.sort((a, b) => a.custoPorMil - b.custoPorMil)
  return servem[0]?.modelo ?? null
}
