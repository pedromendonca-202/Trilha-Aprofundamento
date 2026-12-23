// É este que você muda. Transforma tentativas em números e decide se a versão nova pode ir para produção.

// Quantas vezes cada caso roda.
export const TENTATIVAS = 1

// casos: [{ id: 'c01', tentativas: [true, false, true] }, ...]   (true: aquela tentativa passou)
// Devolva { taxa, passTodas }, os dois de 0 a 1:
//   taxa       das tentativas todas, quantas passaram
//   passTodas  dos casos, em quantos TODAS as tentativas passaram (com 3 tentativas, é o pass^3)
export function resumir(casos) {
  const todas = casos.flatMap((c) => c.tentativas)
  return { taxa: todas.filter(Boolean).length / todas.length, passTodas: null }
}

// Compara a versão em produção com a candidata, casos no mesmo formato de cima.
// Devolva os ids dos casos que passavam em todas as tentativas e deixaram de passar em todas.
export function regressoes(producao, candidata) {
  return []
}
