import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'

export const titulo = 'Guardiões no CI'

const NOMES = ['estrutura', 'rls', 'contrato', 'evals']
const DELE = ['regras-de-estrutura', 'rls', 'contrato', 'evals']

export function preparar(ctx) {
  ctx.copiar('material')
  // O npm não publica um .gitignore com esse nome: ele viaja como "gitignore".
  fs.renameSync(path.join(ctx.destino, 'gitignore'), path.join(ctx.destino, '.gitignore'))
}

// ---------------------------------------------------------------- cópias

const lf = (t) => t.replace(/\r\n/g, '\n')
const digital = (t) => createHash('sha256').update(lf(t)).digest('hex').slice(0, 12)
const PROMPT = 'src/ia/prompts/entender-pedido.md'

// O projeto limpo do kit com os guardiões do aluno. O que ele experimentou em src/, banco/ ou contrato/ não entra na conta.
function projeto(ctx, pasta) {
  const material = path.join(ctx.origem, 'material')
  for (const item of ['package.json', 'tsconfig.json', 'src', 'banco', 'contrato', 'evals']) fs.cpSync(path.join(material, item), path.join(pasta, item), { recursive: true })
  fs.cpSync(path.join(ctx.destino, 'guardioes'), path.join(pasta, 'guardioes'), { recursive: true })
  for (const f of ['rodar.mjs', 'comum.mjs', 'estrutura.mjs']) fs.copyFileSync(path.join(material, 'guardioes', f), path.join(pasta, 'guardioes', f))
  fs.copyFileSync(path.join(ctx.destino, 'evals', 'limites.json'), path.join(pasta, 'evals', 'limites.json'))
  const onde = (a) => path.join(pasta, a)
  const p = {
    pasta,
    ler: (a) => lf(fs.readFileSync(onde(a), 'utf8')),
    criar: (a, t) => fs.writeFileSync(onde(a), t),
    somar: (a, t) => p.criar(a, p.ler(a) + t),
    trocar(a, de, para) {
      if (!p.ler(a).includes(de)) throw new Error(`não achei o trecho para plantar em ${a}`)
      p.criar(a, p.ler(a).replaceAll(de, para))
    },
    contrato(mudar) { const d = JSON.parse(p.ler('contrato/openapi.json')); mudar(d); p.criar('contrato/openapi.json', JSON.stringify(d, null, 2)) },
    // Um prompt novo com a gravação dele: quantas respostas erradas e quantas vezes mais caro que o de hoje.
    prompt({ erros = 0, vezes = 1, semGravacao = false }) {
      const antes = JSON.parse(p.ler(`evals/gravacoes/${digital(p.ler(PROMPT))}.json`))
      p.somar(PROMPT, `\nVersão de teste ${erros} ${vezes} ${semGravacao}.\n`)
      if (semGravacao) return
      const casos = JSON.parse(p.ler('evals/casos.json'))
      const novas = Object.fromEntries(casos.map((c, i) => {
        const u = antes[c.id].uso
        return [c.id, { texto: JSON.stringify(i < erros ? { ...c.esperado, acao: 'nada' } : c.esperado), uso: { input_tokens: Math.round(u.input_tokens * vezes), output_tokens: Math.round(u.output_tokens * vezes) } }]
      }))
      p.criar(`evals/gravacoes/${digital(p.ler(PROMPT))}.json`, JSON.stringify(novas))
    },
  }
  return p
}

const rodar = (pasta, arquivo, env) => new Promise((ok) => {
  const p = spawn(process.execPath, [arquivo], { cwd: pasta, windowsHide: true, env: { ...process.env, NODE_TEST_CONTEXT: undefined, ...env } })
  const relogio = setTimeout(() => p.kill(), 45_000)
  let texto = ''
  p.stdout.on('data', (d) => (texto += d))
  p.stderr.on('data', (d) => (texto += d))
  p.on('close', (codigo) => { clearTimeout(relogio); ok({ codigo: codigo ?? 1, texto }) })
})

// ---------------------------------------------------------------- o que se planta

const tabela = (nome, extra = '') => `create table ${nome} (\n  id uuid primary key default gen_random_uuid(),\n  texto text not null\n);\n${extra}`
const LISTA = ['paths', '/v1/agendamentos', 'get']
const corpo = (d, metodo) => d.paths['/v1/agendamentos'][metodo].requestBody.content['application/json'].schema
const resposta = (d, metodo, codigo) => d.paths['/v1/agendamentos'][metodo].responses[codigo].content['application/json'].schema
const item = (d) => resposta(d, 'get', '200').properties.itens.items

