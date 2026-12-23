// Não mexa. Seis situações, na ordem do LEIA.md. Rode com: node ver.mjs
import { subirMundo, pedido, tentar, textoDe, SISTEMAS } from './mundo.mjs'
import { custo, PROVEDORES, CHAVES, pendentes } from './pecas.mjs'
import { atender, gastos } from './gateway.mjs'
import { responder } from './atendimento.mjs'

const mundo = await subirMundo()
const linha = (rotulo, valor) => console.log(`  ${rotulo.padEnd(44, '.')} ${valor}`)
const contar = (rs, f) => Object.entries(rs.reduce((s, r) => ({ ...s, [f(r)]: (s[f(r)] ?? 0) + 1 }), {})).map(([k, v]) => `${v} x ${k}`).join(', ')
const quem = (r) => (r.status === 200 ? `atendido por ${r.por}` : `status ${r.status}`)
const varios = async (quantos, f) => { const rs = []; for (let i = 0; i < quantos; i++) rs.push(await f(i)); return rs }
const real = (rs) => rs.reduce((s, r) => s + (r.status === 200 && r.por !== 'cache' ? custo(PROVEDORES.find((p) => p.nome === r.por), r.corpo.usage) : 0), 0)

try {
  console.log('1. Dia normal')
  linha('3 mensagens da Aurora', contar(await varios(3, () => tentar(atender, 'vk-aurora', pedido('aurora'))), quem))

  console.log('\n2. O provedor principal cai')
  await mundo.cair('principal')
  linha('5 mensagens do Salão', contar(await varios(5, () => tentar(atender, 'vk-praca', pedido('praca'))), quem))
  await mundo.voltar('principal')

  console.log('\n3. O principal não cai: aceita o pedido e fica mudo')
  mundo.principal.latenciaMs = 30_000
  const mudo = await tentar(atender, 'vk-praca', pedido('praca'))
  linha('1 mensagem do Salão', `${quem(mudo)}, em ${(mudo.ms / 1000).toFixed(1)} s`)
  mundo.principal.latenciaMs = 120

  console.log('\n4. A mesma pergunta em dois clientes: "Qual é o horário de vocês?"')
  const igual = 'Qual é o horário de vocês?'
  linha('Aurora (8h às 18h)', textoDe(await tentar(atender, 'vk-aurora', pedido('aurora', igual))))
  linha('Salão (10h às 20h)', textoDe(await tentar(atender, 'vk-praca', pedido('praca', igual))))

  console.log('\n5. Um robô dispara 30 mensagens de uma vez com a chave da Aurora')
  const antes = gastos().aurora ?? 0
  const rajada = await Promise.all(Array.from({ length: 30 }, () => tentar(atender, 'vk-aurora', pedido('aurora'))))
  linha('respostas', contar(rajada, quem))
  linha('gasto da Aurora no mês', `${antes + real(rajada)} µ$, com teto de ${CHAVES['vk-aurora'].teto} µ$`)
  linha('o Salão, no mesmo minuto', quem(await tentar(atender, 'vk-praca', pedido('praca'))))

  console.log('\n6. Os dois provedores fora, e um paciente escreve')
  await mundo.cair('principal')
  await mundo.cair('secundario')
  await mundo.abrirGateway(atender)
  try {
    const r = await responder({ chave: 'vk-praca', sistema: SISTEMAS.praca, paciente: 'Bia', mensagem: 'Quero remarcar para sexta' })
    linha('o que o paciente recebe', `"${r.texto}" (${r.por})`)
  } catch (e) { linha('o que o paciente recebe', `nada: ${e.message}`) }
  linha('esperando uma pessoa', pendentes.map((p) => `${p.paciente}: ${p.mensagem}`).join(' | ') || 'ninguém ficou sabendo')
  console.log(`\nGastos por cliente (µ$): ${JSON.stringify(gastos())}`)
} finally { await mundo.parar() }
process.exit(0)
