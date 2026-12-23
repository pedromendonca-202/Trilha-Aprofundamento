// É este que você muda. Quanto custou UMA chamada, em dólares.
//   uso    vem na resposta: input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens
//   preco  vem de modelos.mjs, em dólares por MILHÃO de tokens: entrada, escritaCache, leituraCache, saida

export function custo(uso, preco) {
  return (uso.input_tokens * preco.entrada + uso.output_tokens * preco.saida) / 1_000_000
}
