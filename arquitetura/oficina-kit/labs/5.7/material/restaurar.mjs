// É ESTE QUE VOCÊ MUDA. As duas decisões de uma restauração: até quando, e o que volta.
import { ler, gravar } from './nao-mexa/cenario.mjs'

// 1. Até quando a cópia reaplica o WAL. `instante` vem do comando, como '2026-12-22T23:59:00.123+00:00'.
//    O que você devolver aqui entra na configuração do Postgres da cópia. Sem nada, ele reaplica até o fim.
export function configDaCopia(instante) {
  return {}
}

// 2. O que volta da cópia para a produção. `copia` e `producao` são sessões abertas (copia.query, producao.query).
//    ler(sessao, tabela, 'coluna = $1', [valor])  devolve as linhas que passam na condição
//    gravar(sessao, tabela, linhas)               insere, pula as que já existem e diz quantas entraram
export async function devolver(copia, producao, clinica) {
  const pacientes = await ler(copia, 'pacientes')
  const agendamentos = await ler(copia, 'agendamentos')
  await producao.query('truncate agendamentos, pacientes')
  await gravar(producao, 'pacientes', pacientes)
  await gravar(producao, 'agendamentos', agendamentos)
}