const CASOS = {
  estrutura: [
    ['a cobrança importando a IA pela porta', (p) => p.somar('src/cobranca/index.ts', "import { entender } from '../ia/index.ts'\nexport const usar = entender\n"), true, 'a regra existe e o comando termina com sucesso assim mesmo: olhe a severidade dela'],
    ['a IA entrando em agenda/interno', (p) => p.somar('src/ia/index.ts', "import { doDia } from '../agenda/interno/marcacoes.ts'\nexport const ocupados = doDia\n"), true, 'falta a regra que fecha interno/ de qualquer módulo para quem é de fora'],
    ['o atendimento entrando em cobranca/interno', (p) => p.trocar('src/atendimento/index.ts', "'../cobranca/index.ts'", "'../cobranca/interno/creditos.ts'"), true, 'a regra de interno/ precisa valer para todos os módulos, e não para um par'],
    ['um módulo usando o próprio interno/', (p) => { p.criar('src/agenda/interno/util.ts', 'export const um = 1\n'); p.somar('src/agenda/interno/marcacoes.ts', "import { um } from './util.ts'\nexport const dois = um + 1\n") }, false, 'usar o próprio interno/ é permitido: a regra precisa comparar o módulo de quem importa com o de quem é importado'],
  ],
  rls: [
    ['uma tabela nova sem RLS', (p) => p.criar('banco/migracoes/0004_x.sql', tabela('public.convenios')), true, 'uma lista escrita à mão não conhece a tabela de amanhã: pergunte ao catálogo do Postgres quais tabelas existem'],
    ['uma tabela sem RLS com o comando só num comentário', (p) => p.criar('banco/migracoes/0004_x.sql', tabela('public.laudos', '-- alter table public.laudos enable row level security;\n')), true, 'procurar a frase no arquivo se engana: aplique as migrações e pergunte ao banco como ficou'],
    ['um RLS desligado numa migração posterior', (p) => p.criar('banco/migracoes/0004_x.sql', 'alter table public.pacientes disable row level security;\n'), true, 'o que vale é o estado no fim de todas as migrações: pergunte ao banco'],
    ['uma tabela sem RLS no schema interno, que a API não publica', (p) => p.criar('banco/migracoes/0004_x.sql', tabela('interno.trabalhos')), false, 'só o schema exposto precisa da regra; barrar o interno é alarme falso, e alarme falso ensina a ignorar'],
  ],
  contrato: [
    ['um campo da resposta que mudou de nome', (p) => p.contrato((d) => { const i = item(d); i.properties.comeca = i.properties.inicio; delete i.properties.inicio; i.required = i.required.map((c) => (c === 'inicio' ? 'comeca' : c)) }), true, 'desça na resposta, inclusive dentro de listas: todo campo publicado tem de continuar lá'],
    ['um campo da resposta que mudou de tipo', (p) => p.contrato((d) => { resposta(d, 'post', '201').properties.id = { type: 'integer' } }), true, 'o nome ficou e o tipo mudou: compare type também'],
    ['um campo novo obrigatório no pedido', (p) => p.contrato((d) => { const s = corpo(d, 'post'); s.properties.cpf = { type: 'string' }; s.required.push('cpf') }), true, 'quem já chama não envia o campo novo: compare o required do pedido'],
    ['uma operação que sumiu de um endereço que continua', (p) => p.contrato((d) => { delete d.paths['/v1/agendamentos'].post }), true, 'o endereço ficou e o método saiu: compare get, post e delete, e não só o endereço'],
    ['campos opcionais a mais no pedido e na resposta, e um endereço novo', (p) => p.contrato((d) => { corpo(d, 'post').properties.origem = { type: 'string' }; item(d).properties.sala = { type: 'string' }; d.paths['/v1/servicos'] = { get: d.paths[LISTA[1]].get } }), false, 'acrescentar o que ninguém é obrigado a usar não quebra ninguém'],
  ],
  evals: [
    ['um prompt que acerta tudo e custa cinco vezes mais', (p) => p.prompt({ vezes: 5 }), true, 'o custo aparece na tela e ninguém olha: compare com um teto em evals/limites.json'],
    ['um prompt barato que erra três casos', (p) => p.prompt({ erros: 3 }), true, 'o mínimo de acerto precisa continuar valendo'],
    ['um prompt novo que ninguém rodou nos casos', (p) => p.prompt({ semGravacao: true }), true, 'sem gravação não há prova: tem de reprovar'],
    ['um prompt novo, certo e um pouco mais caro', (p) => p.prompt({ vezes: 1.3 }), false, 'o teto precisa de folga: colado no valor de hoje, ele barra toda melhoria. O combinado do LEIA.md é US$ 0,002 por mensagem'],
  ],
}

const NOME = {
  estrutura: 'estrutura barra quem atravessa a fronteira de um módulo, e só isso',
  rls: 'rls barra tabela exposta sem RLS, inclusive a que ainda não existe',
  contrato: 'contrato barra o que quebra cliente e deixa passar o que só acrescenta',
  evals: 'evals barra prompt caro, prompt ruim e prompt sem prova',
}

