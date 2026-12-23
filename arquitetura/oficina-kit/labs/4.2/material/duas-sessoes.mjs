// NÃO MEXA. Duas sessões do Postgres, um passo de cada vez, marcando horários que se sobrepõem.
//   node duas-sessoes.mjs                      no nível padrão, read committed
//   node duas-sessoes.mjs "repeatable read"
//   node duas-sessoes.mjs serializable
import { abrirBanco } from './banco.mjs'

const nivel = process.argv.slice(2).join(' ').toLowerCase() || 'read committed'
if (!['read committed', 'repeatable read', 'serializable'].includes(nivel)) {
  console.error('Os níveis são: "read committed", "repeatable read" e serializable')
  process.exit(1)
}
const banco = await abrirBanco()
const sessoes = { A: await banco.cliente(), B: await banco.cliente() }

const escreve = (quem, texto) => console.log(`${quem === 'A' ? 'A' : '          B'}  ${texto}`)
const esperando = []

// Um passo por vez. Se o banco segura a sessão, a tela diz, e o outro lado continua.
async function passo(quem, frase, sql) {
  const resposta = sessoes[quem].query(sql).then(
    (r) => (r.command === 'ROLLBACK' ? 'ROLLBACK (nada foi gravado)' : r.rows[0] ? JSON.stringify(r.rows[0]) : 'ok'),
    (e) => `ERRO ${e.code}: ${e.message}`,
  )
  const cedo = await Promise.race([resposta, new Promise((ok) => setTimeout(ok, 400, null))])
  if (cedo) return escreve(quem, `${frase}  →  ${cedo}`)
  escreve(quem, `${frase}  →  ... o banco segurou esta sessão`)
  esperando.push(resposta.then((r) => escreve(quem, `(soltou) ${frase}  →  ${r}`)))
}
const conta = (inicio, fim) => `select count(*)::int as ocupados from agendamentos
  where profissional_id = 7 and estado <> 'cancelado' and inicio < '2027-03-10 ${fim}' and fim > '2027-03-10 ${inicio}'`
const marca = (inicio, fim) => `insert into agendamentos (profissional_id, inicio, fim) values (7, '2027-03-10 ${inicio}', '2027-03-10 ${fim}')`

console.log(`Nível: ${nivel}\n`)
await passo('A', 'begin', `begin isolation level ${nivel}`)
await passo('B', 'begin', `begin isolation level ${nivel}`)
await passo('A', 'há alguém entre 10:00 e 10:30?', conta('10:00', '10:30'))
await passo('B', 'há alguém entre 10:15 e 10:45?', conta('10:15', '10:45'))
await passo('A', 'marca 10:00 a 10:30', marca('10:00', '10:30'))
await passo('B', 'marca 10:15 a 10:45', marca('10:15', '10:45'))
await passo('A', 'commit', 'commit')
await Promise.all(esperando)
await passo('B', 'commit', 'commit')
const [{ n }] = await banco.sql('select count(*)::int as n from agendamentos')
console.log(`\nAgendamentos gravados: ${n}${n > 1 ? '  (duas pessoas na mesma cadeira às 10:15)' : ''}`)
await banco.parar()
process.exit()
