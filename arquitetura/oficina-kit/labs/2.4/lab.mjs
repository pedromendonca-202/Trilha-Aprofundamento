import { pathToFileURL } from 'node:url'
import path from 'node:path'

export const titulo = 'O mesmo pedido, em uma peça e em cinco'

export const preparar = (ctx) => ctx.copiar('material')

const palavrasDe = (texto, secao) => {
  const corpo = `\n${texto.replace(/\r\n/g, '\n')}`.split(/\n## +/).find((b) => b.startsWith(secao)) ?? ''
  return (corpo.split('\n').slice(1).filter((l) => !l.trim().startsWith('>')).join(' ').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length
}

export async function conferir(ctx) {
  const { item } = ctx
  // As cópias do kit medem: mudar medir.mjs não muda a conferência. Rodam da pasta do laboratório por causa do apoio.
  for (const f of ['medir.mjs', 'programa.mjs']) ctx.copiar(`material/${f}`, f)
  const { medir, defeito } = await import(pathToFileURL(path.join(ctx.destino, 'medir.mjs')).href)
  const { divisoes } = await ctx.importar('divisao.mjs')
  const minha = divisoes?.minha
  const errada = defeito(minha)

  await item('A previsão e a decisão estão em decisao.md', 'duas ou três frases em cada parte', () => {
    const texto = ctx.ler('decisao.md') ?? ''
    for (const s of ['Previsão', 'Decisão']) if (palavrasDe(texto, s) < 8) return `falta escrever a parte "${s}"`
    return true
  })
  await item('A IA mora num programa só dela, e mais ninguém foi separado', 'cada separação precisa de um motivo; aqui só a IA tem um', () => {
    if (errada) return errada
    if (!minha.programas.some((p) => p.length === 1 && p[0] === 'ia')) return 'a ia ainda divide o programa com outro módulo, e ela é a única que tem motivo para sair'
    const sobra = minha.programas.length - 2
    return sobra === 0 || `há ${minha.programas.length} programas. Qual é a força que separa cada um? Só a ia tem uma`
  })
  await item('A cobrança e o prontuário são conferidos antes de responder', 'tirar da frente o que é regra faz o número subir e o negócio errar', () => {
    if (errada) return errada
    const adiado = ['cobranca', 'prontuario'].find((m) => minha.depois.includes(m))
    return adiado ? `${adiado} foi para depois: a consulta seria marcada sem essa conferência` : true
  })
  await item('Ninguém espera pela rede para marcar uma consulta', 'olhe a linha "saltos antes da resposta" de node medir.mjs minha', async () => {
    if (errada) return errada
    const m = await medir(minha, { segundos: 4 })
    if (m.saltosAntes > 0) return `ainda há ${m.saltosAntes.toFixed(1)} salto(s) antes da resposta: a pessoa espera por outro programa`
    return m.bons >= 96 || `só ${m.bons.toFixed(1)}% dos pedidos deram certo`
  })
  for (const [modulo, nome] of [['ia', 'a IA'], ['aviso', 'o WhatsApp']]) {
    await item(`Com ${nome} fora do ar, a consulta continua sendo marcada`, `rode node medir.mjs minha --fora ${modulo}`, async () => {
      if (errada) return errada
      const m = await medir(minha, { segundos: 3, fora: modulo })
      if (m.bons < 96) return `com ${nome} fora, só ${m.bons.toFixed(1)}% das consultas foram marcadas: a resposta ainda depende desse módulo`
      return m.pendentes > 0 || 'nada ficou anotado para refazer'
    })
  }
}
