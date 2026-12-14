// Toda configuração entra por aqui, e falha na partida: melhor não subir do que subir pela metade.
export function lerConfig(env = process.env) {
  const faltam = ['PAINEL_PORTA', 'PAINEL_DADOS'].filter((nome) => !env[nome])
  if (faltam.length) throw new Error(`PAINEL-1: falta configurar ${faltam.join(' e ')}`)
  return { porta: Number(env.PAINEL_PORTA), dados: env.PAINEL_DADOS }
}
