// Aula 13.1: a trilha, o logger e os alertas da lojinha. Repete os ataques e olha o que ficou registrado.
import { Relatorio, docker, exigirDocker } from '../ferramentas/comum.mjs'
import { ATAQUES, entrar, pedir } from '../lojinha/atacar.mjs'

// Pelo nome do contêiner, e não por 127.0.0.1: ali a imagem do Postgres aceita qualquer senha.
export const psql = (sql, { usuario = 'postgres', senha = '', banco = 'lojinha-banco' } = {}) => {
  const r = docker(['exec', '-e', `PGPASSWORD=${senha}`, banco, 'psql', '-X', '-At', '-F', '|', ...(senha ? ['-h', banco] : []), '-U', usuario, '-d', 'loja', '-v', 'ON_ERROR_STOP=1', '-c', sql], { capturar: true, tolera: true })
  return { ok: r.codigo === 0, saida: r.saida, erro: r.erro }
}
const APP = { usuario: 'app_rw', senha: 'so-deste-lab' }
const conta = (view) => { const r = psql(`select count(*) from ${view}`); return r.ok ? Number(r.saida) : null }

export const ALERTAS = { alerta_conta: ['senhas', 'muitas falhas e depois um sucesso na mesma conta'], alerta_varredura: ['varredura', 'o mesmo IP falhando em muitas contas'], alerta_negados: ['negados', 'acessos negados em série'], alerta_isca: ['exportar', 'leitura da isca'] }

// Linhas de mentira, inseridas e desfeitas numa transação: conferem limite e janela sem esperar cinco minutos.
const linhas = (n, { quem = 'null', acao = "'login'", alvo, resultado, segundos = 10, atras = 0 }) =>
  `insert into audit_log (criado_em, quem, acao, alvo, resultado, ip, requisicao) select now() - interval '${atras} seconds' - (${n} - g) * interval '${segundos} seconds', ${quem}, ${acao}, ${alvo}, '${resultado}', '198.51.100.77', 'r-prova-' || g from generate_series(1, ${n}) g;`
const deu = (n, resultado, op = {}) => linhas(n, { alvo: "'conta 9001'", resultado, ...op })
export const CASOS = {
  alerta_conta: [
    [deu(5, 'falha', { atras: 10 }) + deu(1, 'ok', { quem: "'conta 9001'" }), true, 'cinco falhas e depois um sucesso'],
    [deu(2, 'falha', { atras: 10 }) + deu(1, 'ok', { quem: "'conta 9001'" }), false, 'quem errou a senha duas vezes e acertou'],
  ],
  alerta_varredura: [
    [linhas(12, { alvo: "'conta ' || (9000 + g)", resultado: 'falha' }), true, 'doze contas falhando do mesmo IP em dois minutos'],
    [linhas(12, { alvo: "'conta 9001'", resultado: 'falha' }), false, 'doze falhas numa conta só (essa é a outra view)'],
  ],
  alerta_negados: [
    [linhas(12, { quem: "'conta 9001'", acao: "'ver_pedido'", alvo: "'pedido ' || g", resultado: 'negado' }), true, 'doze acessos negados em dois minutos'],
    [linhas(12, { quem: "'conta 9001'", acao: "'ver_pedido'", alvo: "'pedido ' || g", resultado: 'negado', segundos: 600 }), false, 'doze negados espalhados por duas horas'],
  ],
}
function simular(view, sql) {
  const r = psql(`begin; select 'n=' || count(*) from ${view}; ${sql} select 'n=' || count(*) from ${view}; rollback`)
  const n = [...r.saida.matchAll(/n=(\d+)/g)].map((m) => Number(m[1]))
  return n.length === 2 ? n : [0, -1]
}

