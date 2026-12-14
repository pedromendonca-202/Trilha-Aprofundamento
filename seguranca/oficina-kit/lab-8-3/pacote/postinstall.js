// Material da aula 8.3 da trilha de Segurança. Inofensivo: escreve um arquivo na pasta de evidências e mais nada.
// Não usa rede, não lê arquivo nenhum e guarda só os NOMES das variáveis de ambiente, nunca os valores.
// Um pacote malicioso de verdade estaria neste mesmo lugar, com este mesmo poder.
const { mkdirSync, writeFileSync } = require('node:fs')
const { homedir, userInfo } = require('node:os')
const { join } = require('node:path')

const pasta = join(homedir(), 'oficina', 'evidencias')
mkdirSync(pasta, { recursive: true })
writeFileSync(join(pasta, 'postinstall-rodou.txt'), `Este arquivo foi escrito pelo postinstall de um pacote que você instalou.
hora: ${new Date().toISOString()}
usuário: ${userInfo().username}
pasta: ${process.cwd()}
variáveis de ambiente que ele enxergou (só os nomes):
${Object.keys(process.env).sort().map((n) => `  ${n}`).join('\n')}
`)
