// O modelo de dados de verdade: o que o banco diz, e não o que o README diz.
import { usar } from './comum.mjs'
await usar(async ({ banco }) => {
  const tabelas = await banco.sql(`
    select c.relname as tabela, c.relrowsecurity as rls,
           (select count(*)::int from pg_policy where polrelid = c.oid) as politicas,
           has_table_privilege('anon', c.oid, 'select') as anon_le,
           has_table_privilege('authenticated', c.oid, 'update') as logado_escreve,
           (select string_agg(attname, ', ' order by attnum) from pg_attribute where attrelid = c.oid and attnum > 0 and not attisdropped) as colunas
      from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' order by 1`)
  const sim = (v) => (v ? 'sim' : 'não')
  console.log('tabela       linhas  RLS   políticas  grant de leitura p/ anon  grant de escrita p/ logado')
  for (const t of tabelas) {
    const [{ n }] = await banco.sql(`select count(*)::int as n from "${t.tabela}"`)
    console.log(`${t.tabela.padEnd(12)} ${String(n).padEnd(7)} ${sim(t.rls).padEnd(5)} ${String(t.politicas).padEnd(10)} ${sim(t.anon_le).padEnd(25)} ${sim(t.logado_escreve)}`)
  }
  console.log('\nColunas')
  for (const t of tabelas) console.log(`  ${t.tabela}: ${t.colunas}`)
  console.log('\nO que o banco recusa sozinho (além de "não nulo")')
  for (const r of await banco.sql("select conrelid::regclass::text as tabela, pg_get_constraintdef(oid) as regra from pg_constraint where connamespace = 'public'::regnamespace and contype in ('u','x','c','p','f') order by 1, contype")) console.log(`  ${r.tabela}: ${r.regra}`)
})
