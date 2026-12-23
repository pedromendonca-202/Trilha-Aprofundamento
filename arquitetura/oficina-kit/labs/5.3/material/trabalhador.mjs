// Não mexa. O processo do Agendê que cuida dos cadastros. O medir.mjs manda os pedidos, mata este processo e o liga de novo.
import { DBOS } from '@dbos-inc/dbos-sdk'
import { iniciar } from './cadastro.mjs'

process.on('disconnect', () => process.exit())
DBOS.setConfig({ name: 'agende', systemDatabaseUrl: 'postgres://postgres@127.0.0.1:4539/dbos', logLevel: 'error' })
await DBOS.launch() // é aqui que o DBOS procura os workflows que ficaram pela metade
process.on('message', async (clinica) => {
  try { await iniciar(clinica); process.send(clinica) } catch (e) { console.log(`${clinica}: ${e.message}`) }
})
process.send('pronto')
