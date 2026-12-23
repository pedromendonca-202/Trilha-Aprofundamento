// ESTE É UM DOS QUATRO ARQUIVOS QUE VOCÊ MUDA.
//
// O provedor chama decidir() depois de cada tentativa de entregar um aviso, e obedece:
//   { acao: 'entregue' }                    o destino confirmou; acabou
//   { acao: 'repetir', emSegundos: 300 }    tenta de novo daqui a 300 segundos
//   { acao: 'desistir' }                    nunca mais tenta este aviso
//
// O que chega:
//   tentativa       1 na primeira, 2 na segunda...
//   status          o código HTTP que voltou, ou null se ninguém respondeu a tempo
//   idadeSegundos   há quanto tempo o aviso existe
//
// Pense em segundos de verdade. O relógio do laboratório corre mil vezes mais rápido nesta espera: uma hora passa em 3,6 s.

export function decidir({ tentativa, status, idadeSegundos }) {
  if (status >= 200 && status < 300) return { acao: 'entregue' }
  if (tentativa < 3) return { acao: 'repetir', emSegundos: 0 }
  return { acao: 'desistir' }
}
