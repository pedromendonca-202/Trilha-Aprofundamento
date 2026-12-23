// É ESTE QUE VOCÊ MUDA (parte B).
//
// O cadastro de uma clínica, em cinco passos e três sistemas. Leia servicos.mjs: ele diz o que cada função faz, o que
// acontece quando ela é chamada de novo e como se desfaz.
import {
  criarClinica, ativarClinica, cancelarClinica, criarCliente, apagarCliente, reservarNumero, devolverNumero, mandarBoasVindas, Recusado,
} from './servicos.mjs'

async function cadastrar(clinica) {
  await criarClinica(clinica)
  await criarCliente(clinica)
  await reservarNumero(clinica)
  await ativarClinica(clinica)
  await mandarBoasVindas(clinica)
}

// Chamada uma vez por pedido. Quando ela volta, quem pediu já recebeu "estamos preparando a sua clínica".
export async function iniciar(clinica) {
  cadastrar(clinica).catch((e) => console.log(`${clinica}: ${e.message}`))
}
