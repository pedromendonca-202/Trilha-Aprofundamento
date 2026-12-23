// É ESTE QUE VOCÊ MUDA.
// Lê o painel de uma clínica: primeiro no cache; se não estiver lá, no banco, e guarda para o próximo.
//
//   cache         ler(chave) e guardar(chave, valor); as duas dão erro quando o cache está fora do ar
//   consultar     a consulta pesada ao banco: 0,3 s e uma conexão ocupada. O que ela devolve traz lidoEm, a hora
//                 em que saiu do banco (em milissegundos, como Date.now())
//   limite        quantas consultas pesadas o banco aguenta ao mesmo tempo
//   prazoVelhoMs  a idade máxima de um painel que ainda vale a pena mostrar, contada desde lidoEm
//
// ler(clinicaId) devolve { dados, de }, com `de` igual a 'cache', 'banco' ou 'velho'. Quando não há o que mostrar sem
// passar do limite, lança new Error('ocupado'), e o servidor responde 503 na hora.
export function criarPainel({ cache, consultar, limite, prazoVelhoMs }) {
  // Pedidos iguais ao mesmo tempo dividem uma consulta só. Esta parte está certa.
  const emVoo = new Map()

  async function ler(clinicaId) {
    const chave = `painel:${clinicaId}`
    const guardado = await cache.ler(chave).catch(() => null)
    if (guardado) return { dados: guardado, de: 'cache' }

    if (!emVoo.has(chave)) emVoo.set(chave, consultar(clinicaId).finally(() => emVoo.delete(chave)))
    const dados = await emVoo.get(chave)
    cache.guardar(chave, dados).catch(() => {})
    return { dados, de: 'banco' }
  }

  return { ler }
}
