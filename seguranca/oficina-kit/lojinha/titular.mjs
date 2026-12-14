// 14.2: cria uma cliente inventada, com rastro espalhado pela lojinha. Uso: lojinha/lojinha.sh titular
import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const docker = (...a) => { const r = spawnSync('docker', a, { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr.trim()); return r.stdout.trim() }

export function semear() {
  const marca = randomBytes(3).toString('hex')
  const t = { id: randomUUID(), nome: `Helena Prova ${marca}`, email: `helena.${marca}@exemplo.test`, cpf: `000.${randomInt(100, 999)}.${randomInt(100, 999)}-99` }
  const sql = `
    insert into clientes (id, loja_id, nome, email, cpf) values ('${t.id}', 1, '${t.nome}', '${t.email}', '${t.cpf}');
    insert into pedidos (loja_id, cliente_id, total, endereco, observacao) values
      (1, '${t.id}', 42, 'Rua das Amostras, 77', 'ligar para ${t.nome} ao chegar'), (1, '${t.id}', 18, 'Rua das Amostras, 77', null);
    insert into mensagens (cliente_id, texto) values ('${t.id}', 'Oi! Meu email mudou para ${t.email}.');
    insert into resumos (loja_id, sobre_cliente, texto) values (1, '${t.id}', '${t.nome} pediu para trocar o email e reclamou do atraso.');
    insert into boletim (email) values ('${t.email}');
    insert into pseudonimos (cliente_id) values ('${t.id}');
    insert into eventos (codigo, acao) select codigo, a from pseudonimos, unnest(array['abriu_cardapio', 'fez_pedido']) a where cliente_id = '${t.id}';`
  docker('exec', 'lojinha-banco', 'psql', '-X', '-q', '-U', 'postgres', '-d', 'loja', '-v', 'ON_ERROR_STOP=1', '-c', sql)
  docker('exec', 'lojinha-app', 'node', '-e', `const fs = require('node:fs'); fs.mkdirSync('/dados/arquivos/${t.id}'); fs.writeFileSync('/dados/arquivos/${t.id}/comprovante.txt', 'Pago por ${t.nome}, CPF ${t.cpf}')`)
  return t
}

if (process.argv[1]?.endsWith('titular.mjs')) {
  const t = semear()
  console.log(`Cliente de teste criada. Nada nela é de alguém de verdade.\n  id     ${t.id}\n  nome   ${t.nome}\n  email  ${t.email}\n  cpf    ${t.cpf}\nO que ela deixou no sistema é você quem acha.`)
}
