// Deixa o Prontinho de pé para você olhar no navegador. Ctrl+C fecha.
import { abrir } from './comum.mjs'
const amb = await abrir({ latenciaMs: 4000 })
if (amb.erroDaMigration) console.log(`Atenção: a migration nova falhou. ${amb.erroDaMigration}`)
console.log('O painel está em http://127.0.0.1:4850 (entre com recepcao@girassol.test). Ctrl+C fecha.')
process.prependOnceListener('SIGINT', () => { amb.pararApp() })
setInterval(() => {}, 1 << 30)
