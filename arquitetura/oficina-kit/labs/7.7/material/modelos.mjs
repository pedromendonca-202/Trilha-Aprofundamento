// Não mexa. Três modelos de mentira do mesmo provedor. Preços inventados, em dólares por milhão de tokens.
import { iniciarLlmFalso } from '../../apoio/llm-falso.mjs'

export const MODELOS = {
  mini: { entrada: 0.5, escritaCache: 0.625, leituraCache: 0.05, saida: 2.5, latenciaMs: 60 },
  medio: { entrada: 2, escritaCache: 2.5, leituraCache: 0.2, saida: 10, latenciaMs: 110 },
  grande: { entrada: 8, escritaCache: 10, leituraCache: 0.8, saida: 40, latenciaMs: 260 },
}

// O que cada modelo erra, e em quais das três primeiras vezes que ouve a mesma mensagem. O resto ele acerta.
const ERROS = {
  mini: { m17: { nas: [1, 2, 3], diz: 'agendar' }, m18: { nas: [1], diz: 'agendar' }, m08: { nas: [3], diz: 'cancelar' }, m21: { nas: [2], diz: 'agendar' } },
  medio: { m17: { nas: [1, 2, 3], diz: 'agendar' } },
  grande: {},
}

export async function subirModelos(casos) {
  const vezes = new Map()
  const llm = await iniciarLlmFalso({
    porta: 4770,
    responder: ({ corpo, texto }) => {
      const caso = casos.find((c) => texto.includes(c.mensagem))
      if (!caso) return { texto: '{"intencao":"pessoa"}' }
      const chave = `${corpo.model}|${caso.id}`
      const vez = vezes.get(chave) ?? 0
      vezes.set(chave, vez + 1)
      const erro = ERROS[corpo.model]?.[caso.id]
      const errou = erro?.nas.includes((vez % 3) + 1)
      return { texto: JSON.stringify({ intencao: errou ? erro.diz : caso.esperado }), latenciaMs: MODELOS[corpo.model]?.latenciaMs }
    },
  })
  return { zerar: () => vezes.clear(), parar: async () => { await llm.parar(); await new Promise((ok) => setTimeout(ok, 150)) } }
}
