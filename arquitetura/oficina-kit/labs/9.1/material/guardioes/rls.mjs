// É este que você muda.
// Protege: ___
import { ler, migracoes, terminar } from './comum.mjs'

const TABELAS = ['clinicas', 'membros', 'pacientes', 'agendamentos']

const sql = migracoes().map((m) => ler(`banco/migracoes/${m}`)).join('\n')
const problemas = TABELAS
  .filter((t) => !sql.includes(`alter table public.${t} enable row level security`))
  .map((t) => `a tabela public.${t} está sem RLS: qualquer um com a chave pública lê e apaga. Ligue o RLS na mesma migração que cria a tabela`)

console.log(`${TABELAS.length} tabelas conferidas`)
terminar(problemas)