const maiuscula = (t) => t[0].toUpperCase() + t.slice(1)
const linhasDaTabela = (texto) => texto.split('\n').filter((l) => l.trim().startsWith('|')).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
const palavras = (t) => (t.replace(/<!--[\s\S]*?-->/g, '').replace(/_{2,}/g, '').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length

export async function conferir(ctx) {
  const { iniciarPostgres } = await ctx.apoio('postgres')
  const base = path.join(ctx.oficina, 'labs', '.conferencia-9.1')
  fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  const banco = await iniciarPostgres({ pasta: path.join(base, 'pg'), porta: 4918, zerar: true })
  const env = { BANCO_URL: banco.url }
  let n = 0
  const nova = () => projeto(ctx, path.join(base, `p${++n}`))
  try {
    await ctx.item('o projeto limpo passa pelos quatro guardiões', 'um guardião que barra o que está certo não serve', async () => {
      const r = await rodar(nova().pasta, 'guardioes/rodar.mjs', env)
      return r.codigo === 0 || `o projeto do kit, sem nada plantado, foi barrado: ${r.texto.match(/^BARROU {2}\w+(\n +.*)?/m)?.[0].replace(/\s+/g, ' ') ?? r.texto.trim().slice(0, 200)}`
    })

    for (const guardiao of NOMES) {
      await ctx.item(NOME[guardiao], '', async () => {
        // Os casos de um guardião rodam juntos, cada um na sua cópia; a primeira reclamação, na ordem, é a que aparece.
        const achados = await Promise.all(CASOS[guardiao].map(async ([nome, plantar, barra, dica], i) => {
          const p = nova()
          plantar(p)
          // O primeiro caso roda os quatro: só o guardião certo pode reclamar.
          const r = await rodar(p.pasta, i === 0 ? 'guardioes/rodar.mjs' : `guardioes/${guardiao}.mjs`, env)
          const quebrou = r.texto.split('\n').find((l) => /(SyntaxError|ReferenceError|TypeError|ERR_MODULE_NOT_FOUND|^\s*error: )/.test(l))
          if (quebrou) return `o guardião quebrou em vez de responder, ao receber ${nome}: ${quebrou.trim()}`
          if (barra && r.codigo === 0) return `passou batido: ${nome}. ${maiuscula(dica)}`
          if (!barra && r.codigo !== 0) return `barrou uma mudança boa: ${nome}. ${maiuscula(dica)}`
          const outros = i === 0 ? [...r.texto.matchAll(/^BARROU {2}(\w+)/gm)].map((m) => m[1]).filter((g) => g !== guardiao) : []
          return outros.length ? `${nome} era assunto de ${guardiao}, e quem reclamou foi ${outros.join(', ')}` : null
        }))
        return achados.find(Boolean) ?? true
      })
    }

    await ctx.item('cada guardião diz que característica protege', 'troque o ___ da linha "// Protege:" por uma frase: isolamento entre clientes, custo por mensagem...', () => {
      const semFrase = DELE.filter((g) => palavras((ctx.ler(`guardioes/${g}.${g.startsWith('regras') ? 'cjs' : 'mjs'}`) ?? '').match(/Protege:(.*)/)?.[1] ?? '') < 3)
      return semFrase.length ? `falta a frase em: ${semFrase.join(', ')}` : true
    })

    await ctx.item('o seu projeto, como está agora, passa', 'rode npm run guardioes na sua pasta e leia quem barrou', async () => {
      const r = await rodar(ctx.destino, 'guardioes/rodar.mjs', env)
      return r.codigo === 0
    })

    await ctx.item('o CI roda os quatro em todo PR, e o vermelho dele é vermelho', 'leia .github/workflows/guardioes.yml linha por linha', () => {
      const y = (ctx.ler('.github/workflows/guardioes.yml') ?? '').split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n')
      if (!/pull_request/.test(y)) return 'o fluxo não roda em pull request'
      if (/\|\|\s*(true|:|exit 0)|continue-on-error:\s*true/.test(y)) return 'algum passo engole o resultado: com "|| true" ou continue-on-error, o guardião reprova e o CI fica verde'
      const guardioes = JSON.parse(ctx.ler('package.json')).scripts?.guardioes ?? ''
      if (!/guardioes\/rodar\.mjs/.test(guardioes)) return 'o script guardioes do package.json não roda mais guardioes/rodar.mjs'
      return /npm run guardioes|node guardioes\/rodar\.mjs/.test(y) || 'o fluxo ainda não roda os quatro: npm run guardioes'
    })

    await ctx.item('guardioes.md tem a previsão, a tabela e a decisão do prompt', 'escreva com as suas palavras; a coluna "O que ele não pega" é a que mais ensina', () => {
      const texto = lf(ctx.ler('guardioes.md') ?? '')
      const parte = (nome) => texto.split(new RegExp(`^## ${nome}\\s*$`, 'm'))[1]?.split(/^## /m)[0] ?? ''
      if (palavras(parte('Previsão')) < 5) return 'falta a sua previsão'
      const linhas = linhasDaTabela(parte('O que cada um protege'))
      const falta = NOMES.filter((g) => { const l = linhas.find((c) => c[0] === g); return !l || l.length < 4 || l.slice(1).some((c) => palavras(c) < 2) })
      if (falta.length) return `falta preencher a linha de: ${falta.join(', ')}`
      return palavras(parte('A decisão do prompt')) >= 8 || 'falta dizer se o prompt caprichado entra, quem decide e com que número'
    })
  } finally {
    await banco.parar()
    fs.rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  }
}
