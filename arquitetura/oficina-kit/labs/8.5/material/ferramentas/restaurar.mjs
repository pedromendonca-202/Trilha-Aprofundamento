// O teste que vale para backup: voltar o arquivo num banco vazio e comparar com o de hoje.
import fs from 'node:fs'
import path from 'node:path'
import { REPO, usar } from './comum.mjs'
const pasta = path.join(REPO, 'backups')
const arquivo = fs.readdirSync(pasta).filter((f) => f.endsWith('.sql')).sort().at(-1)
if (!arquivo) { console.log('Não há nenhum arquivo em backups/.'); process.exit(1) }
await usar(async ({ banco }) => {
  await banco.sql('create database restauracao')
  await banco.sql(fs.readFileSync(path.join(pasta, arquivo), 'utf8'), undefined, 'restauracao')
  const tabelas = 'select relname as t from pg_class where relnamespace = \'public\'::regnamespace and relkind = \'r\' order by 1'
  const la = (await banco.sql(tabelas, undefined, 'restauracao')).map((l) => l.t)
  console.log(`${arquivo}, o mais novo da pasta\n\ntabela       no backup   hoje`)
  for (const { t } of await banco.sql(tabelas)) {
    const contar = async (nome) => (await banco.sql(`select count(*)::int as n from "${t}"`, undefined, nome))[0].n
    console.log(`${t.padEnd(12)} ${String(la.includes(t) ? await contar('restauracao') : 'não existe').padEnd(11)} ${await contar('postgres')}`)
  }
})
