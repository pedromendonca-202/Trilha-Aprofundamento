// Não mexa. Sobe o banco, carrega permissao.sql e mostra o que cada pessoa alcança: node ver.mjs
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { buscar, podeVer } from './permissao.mjs'

const ler = (arq) => fs.readFileSync(new URL(arq, import.meta.url), 'utf8')
const banco = await iniciarPostgres({ pasta: fileURLToPath(new URL('.dados/ver', import.meta.url)), porta: 4629, zerar: true, config: { statement_timeout: 8000 } })
try {
  for (const arq of ['esquema.sql', 'dados.sql', 'permissao.sql']) await banco.sql(ler(arq))
  const pool = banco.pool({ max: 2 })
  const tenant = 'bem-viver'
  const pergunta = async (usuario, documento) => (await podeVer(pool, { tenant, usuario, documento }) ? 'sim' : 'não')

  console.log('Pode ver?')
  for (const [usuario, documento] of [['teo', 'aluguel-centro'], ['nina', 'laudo-ana'], ['teo', 'laudo-ana'], ['gabi', 'laudo-ana'], ['caio', 'laudo-ana']]) {
    console.log(`  ${usuario.padEnd(5)} ${documento.padEnd(16)} ${await pergunta(usuario, documento)}`)
  }

  console.log('\nBusca por "laudo", 5 por página')
  for (const usuario of ['nina', 'teo', 'caio']) {
    const achados = await buscar(pool, { tenant, usuario, termo: 'laudo' })
    console.log(`  ${usuario.padEnd(5)} ${achados.length} resultado(s): ${achados.map((d) => d.id).join(', ') || '-'}`)
  }

  console.log('\nO contrato do contador acabou. Apago a tupla dele e pergunto de novo.')
  console.log(`  antes   teo   aluguel-centro   ${await pergunta('teo', 'aluguel-centro')}`)
  await banco.sql("delete from tuplas where sujeito = 'usuario:teo'")
  console.log(`  depois  teo   aluguel-centro   ${await pergunta('teo', 'aluguel-centro')}`)
} catch (e) {
  console.error(`\nO banco recusou: ${e.message}`)
  if (e.code === '57014') console.error('Passou de 8 segundos. Uma recursão que não termina costuma ser um "union all" num caminho que dá volta.')
  process.exitCode = 1
} finally { await banco.parar() }
