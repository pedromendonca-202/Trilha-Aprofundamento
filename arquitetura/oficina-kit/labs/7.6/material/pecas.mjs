// Não mexa. O que o gateway precisa saber: de quem é cada chave, quais são os provedores e quanto custa.
// Dinheiro aqui é em microdólares (µ$): 1.000.000 µ$ = US$ 1. Preço por token em µ$ é o mesmo número do preço em dólares por
// milhão de tokens. Os preços são inventados.

export const GATEWAY = 'http://127.0.0.1:4760'

// As chaves virtuais: o Agendê emite uma por cliente, com teto. A chave real do provedor só o gateway conhece.
export const CHAVES = {
  'vk-aurora': { cliente: 'aurora', teto: 5000 },
  'vk-praca': { cliente: 'praca', teto: 5000 },
}

export const PROVEDORES = [
  { nome: 'principal', url: 'http://127.0.0.1:4761', chaveReal: 'segredo-do-principal', modelo: 'modelo-a', entrada: 2, saida: 10 },
  { nome: 'secundario', url: 'http://127.0.0.1:4762', chaveReal: 'segredo-do-secundario', modelo: 'modelo-b', entrada: 3, saida: 12 },
]
// Quanto o gateway aceita esperar por um provedor.
export const LIMITE_MS = 1500

// Manda o pedido a um provedor e devolve { status, corpo }. Sem conexão, ou passado o limite (se você der um), lança erro.
export async function chamarProvedor(provedor, pedido, { limiteMs } = {}) {
  const r = await fetch(`${provedor.url}/v1/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': provedor.chaveReal },
    body: JSON.stringify({ ...pedido, model: provedor.modelo }),
    signal: limiteMs ? AbortSignal.timeout(limiteMs) : undefined,
  })
  return { status: r.status, corpo: await r.json() }
}

// O que a chamada custou, depois de respondida.
export const custo = (provedor, uso) => uso.input_tokens * provedor.entrada + uso.output_tokens * provedor.saida
// O máximo que um pedido pode custar, antes de ser feito: a resposta mais longa permitida, no provedor mais caro.
export function custoMaximo(pedido) {
  const letras = JSON.stringify([pedido.system ?? '', pedido.messages]).length
  return Math.max(...PROVEDORES.map((p) => Math.ceil(letras / 4) * p.entrada + pedido.max_tokens * p.saida))
}

// A caixa de entrada de quem atende na clínica: o que a IA não respondeu espera aqui por uma pessoa.
export const pendentes = []
export const guardarPendente = (item) => { pendentes.push(item) }
