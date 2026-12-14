// Passa as mesmas turmas por dois códigos e diz onde o resultado difere. O conferir o chama num processo à parte.
//   comparar.mjs <pasta-a> <pasta-b> <opcoes-a> <opcoes-b> <quantas>
// Imprime JSON: { iguais: true } ou { iguais: false, era, virou } com a primeira linha diferente.
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [pastaA, pastaB, opcoesA, opcoesB, quantas] = process.argv.slice(2)
const carregar = async (pasta) => (await import(pathToFileURL(path.join(pasta, 'src', 'boletim.ts')).href)).emitirBoletim
const [a, b] = [await carregar(pastaA), await carregar(pastaB)]

// Sorteio com semente: as turmas são as mesmas em toda máquina e em toda rodada.
let semente = 20260302
const sorteio = () => {
  semente = (semente + 0x6d2b79f5) | 0
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const um = (lista) => lista[Math.floor(sorteio() * lista.length)]
const NOMES = ['Dora Lima', 'Álvaro Reis', 'Zeca Dias', 'Igor Pires', 'lia nunes', 'Lia Nunes', ' Rui Prado ', 'Érica Melo', 'Oto Vaz', 'Nina Teles', 'Ivo Sá', 'Pia Luz']
const numero = () => um([() => Math.round(sorteio() * 100) / 10, () => Math.round(40 + sorteio() * 40) / 10, () => Math.round(sorteio() * 1000) / 100, () => um([0, 5, 6, 6.9, 6.95, 7, 10])])()
const nota = () => um([numero, numero, numero, () => String(numero()).replace('.', ','), () => 'F', () => null, () => ''])()
const turma = () => ({
  nome: um(['Manhã', 'Noite', 'Férias']),
  aulas: um([20, 36, 40]),
  alunos: Array.from({ length: Math.floor(sorteio() * 7) }, () => ({
    nome: um(NOMES),
    notas: Array.from({ length: Math.floor(sorteio() * 5) }, nota),
    faltas: um([0, 1, 5, 9, 10, 11, undefined]),
    recuperacao: um([undefined, undefined, null, '', 'F', 0, numero(), numero(), String(numero()).replace('.', ',')]),
    pendencia: um([undefined, false, false, true]),
    status: um([undefined, 'ativa', 'ativa', 'ativa', 'cancelada']),
  })),
})

let resposta = { iguais: true }
for (let i = 0; i < Number(quantas) && resposta.iguais; i++) {
  const entrada = turma()
  const comum = um([{}, {}, { comCanceladas: true }])
  const guardada = structuredClone(entrada)
  const era = String(a(structuredClone(entrada), { ...comum, ...JSON.parse(opcoesA) })).split('\n')
  let virou
  try { virou = String(b(entrada, { ...comum, ...JSON.parse(opcoesB) })).split('\n') } catch (e) { virou = [`erro: ${e.message}`] }
  const onde = era.findIndex((linha, n) => linha !== virou[n])
  if (onde >= 0 || virou.length !== era.length) resposta = { iguais: false, era: era[onde] ?? '(nada)', virou: virou[onde] ?? '(nada)' }
  else if (JSON.stringify(entrada) !== JSON.stringify(guardada)) resposta = { iguais: false, entrada: true }
}
console.log(JSON.stringify(resposta))
