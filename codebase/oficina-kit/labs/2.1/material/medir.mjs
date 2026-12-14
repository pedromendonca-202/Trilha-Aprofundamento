// Quanto a tela demora, conforme a cidade de cada peça.
//
//   node labs/2.1/medir.mjs                                          usa a região do vercel.json e o banco do cenario.json
//   node labs/2.1/medir.mjs --funcao sao-paulo --banco washington    experimenta outras cidades
//   node labs/2.1/medir.mjs --alunos 40                              experimenta outro tamanho de turma
import fs from 'node:fs'
import { parseArgs } from 'node:util'
import { bancoDistante, bancoQueConta, dadosDaFarol } from './src/banco.mjs'
import { painelDaTurma } from './src/painel-da-turma.ts'

const ler = (arq) => JSON.parse(fs.readFileSync(new URL(arq, import.meta.url), 'utf8'))
const cenario = ler('./cenario.json')
const cidades = cenario.cidades
const viagem = cenario.idaEVoltaEmMs

const { values: opcoes } = parseArgs({ options: { funcao: { type: 'string' }, banco: { type: 'string' }, alunos: { type: 'string', default: '12' } } })

const regiao = ler('./vercel.json').regions?.[0]
const daRegiao = Object.keys(cidades).find((c) => cidades[c].vercel === (regiao ?? 'iad1'))
const funcao = opcoes.funcao ?? daRegiao
const banco = opcoes.banco ?? cenario.banco
const alunos = Number(opcoes.alunos)
for (const cidade of [funcao, banco]) {
  if (!cidades[cidade]) {
    console.error(`não conheço essa cidade ou região. As cidades são: ${Object.keys(cidades).join(', ')}; no vercel.json, ${Object.values(cidades).map((c) => c.vercel).join(' ou ')}`)
    process.exit(2)
  }
}
if (!Number.isInteger(alunos) || alunos < 1) { console.error('--alunos pede um número inteiro, de 1 para cima'); process.exit(2) }

const ateAFuncao = cenario.pessoa === funcao ? viagem.pessoaNaMesmaCidade : viagem.entreAsDuasCidades
const ateOBanco = funcao === banco ? viagem.funcaoEBancoNaMesmaCidade : viagem.entreAsDuasCidades

const dados = dadosDaFarol(alunos)
const contador = bancoQueConta(dados)
await painelDaTurma(contador, 1)

const longe = bancoDistante(dados, ateOBanco)
const inicio = performance.now()
await painelDaTurma(longe, 1)
const noBanco = performance.now() - inicio

const padrao = !opcoes.funcao && !regiao ? '  (ninguém escolheu a região; este é o padrão da Vercel)' : ''
console.log(`pessoa em ${cidades[cenario.pessoa].nome}, função em ${cidades[funcao].nome}, banco em ${cidades[banco].nome}, ${alunos} alunos${padrao}`)
console.log(`  pessoa até a função:  1 viagem de ${ateAFuncao} ms`)
console.log(`  função até o banco:   ${contador.consultas} consultas, em ${contador.viagensEmFila} viagens em fila de ${ateOBanco} ms`)
console.log(`  a tela esperou:       ${Math.round(ateAFuncao + noBanco)} ms`)
