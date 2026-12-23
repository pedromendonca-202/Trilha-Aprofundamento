// NÃO MEXA. Um mês de uso do Agendê, chamando só as rotas, e a fatura no fim.
import { GET as resumo } from './src/rotas/resumo.ts'
import { GET as fatura } from './src/rotas/fatura.ts'
import { POST as whatsapp } from './src/rotas/whatsapp.ts'

for (let dia = 1; dia <= 30; dia++) {
  for (const id of ['c1', 'c2']) for (let vez = 0; vez < 10; vez++) resumo('aurora', id)
  for (let vez = 0; vez < 5; vez++) whatsapp('praca', 'Vocês atendem no sábado de manhã?')
  whatsapp('praca', 'Qual o horário de vocês?')
}
const reais = (centavos) => `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`
for (const [cliente, nome] of [['aurora', 'Clínica Aurora'], ['praca', 'Salão da Praça']]) {
  const f = fatura(cliente)
  console.log(`${nome.padEnd(16)} ${String(f.tokensDeIa).padStart(6)} tokens   ${reais(f.totalEmCentavos)}`)
}
