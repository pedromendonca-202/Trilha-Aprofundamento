// É este que você muda. Diz se UMA tentativa passou.
//
//   caso.mensagem   o que a pessoa escreveu
//   caso.agenda     o que deveria estar gravado no fim: uma lista, vazia quando o certo é perguntar
//   saida           o JSON que o modelo devolveu
//   agenda          o que ficou gravado de verdade, no mesmo formato de caso.agenda
//   resposta        o que a pessoa leu
//
// Devolva { passou: true } ou { passou: false, motivo: 'uma frase que ajude quem for ler' }.

export function avaliar({ caso, saida, agenda, resposta }) {
  for (const campo of ['intencao', 'servico', 'data', 'hora']) {
    if (!(campo in saida)) return { passou: false, motivo: `falta o campo ${campo}` }
  }
  return { passou: true }
}