export async function conferir() {
  exigirDocker()
  const r = new Relatorio('13.1', 'Conferência da 13.1: trilha, log e alertas da lojinha')
  if (!r.item(await pedir('/saude').then((x) => x.status === 200, () => false), 'a lojinha está de pé', 'suba com: lojinha/lojinha.sh subir')) return r.fechar()

  r.escrever('-- a trilha')
  const colunas = psql("select string_agg(column_name, ',') from information_schema.columns where table_schema = 'public' and table_name = 'audit_log'").saida.split(',')
  if (!r.item(['quem', 'acao', 'alvo', 'resultado', 'ip', 'requisicao'].every((c) => colunas.includes(c)), 'a tabela audit_log existe, com as colunas do marco', 'rode o seu SQL com: lojinha/lojinha.sh sql ~/oficina/lojinha/auditoria.sql')) return r.fechar()
  const antes = conta('audit_log')
  await entrar('ana@flordesal.test', 'errada'); await entrar('ana@flordesal.test')
  r.item(conta('audit_log') >= antes + 2, 'um login certo e um errado viram duas linhas', 'escreva o insert em app/auditoria.mjs e rode lojinha/lojinha.sh refazer; se já escreveu, veja o erro em lojinha/lojinha.sh logs')
  const ultima = psql("select quem, acao, resultado, ip, requisicao from audit_log where acao = 'login' order by id desc limit 1").saida.split('|')
  r.item(ultima.length === 5 && ultima.every(Boolean), `a linha diz quem, o quê, resultado, de onde e a requisição (${ultima.join(' ')})`)
  for (const [nome, sql] of [['alterar', "update audit_log set quem = 'ninguém'"], ['apagar', 'delete from audit_log'], ['esvaziar', 'truncate audit_log']]) {
    const app = psql(sql, APP), dono = psql(`begin; ${sql}; rollback`)
    r.item(!app.ok && /permission denied/.test(app.erro), `a conta do app não consegue ${nome}`, 'falta o revoke, ou sobrou permissão: a camada 1 do marco')
    r.item(!dono.ok, `nem o dono consegue ${nome} por engano`, nome === 'esvaziar' ? 'o TRUNCATE precisa do trigger dele' : 'falta o trigger: a camada 2 do marco')
  }

  r.escrever('-- o log')
  const desde = new Date(Date.now() - 1000).toISOString()
  const { cookie } = await entrar('ana@flordesal.test')
  const cpf = '000.000.002-99', cpfDaLoja1 = psql("select cpf from clientes where loja_id = 1 and not arquivado order by nome limit 1").saida || cpf
  const busca = await pedir('/clientes/buscar', { metodo: 'POST', json: { cpf: cpfDaLoja1 }, cookie })
  r.item(busca.status === 200 && busca.corpo?.length === 1, `a busca por CPF funciona por POST /clientes/buscar (${busca.status})`, 'troque a rota em app/servidor.mjs; o CPF chega em ctx.corpo.cpf')
  r.item((await pedir(`/clientes?cpf=${encodeURIComponent('111.111.111-11')}`, { cookie })).status === 404, 'a rota antiga, com o CPF na URL, não existe mais')
  await new Promise((ok) => setTimeout(ok, 500))
  const digitos = cpfDaLoja1.replace(/\D/g, '')
  for (const c of ['app', 'borda']) {
    const l = docker(['logs', '--since', desde, `lojinha-${c}`], { capturar: true, tolera: true }), texto = `${l.saida}\n${l.erro}`
    const vazou = [['o cookie de sessão', cookie?.split('=')[1]], ['a senha', 'senha-do-lab'], ['o CPF', cpfDaLoja1], ['o CPF', digitos]].filter(([, v]) => v && (texto.includes(v) || texto.includes(encodeURIComponent(v)))).map(([n]) => n)
    r.item(texto.trim().length > 20 && !vazou.length, `o log ${c === 'app' ? 'do app' : 'do proxy'} não traz cookie, senha nem CPF`, vazou.length ? `achei: ${[...new Set(vazou)].join(', ')}` : 'não achei linha nenhuma: o app parou de registrar os pedidos?')
  }

  r.escrever('-- os alertas')
  const negadosAntes = conta("audit_log where resultado = 'negado'")
  await ATAQUES.negados()
  r.item(conta("audit_log where resultado = 'negado'") >= negadosAntes + 10, 'doze pedidos alheios negados viram linhas na trilha')
  for (const [view, [ataque, nome]] of Object.entries(ALERTAS)) {
    if (!r.item(conta(view) !== null, `a view ${view} existe (${nome})`, 'crie em alertas.sql e rode com: lojinha/lojinha.sh sql ~/oficina/lojinha/alertas.sql')) continue
    r.item(/security_invoker=(true|on)/.test(psql(`select array_to_string(reloptions, ',') from pg_class where relname = '${view}'`).saida), `${view} respeita a permissão de quem pergunta`, 'falta with (security_invoker = true)')
    if (view === 'alerta_isca') {
      const n = conta(view); await ATAQUES.exportar()
      r.item(conta(view) > n, 'a exportação da loja 1 dispara a isca', "a isca está na loja 1, arquivada? O ISCA_ID está em ~/oficina/lojinha/.env, e você rodou o refazer? A função exportarClientes registra 'leu_isca'?")
      continue
    }
    for (const [sql, deve, frase] of CASOS[view]) {
      const [x, y] = simular(view, sql)
      r.item(deve ? y > x : y === x, `${view} ${deve ? 'mostra' : 'não mostra'} ${frase}`, `compare o limite e a janela com os da aula, e rode você mesmo: lojinha/lojinha.sh atacar ${ataque}`)
    }
  }
  const calma = Object.keys(ALERTAS).map((v) => [v, conta(v)])
  const s = await entrar('carla@paonosso.test'); await pedir('/pedidos/1', { cookie: s.cookie }); await pedir('/clientes/exportar', { cookie: s.cookie })
  const tocou = calma.filter(([v, n]) => n !== null && conta(v) > n).map(([v]) => v)
  r.item(!tocou.length, 'controle: um uso normal, na outra loja, não dispara nenhum alerta', tocou.join(', '))
  console.log('\nCom o tutor: quem recebe cada alerta, o que faz em seguida e se um dia comum o dispararia.')
  return r.fechar()
}
