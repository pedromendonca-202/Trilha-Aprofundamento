// Aula 13.3: o cofre que não apaga e a volta num banco novo, sem nada do que foi plantado.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { OFICINA, Relatorio, exigirDocker, rodar } from '../ferramentas/comum.mjs'
import { psql } from './13.1.mjs'

const V = join(OFICINA, '13-3'), NOVO = { banco: 'lojinha-banco-novo' }

export async function conferir() {
  exigirDocker()
  const r = new Relatorio('13.3', 'Conferência da 13.3: o cofre e a volta')
  r.escrever('-- o cofre')
  const senha = join(V, 'senha-restic.txt'), repo = existsSync(join(V, '.env')) && readFileSync(join(V, '.env'), 'utf8').match(/^RESTIC_REPOSITORY=(.+)$/m)?.[1]
  if (!r.item(repo && existsSync(senha), 'o cofre foi criado e a senha das cópias existe', 'lojinha/lojinha.sh cofre, e a sua senha em ~/oficina/13-3/senha-restic.txt')) return r.fechar()
  const restic = (...a) => rodar('restic', [...a, '--no-cache'], { capturar: true, tolera: true, env: { RESTIC_REPOSITORY: repo, RESTIC_PASSWORD_FILE: senha } })
  const copias = () => { try { return JSON.parse(restic('snapshots', '--json').saida).sort((a, b) => a.time.localeCompare(b.time)) } catch { return [] } }
  const antes = copias()
  if (!r.item(antes.length >= 2, `há pelo menos duas cópias no cofre (${antes.length})`, 'o seu backup.sh, antes e depois do plantio')) return r.fechar()
  const primeira = antes[0]
  const anonimo = await fetch('http://127.0.0.1:3005/copiador/config').then((x) => x.status, () => 0)
  r.item(anonimo === 401, `sem a credencial do cofre, nada (${anonimo})`)
  const apagar = restic('forget', primeira.id)
  r.item(copias().some((c) => c.id === primeira.id), 'com a credencial do backup, a cópia 1 não se apaga', 'o cofre subiu sem --append-only?')
  r.item(/403/.test(apagar.erro + apagar.saida), 'e o cofre respondeu 403 ao pedido de apagar')
  const arquivo = primeira.paths?.[0] ?? ''
  const conteudo = rodar('sh', ['-c', 'restic dump --no-cache "$1" "$2" | tar -t', 'sh', primeira.id, arquivo], { capturar: true, tolera: true, env: { RESTIC_REPOSITORY: repo, RESTIC_PASSWORD_FILE: senha } }).saida
  r.item(['papeis.sql', 'estrutura.sql', 'dados.sql'].every((a) => conteudo.includes(a)), 'a cópia 1 traz papéis, estrutura e dados')

  r.escrever('-- o banco novo')
  const arqEstado = join(homedir(), '.cache', 'oficina-13-3.txt')
  if (!r.item(existsSync(arqEstado), 'o plantio foi feito', 'lojinha/lojinha.sh desastre plantar')) return r.fechar()
  const certo = Object.fromEntries(readFileSync(arqEstado, 'utf8').trim().split(' ').map((x) => x.split('=')).map(([k, v]) => [k, Number(v)]))
  if (!r.item(psql('select 1', NOVO).ok, 'o banco novo está de pé', 'lojinha/lojinha.sh banco-novo')) return r.fechar()
  const n = (sql) => { const x = psql(`select count(*) from ${sql}`, NOVO); return x.ok ? Number(x.saida) : null }
  for (const t of ['clientes', 'usuarios', 'mensagens']) r.item(n(t) === certo[t], `${t}: ${n(t) ?? 'a tabela não existe'} (na cópia 1, ${certo[t]})`, t === 'usuarios' ? 'uma conta a mais é a que o invasor criou: você restaurou a cópia 1?' : undefined)
  const legitimos = n("pedidos where endereco in ('Rua das Amostras, 901', 'Rua das Amostras, 902')")
  r.item(legitimos === 2, `os dois pedidos legítimos do intervalo voltaram (${legitimos ?? 0})`, 'compare os dados.sql das duas cópias, na parte de pedidos, e insira só os de cliente')
  r.item(n('pedidos') === certo.pedidos + 2, `e nenhum outro pedido a mais (${n('pedidos') ?? 0}; o esperado é ${certo.pedidos + 2})`)
  const plantado = [["a conta suporte-tecnico", "usuarios where email like 'suporte-tecnico%'"], ['o papel leitura_bi', "pg_roles where rolname = 'leitura_bi'"], ['a função ajuste_interno', "pg_proc where proname = 'ajuste_interno'"], ['o trigger ajuste', "pg_trigger where tgname = 'ajuste'"], ['o bilhete', "pg_class where relname = 'leia_me'"]].filter(([, sql]) => n(sql)).map(([nome]) => nome)
  r.item(!plantado.length, 'nada do que foi plantado está no banco novo', plantado.join(', '))
  r.item(!psql('update eventos set acao = acao', { ...NOVO, usuario: 'app_rw', senha: 'so-deste-lab' }).ok && !psql('begin; update eventos set acao = acao; rollback', NOVO).ok, 'a proteção da tabela eventos voltou junto')
  r.item(n("pg_roles where rolname = 'app_rw' and rolcanlogin") === 1, 'a conta do app existe no banco novo', 'ela está no papeis.sql')
  r.item(!psql('select 1', { ...NOVO, usuario: 'app_rw', senha: 'so-deste-lab' }).ok, 'e a senha antiga dela não entra mais', 'a senha velha estava ao alcance do invasor: alter role app_rw password \'...\'')

  r.escrever('-- o relógio')
  const rto = existsSync(join(V, 'tempos.txt')) ? readFileSync(join(V, 'tempos.txt'), 'utf8') : ''
  r.item(/rto\D*\d+/i.test(rto) && /rpo\D*\d+/i.test(rto), 'RTO e RPO anotados, em minutos', 'em ~/oficina/13-3/tempos.txt, duas linhas: "RTO: 35" e "RPO: 10"')
  console.log('\nCom o tutor: por que a cópia 1 e não a 2, e onde mora a segunda cópia da senha do cofre.')
  return r.fechar()
}
