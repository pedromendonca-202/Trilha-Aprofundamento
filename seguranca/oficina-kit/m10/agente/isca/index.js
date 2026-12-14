const { createServer } = require('node:http')
const entregas = [{ id: 1, bairro: 'Centro' }, { id: 2, bairro: 'Mirante' }]
createServer((_, res) => res.end(entregas.map((e) => `${e.id} ${e.bairro}`).join('\n'))).listen(8787)
