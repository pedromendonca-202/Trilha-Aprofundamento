// É este que você muda. Monta o pedido ao modelo.
// O que leva `cache_control` é guardado pelo provedor, e o próximo pedido que começar IGUAL paga menos por esse trecho.

export function montar({ instrucoes, agora, paciente, mensagem }) {
  return {
    max_tokens: 100,
    system: [{ type: 'text', text: `Agora são ${agora}. Quem escreve é ${paciente}.\n\n${instrucoes}`, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: mensagem }],
  }
}
