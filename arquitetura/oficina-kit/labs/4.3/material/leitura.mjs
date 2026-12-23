// É ESTE QUE VOCÊ MUDA.
// O servidor chama aoGravar depois de cada gravação e deOndeLer antes de cada leitura.

// Devolva um texto curto que o navegador vai guardar num cookie e devolver nas próximas leituras. null: não guarda nada.
export async function aoGravar({ primario }) {
  return null
}

// Devolva 'primario' ou 'replica'. `recado` é o texto que aoGravar devolveu para este navegador, ou null se ele não gravou nada.
export async function deOndeLer({ recado, replica }) {
  return 'replica'
}
