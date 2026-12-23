// É este que você muda. Junta listas ordenadas numa só (RRF, reciprocal rank fusion).
//
// listas: [[7, 3, 9], [3, 12, 7]]   cada uma com ids, do melhor para o pior
// Cada id ganha 1 / (k + posição) em cada lista em que aparece (a primeira posição é 1). Devolva os ids, da maior soma para a menor.
export function fundir(listas, { k = 60, limite = 5 } = {}) {
  return listas[0].slice(0, limite)
}
