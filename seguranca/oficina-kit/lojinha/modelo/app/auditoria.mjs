// A trilha de auditoria. O servidor já chama registrar() nos momentos certos, mas ela ainda não grava nada:
// é o passo 2 da 13.1. Cada evento chega como { quem, acao, alvo, resultado, ip, requisicao }.
import { consultar } from './banco.mjs'

export async function registrar(evento) {
  // Grave o evento na tabela audit_log, com consultar('insert into ...', [...]).
}
