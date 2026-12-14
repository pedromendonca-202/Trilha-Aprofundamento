// Aula 14.2: a exclusão de uma cliente nova, com uma falha no meio, e a retenção por prazo.
import { Relatorio, docker, exigirDocker } from '../ferramentas/comum.mjs'
import { semear } from '../lojinha/titular.mjs'
import { psql } from './13.1.mjs'

const APP = { usuario: 'app_rw', senha: 'so-deste-lab' }
const num = (sql) => { const r = psql(sql); return r.ok ? Number(r.saida.split('\n').pop()) : null }
const noApp = (codigo, ...args) => docker(['exec', 'lojinha-app', 'node', '-e', codigo, ...args], { capturar: true, tolera: true })
const excluir = (id) => docker(['exec', 'lojinha-app', 'node', '/app/codigo/excluir.mjs', id], { capturar: true, tolera: true })

/** Onde cada valor aparece: toda coluna de texto, uuid ou json das tabelas do app, e os arquivos. */
function procurar(t) {
  const colunas = psql("select table_name || '|' || column_name from information_schema.columns join information_schema.tables using (table_schema, table_name) where table_schema = 'public' and table_type = 'BASE TABLE' and data_type in ('text', 'character varying', 'uuid', 'json', 'jsonb')").saida.split('\n').filter(Boolean).map((l) => l.split('|'))
  const achados = []
  for (const [tab, col] of colunas) for (const [oque, valor] of Object.entries(t)) if (num(`select count(*) from "${tab}" where strpos("${col}"::text, '${valor}') > 0`)) achados.push({ onde: `${tab}.${col}`, oque })
  const arq = noApp(`const fs = require('node:fs'), v = JSON.parse(process.argv[1])
    for (const f of fs.readdirSync('/dados', { recursive: true, withFileTypes: true })) { const p = f.parentPath + '/' + f.name, c = p + (f.isFile() ? fs.readFileSync(p, 'utf8') : '')
      for (const [k, x] of Object.entries(v)) if (c.includes(x)) console.log(p + '|' + k) }`, JSON.stringify(t)).saida.split('\n').filter(Boolean)
  for (const l of arq) { const [p, oque] = l.split('|'); achados.push({ onde: p.startsWith('/dados/arquivos') ? '/dados/arquivos' : p, oque }) }
  return achados
}
/** Trava e destrava a pasta de arquivos, para a exclusão parar no meio. */
const travar = (sim) => docker(['run', '--rm', '-u', 'root', '-v', 'oficina-lojinha_dados:/dados', '--entrypoint', 'chown', 'oficina-lojinha-app:local', sim ? 'root:root' : 'node:node', '/dados/arquivos'], { capturar: true })

export async function conferir() {
  exigirDocker()
  const r = new Relatorio('14.2', 'Conferência da 14.2: excluir uma cliente e cumprir o prazo')
  if (!r.item(noApp('0').codigo === 0, 'a lojinha está de pé', 'suba com: lojinha/lojinha.sh subir')) return r.fechar()
  if (!r.item(noApp("process.exit(require('node:fs').existsSync('/app/codigo/excluir.mjs') ? 0 : 1)").codigo === 0, 'o arquivo app/excluir.mjs existe', 'escreva em ~/oficina/lojinha/app/excluir.mjs')) return r.fechar()

  r.escrever('-- a exclusão')
  const t = semear()
  const antes = { pedidos: num('select count(*) from pedidos'), eventos: num('select count(*) from eventos'), mensagens: num('select count(*) from mensagens'), clientes: num('select count(*) from clientes') }
  r.item(procurar(t).length >= 8, 'controle: a cliente nova aparece em vários lugares antes')
  let meio
  travar(true)
  try { meio = excluir(t.id) } finally { travar(false) }
  r.item(meio.codigo !== 0, 'com a pasta de arquivos travada, a exclusão para e avisa', 'se o arquivo não saiu, o programa precisa terminar com erro, e não dizer que deu certo')
  const temRegistro = num(`select count(*) from exclusoes where id = '${t.id}'`)
  r.item(temRegistro === 1, 'e o pedido ficou registrado na tabela exclusoes', temRegistro === null ? 'crie a tabela exclusoes (id uuid, passo, concluida_em) e conceda a app_rw' : 'grave o registro antes de apagar qualquer coisa')
  const fim = excluir(t.id)
  r.item(fim.codigo === 0, 'destravada, a mesma ordem termina o serviço', fim.erro.split('\n').find((l) => /rror/.test(l)))
  r.item(excluir(t.id).codigo === 0, 'e rodar uma terceira vez não dá erro', 'cada passo precisa aceitar que já foi feito')
  const sobrou = procurar(t).filter((a) => !(a.oque === 'id' && (a.onde.startsWith('exclusoes.') || a.onde.startsWith('/dados/lista'))))
  r.item(!sobrou.length, 'nome, email, CPF e ID não aparecem em mais lugar nenhum', [...new Set(sobrou.map((a) => `${a.oque} em ${a.onde}`))].join('; '))
  r.item(num(`select count(*) from exclusoes where id = '${t.id}' and concluida_em is not null`) === 1, 'o registro da exclusão ficou, com a data em que terminou')
  const lista = noApp("process.stdout.write(require('node:fs').readFileSync('/dados/lista/excluidos.txt', 'utf8'))").saida
  r.item(lista.split(t.id).length - 1 === 1, 'o ID está uma vez na lista de fora do banco', 'acrescente em /dados/lista/excluidos.txt, se ainda não estiver')
  r.item(num('select count(*) from pedidos') === antes.pedidos, 'os pedidos da loja continuam, sem ligação com ela')
  r.item(num('select count(*) from eventos') === antes.eventos && !psql('update eventos set acao = acao', APP).ok, 'a trilha de eventos tem as mesmas linhas e continua recusando mudança', 'basta apagar a linha de pseudonimos: o evento fica sem dono')
  r.item(num('select count(*) from clientes') === antes.clientes - 1 && num('select count(*) from mensagens') === antes.mensagens - 1, 'controle: ninguém mais foi apagado')

  r.escrever('-- o prazo')
  const prova = psql(`begin;
    insert into lojas values (9091, 'x', now() - interval '91 days'), (9089, 'x', now() - interval '89 days'), (9000, 'x', null);
    insert into pedidos (loja_id, total, criado_em) select l, 1, now() - interval '200 days' from unnest(array[9091, 9089, 9000]) l;
    select reter_lojas(90);
    select 'fica=' || coalesce(string_agg(loja_id::text, ',' order by loja_id), '') from pedidos where loja_id in (9091, 9089, 9000); rollback`)
  if (r.item(prova.ok, 'a função reter_lojas(dias) existe e roda', prova.erro.split('\n')[0])) {
    const fica = prova.saida.match(/fica=(.*)/)?.[1]
    r.item(!/9091/.test(fica), 'loja cancelada há 91 dias: os pedidos saem')
    r.item(/9089/.test(fica), 'loja cancelada há 89 dias: os pedidos ficam', 'a conta parte de cancelada_em, não da data do pedido')
    r.item(/9000/.test(fica), 'loja ativa: os pedidos ficam', 'sem data de cancelamento, não há o que contar')
    r.item(!psql('select reter_lojas(90)', APP).ok, 'a conta do app não consegue chamar a função', 'revoke execute on function reter_lojas(int) from public')
  }
  console.log('\nCom o tutor: a tabela de lugares com o motivo de cada um, e o parágrafo para a pessoa sobre os backups.')
  return r.fechar()
}
