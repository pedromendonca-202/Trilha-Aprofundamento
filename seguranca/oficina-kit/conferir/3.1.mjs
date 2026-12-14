// Aula 3.1: roda o cripto.mjs do aluno e procura na saída o que o laboratório pede.
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { OFICINA, Relatorio, rodar } from '../ferramentas/comum.mjs'

export function analisar(r, { codigo, saida }) {
  r.item(codigo === 0, 'o script termina sem erro', `saiu com código ${codigo}: os dois erros esperados precisam ser tratados com try/catch`)
  r.item(/pedido 1042: R\$\s?89,90/.test(saida), 'a decifração certa devolve o texto original', 'imprima o texto decifrado: "pedido 1042: R$ 89,90"')
  const recusas = saida.match(/unable to authenticate data/g)?.length ?? 0
  r.item(recusas === 2, 'duas adulterações recusadas (byte trocado e AAD trocada)', `apareceram ${recusas} recusas "unable to authenticate data"; imprima a mensagem de cada erro`)
  const v = [...saida.matchAll(/\b(true|false)\b/g)].map((m) => m[1]).slice(0, 2).join(', ')
  r.item(v === 'true, false', 'assinatura: a original vale (true), a alterada não (false)', `encontrei: ${v || 'nenhum true/false'}; imprima o resultado das duas verificações, nessa ordem`)
}

export function conferir([arquivo]) {
  const arq = resolve(arquivo ?? join(OFICINA, 'm3', 'cripto.mjs'))
  const r = new Relatorio('3.1', `Conferência da 3.1: ${arq}`)
  if (!existsSync(arq)) r.falhou('o script existe', 'escreva em ~/oficina/m3/cripto.mjs, ou passe o caminho')
  else {
    const x = rodar('node', [arq], { capturar: true, tolera: true })
    analisar(r, { codigo: x.codigo, saida: `${x.saida}\n${x.erro}` })
  }
  return r.fechar()
}
