// Os alvos da oficina: de que aula é cada um, quanta memória pede e o que fazer antes e depois de subir.
// Campos: lab (precisa da rede interna), construir (sobe com --build), antes(opcoes), env(opcoes), depois(),
// pasta (projeto de terceiro que usa o compose do kit pelo .env dele), ou subir(opcoes)/parar(apagar) próprios.
import { randomBytes } from 'node:crypto'
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ALVOS, KIT, OFICINA, caixa, clonarFixado, docker, enderecoDoAlvo, rodar } from './comum.mjs'

const VN = { url: 'https://github.com/cr0hn/vulnerable-node.git', commit: 'd68f2a3c9277ece2c2feb9976052033bdecd7fbe', pasta: join(ALVOS, 'vulnerable-node') }
// Tag v14.2.0
const SWA = { url: 'https://github.com/MasterKale/SimpleWebAuthn.git', commit: 'b1aa6ebe43917a012887de021b3488cf5af8fdf4', pasta: join(ALVOS, 'SimpleWebAuthn') }

const TODOS = {
  'juice-shop': {
    aulas: '0.2, 2.1', memoria: '0,3 GB', lab: true,
    depois: () => `Abra no navegador de laboratório: ${enderecoDoAlvo(3000)}`,
  },
  'threat-dragon': {
    aulas: '1.3', memoria: '0,2 GB', lab: true, antes: prepararThreatDragon,
    env: () => (process.arch === 'arm64' ? { TD_IMAGEM: 'threatdragon/owasp-threat-dragon:v2.6.2-arm64@sha256:51f60bc2cc1ac1e1eb1c16ebffcfb39b25ccdeaaa0d784c9e954fc337b775a63' } : {}),
    depois: () => `Abra no navegador de laboratório: ${enderecoDoAlvo(8082)}
Entre com "Login to Local Session". "Save" baixa o JSON pelo navegador, então ele já cai no seu computador:
guarde junto da evidência da oficina (a cópia em ~/oficina/modelos/ é opcional).`,
  },
  'vulnerable-node': {
    aulas: '2.1 (opcional), 2.4, 6.1 a 6.6, 7.3, 7.6 e 8.1', memoria: '0,6 GB', lab: true, construir: true,
    antes: prepararVulnerableNode, pasta: VN.pasta,
    depois: () => `Abra no navegador de laboratório: ${enderecoDoAlvo(8888)}
De dentro da caixa: http://$OFICINA_IP:8888
Contas: alice / alice123 e bob / bob123. Roteiros dos labs: ~/alvos/vulnerable-node/docs/labs/
Depois de editar o código: ./oficina refazer vulnerable-node
(ou, em ~/alvos/vulnerable-node: docker compose build web && docker compose up -d web)`,
  },
  keycloak: {
    aulas: '4.3', memoria: '0,7 GB',
    depois: () => `Painel: http://localhost:8180 (usuário admin, senha admin-do-lab)${comoChegarEmLocalhost()}
O mesmo endereço vale no navegador de laboratório e no curl de dentro da caixa. (Não é 8080 porque,
no seu computador, a 8080 é do Burp.)
O realm "lab", a usuária ana e o cliente balcao-lab são você quem cria.`,
  },
  passkeys: {
    aulas: '4.5 (opcional)', memoria: '0,3 GB',
    antes: () => clonarFixado(SWA.pasta, SWA.url, SWA.commit), env: () => ({ SWA_PASTA: SWA.pasta }),
    depois: () => `Abra no navegador de laboratório: http://localhost:8000${comoChegarEmLocalhost()}
O código fica em ~/alvos/SimpleWebAuthn/example (o servidor reinicia quando você salva).`,
  },
  vampi: {
    aulas: '7.1, 7.2', memoria: '0,2 GB', lab: true,
    depois: () => `Duas cópias da mesma API, só na rede interna (sem porta no seu computador):
  vampi-falha   http://${ipNaLab('vampi-falha')}:5000
  vampi-segura  http://${ipNaLab('vampi-segura')}:5000
Antes de usar, crie os dados: curl -s http://<endereço>:5000/createdb`,
  },
  wrongsecrets: {
    aulas: '8.1', memoria: '0,7 GB', lab: true,
    depois: () => `Abra no navegador de laboratório: ${enderecoDoAlvo(8083)}
Os três desafios da aula estão em wrongsecrets/LEIA.md. O app leva até um minuto para responder.`,
  },
}
// A cópia do aluno só traz as pastas do que já foi publicado.
export const ALVO = Object.fromEntries(Object.entries(TODOS).filter(([n]) => existsSync(join(KIT, n, 'compose.yaml'))))
export const APELIDO = { juice: 'juice-shop', juiceshop: 'juice-shop', vn: 'vulnerable-node', threatdragon: 'threat-dragon', webauthn: 'passkeys' }

function comoChegarEmLocalhost() {
  return caixa().tipo === 'vm' ? '\nNo seu computador, deixe o túnel aberto: node oficina-kit/tunel.mjs' : ''
}

export function prepararThreatDragon() {
  const env = join(KIT, 'threat-dragon', '.env')
  mkdirSync(join(OFICINA, 'modelos'), { recursive: true })
  if (existsSync(env)) return
  const chave = () => randomBytes(16).toString('hex')
  writeFileSync(env, `# Gerado por ./oficina subir threat-dragon. Só para este laboratório; não copie para fora.
ENCRYPTION_KEYS=[{"isPrimary": true, "id": 0, "value": "${chave()}"}]
ENCRYPTION_JWT_SIGNING_KEY=${chave()}
ENCRYPTION_JWT_REFRESH_SIGNING_KEY=${chave()}
`)
  chmodSync(env, 0o600)
}


const ipNaLab = (c) => docker(['inspect', '-f', '{{.NetworkSettings.Networks.lab.IPAddress}}', c], { capturar: true, tolera: true }).saida

/**
 * O projeto usa o docker-compose.yml dele com o compose do kit por cima. O .env na pasta junta os dois, e assim os
 * comandos "docker compose ..." que as aulas mandam rodar lá valem com a rede interna e a porta certas.
 */
function prepararVulnerableNode() {
  const novo = clonarFixado(VN.pasta, VN.url, VN.commit)
  const por = (nome, texto) => { if (!existsSync(join(VN.pasta, nome))) writeFileSync(join(VN.pasta, nome), texto) }
  por('.env', `# Gerado por ./oficina subir vulnerable-node. Sem segredo: junta o compose do projeto com o do kit.
COMPOSE_FILE=docker-compose.yml:${join(KIT, 'vulnerable-node', 'compose.yaml')}
`)
  // Sem isto, o node_modules da caixa (Node 24) iria por cima do da imagem (Node 22).
  por('.dockerignore', 'node_modules\n.env\n.git\n')
  const excluir = join(VN.pasta, '.git', 'info', 'exclude')
  if (!readFileSync(excluir, 'utf8').includes('.dockerignore')) appendFileSync(excluir, '.dockerignore\n')
  // As aulas rodam "npm run verify:fixes" daqui, e ele pede o pacote jsonwebtoken.
  if (novo || !existsSync(join(VN.pasta, 'node_modules'))) rodar('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel', 'error'], { cwd: VN.pasta })
}
