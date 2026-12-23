// É ESTE QUE VOCÊ MUDA (parte B).
//
// Cada mensagem que chega no WhatsApp vira um trabalho na fila "atender". Cinco trabalhadores pegam os trabalhos, pedem a
// resposta à IA e a enviam ao paciente. Uma mensagem é { conversa, numero, texto }.

// As opções da fila (createQueue do pg-boss). Uma mensagem que falha é tentada mais uma vez, um segundo depois.
export const fila = { retryLimit: 1, retryDelay: 1 }

// As opções de cada trabalho (send do pg-boss).
export const opcoes = (mensagem) => ({})

// Quando as tentativas acabam, a fila põe uma CÓPIA da mensagem em "atender-mortas", e a cópia chega aqui.
//   morta.data      a mensagem         morta.sourceId   o id do trabalho original, em "atender"
//   anotar(motivo)  grava em para_alguem_olhar, a lista que uma pessoa lê
export async function quandoDesistir(morta, { boss, anotar }) {
  await anotar('a IA falhou nas duas tentativas')
}
