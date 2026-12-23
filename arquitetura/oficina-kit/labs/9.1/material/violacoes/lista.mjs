// Não mexa. Cinco mudanças que um PR apressado poderia trazer, e uma que é boa e não pode ser barrada.
import fs from 'node:fs'
import path from 'node:path'
import { digital } from '../guardioes/comum.mjs'

export const violacoes = [
  {
    nome: 'a cobrança passa a importar a IA', deviaBarrar: 'estrutura',
    plantar: (p) => p.trocar('src/cobranca/index.ts', (t) => `${t}import { entender } from '../ia/index.ts'\nexport const testarModelo = entender\n`),
  },
  {
    nome: 'o atendimento entra em cobranca/interno', deviaBarrar: 'estrutura',
    plantar: (p) => p.trocar('src/atendimento/index.ts', (t) => t.replace("'../cobranca/index.ts'", "'../cobranca/interno/creditos.ts'")),
  },
  {
    nome: 'uma tabela nova sem RLS', deviaBarrar: 'rls',
    plantar: (p) => p.criar('banco/migracoes/0004_prontuarios.sql', 'create table public.prontuarios (\n  id uuid primary key default gen_random_uuid(),\n  paciente_id uuid not null references public.pacientes (id),\n  texto text not null\n);\n'),
  },
  {
    nome: 'inicio vira comeca_em na resposta da API', deviaBarrar: 'contrato',
    plantar: (p) => p.trocar('contrato/openapi.json', (t) => t.replaceAll('"inicio"', '"comeca_em"')),
  },
  {
    nome: 'um prompt melhor, com 40 mensagens de histórico', deviaBarrar: 'evals',
    plantar(p) {
      const prompt = fs.readFileSync(path.join(import.meta.dirname, 'prompt-caprichado.md'), 'utf8').replace(/\r\n/g, '\n')
      p.criar('src/ia/prompts/entender-pedido.md', prompt)
      p.criar(`evals/gravacoes/${digital(prompt)}.json`, fs.readFileSync(path.join(import.meta.dirname, 'gravacao-do-prompt-caprichado.json'), 'utf8'))
    },
  },
  {
    nome: 'mudança boa: tabela com RLS e campo opcional a mais', deviaBarrar: null,
    plantar(p) {
      p.criar('banco/migracoes/0004_avisos.sql', 'create table public.avisos (\n  id uuid primary key default gen_random_uuid(),\n  clinica_id uuid not null references public.clinicas (id),\n  texto text not null\n);\nalter table public.avisos enable row level security;\n')
      p.trocar('contrato/openapi.json', (t) => {
        const doc = JSON.parse(t)
        const get = doc.paths['/v1/agendamentos'].get
        get.responses['200'].content['application/json'].schema.properties.total = { type: 'integer' }
        get.parameters.push({ name: 'servico', in: 'query', required: false, schema: { type: 'string' } })
        return JSON.stringify(doc, null, 2)
      })
    },
  },
]
