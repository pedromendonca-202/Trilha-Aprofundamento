// É ESTE QUE VOCÊ MUDA.
//
// A página "Conversas de hoje" mostra se cada mensagem de WhatsApp foi entregue. Quem sabe é o provedor de WhatsApp, do
// outro lado da rede. É só leitura: perguntar duas vezes não estraga nada.
//
// buscarStatus(pagina) devolve { conversas, atualizadoEm }. Se você devolver um valor guardado em vez do fresco, junte
// `antigo: true`, para a tela poder avisar.

const PROVEDOR = 'http://127.0.0.1:4511/status'

// Uma pergunta ao provedor. `sinal` cancela a chamada no meio (AbortSignal).
async function perguntar(pagina, sinal) {
  const r = await fetch(PROVEDOR, { headers: { 'x-pagina': String(pagina) }, signal: sinal })
  if (!r.ok) throw new Error(`o provedor respondeu ${r.status}`)
  return r.json()
}

export async function buscarStatus(pagina) {
  let erro
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try { return await perguntar(pagina) } catch (e) { erro = e }
  }
  throw erro
}
