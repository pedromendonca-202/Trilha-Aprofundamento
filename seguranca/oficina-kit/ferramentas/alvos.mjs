// Os alvos da oficina: de que aula é cada um, quanta memória pede e o que fazer antes e depois de subir.
// Campos: lab (precisa da rede interna), construir (sobe com --build), antes(opcoes), env(opcoes), depois(),
// pasta (projeto de terceiro que usa o compose do kit pelo .env dele), ou subir(opcoes)/parar(apagar) próprios.
import { randomBytes } from 'node:crypto'
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ALVOS, Aviso, KIT, OFICINA, caixa, clonarFixado, compose, docker, enderecoDoAlvo, rodar } from './comum.mjs'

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
    aulas: '2.1 (opcional), 2.4, 6.1 a 6.6, 7.3 e 7.6', memoria: '0,6 GB', lab: true, construir: true,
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
  automacao: {
    aulas: '7.5', memoria: '0,8 GB', lab: true, env: ambienteDoModelo, servicos: ['n8n', 'mailpit', 'crm-falso', 'llm'],
    depois: (opcoes) => `n8n:             http://localhost:5678   (no primeiro acesso, crie a conta de dono com um email fictício)
Caixa de email:  http://localhost:8025   (Mailpit: recebe tudo e não envia nada)${comoChegarEmLocalhost()}
CRM falso:       só por dentro; o que ele recebeu: ./oficina logs crm-falso
Modelo:          ${ambienteDoModelo(opcoes).LLM_MODO === 'simulado' ? 'simulado, sem custo' : 'o do seu provedor, com a sua chave'}
O fluxo "lead-para-vendedor" já está publicado. Mais em ~/oficina/kit/automacao/LEIA.md`,
  },
  lojinha: {
    aulas: '13.1, 13.3 e 14.2', memoria: '0,2 GB',
    subir: async (_, { refazer } = {}) => { rodar('sh', [join(KIT, 'lojinha', 'lojinha.sh'), refazer ? 'refazer' : 'subir']) },
    parar: (apagar, { calado } = {}) => { rodar('sh', [join(KIT, 'lojinha', 'lojinha.sh'), apagar ? 'apagar' : 'parar'], { tolera: calado, capturar: calado }) },
  },
  waf: {
    aulas: '11.4', memoria: '0,6 GB', lab: true,
    subir: subirWaf, trocarNivel: (n, rest, excecoes) => subirContainerWaf(String(n), rest, { capturar: true, excecoes }),
    // O Juice Shop tem o próprio "parar".
    parar: (apagar, { calado } = {}) => {
      const r = compose('waf', ['down', ...(apagar ? ['-v'] : [])], { capturar: true, tolera: true })
      if (!calado && r.codigo !== 0) throw new Aviso(r.erro)
      if (!calado) console.log('O Juice Shop continua de pé; para parar: ./oficina parar juice-shop')
    },
  },
  dns: {
    aulas: '11.5', memoria: '0,1 GB',
    // O CoreDNS só relê a zona quando o número de série muda: recriar o contêiner evita essa pegadinha.
    logoDepois: () => compose('dns', ['up', '-d', '--force-recreate'], { capturar: true }),
    depois: () => `Pergunte a ele, de dentro da caixa:
  dig @$OFICINA_IP +short TXT confeitaria.test
  lab-11-5/auditar.sh confeitaria.test
A zona que você corrige: ~/oficina/kit/dns/zonas/confeitaria.test
Depois de editar: ./oficina refazer dns`,
  },
}
// A cópia do aluno só traz as pastas do que já foi publicado.
export const ALVO = Object.fromEntries(Object.entries(TODOS).filter(([n]) => existsSync(join(KIT, n, 'compose.yaml'))))
export const APELIDO = { juice: 'juice-shop', juiceshop: 'juice-shop', vn: 'vulnerable-node', threatdragon: 'threat-dragon', webauthn: 'passkeys' }

/** Quem responde no fluxo da 7.5: o modelo simulado (padrão) ou um provedor, com a chave de quem roda. */
function ambienteDoModelo(opcoes = []) {
  const valor = (nome) => (opcoes.includes(nome) ? opcoes[opcoes.indexOf(nome) + 1] : undefined)
  const modo = valor('--llm') ?? 'simulado', modelo = valor('--modelo') ?? ''
  if (!['simulado', 'chave'].includes(modo)) throw new Aviso('O modelo é --llm simulado (o padrão, sem custo) ou --llm chave, com a sua chave em LLM_CHAVE.', 2)
  if (modo === 'chave' && (!process.env.LLM_CHAVE || !modelo)) throw new Aviso('Com --llm chave, diga o modelo (--modelo <nome>) e ponha a chave na variável LLM_CHAVE, só neste terminal.', 2)
  return { LLM_MODO: modo, LLM_MODELO: modelo }
}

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


const EXCECOES = join(OFICINA, 'waf-excecoes.conf')
/** O WAF fica na frente do Juice Shop: sobe a loja antes e depois só o contêiner dele. */
async function subirWaf(opcoes) {
  const i = opcoes.indexOf('--paranoia')
  const nivel = i >= 0 ? opcoes[i + 1] : (opcoes.find((o) => o.startsWith('--paranoia='))?.split('=')[1] ?? '1')
  if (!/^[1-4]$/.test(nivel ?? '')) throw new Aviso('O nível de paranoia vai de 1 a 4. Ex.: ./oficina subir waf --paranoia 3', 2)
  const rest = opcoes.includes('--metodos-rest')
  console.log('Subindo o Juice Shop e o WAF (na primeira vez baixa as imagens)...')
  compose('juice-shop', ['up', '-d', '--wait', '--wait-timeout', '300'])
  subirContainerWaf(nivel, rest)
  console.log(`\nwaf de pé, no nível ${nivel}${rest ? ', aceitando PUT, PATCH e DELETE' : ''}.
Abra no navegador de laboratório: ${enderecoDoAlvo(8081)}
De dentro da caixa: curl -H 'Host: loja.lab' http://$OFICINA_IP:8081/
As regras que casaram: ./oficina logs waf
As suas exceções: ~/oficina/waf-excecoes.conf`)
}
function subirContainerWaf(nivel, rest, { excecoes = EXCECOES, ...op } = {}) {
  if (!existsSync(EXCECOES)) { mkdirSync(OFICINA, { recursive: true }); copyFileSync(join(KIT, 'waf', 'excecoes-modelo.conf'), EXCECOES) }
  compose('waf', ['up', '-d', '--wait', '--wait-timeout', '180', '--force-recreate'], { ...op, env: { WAF_EXCECOES: excecoes, WAF_PARANOIA: nivel, ...(rest ? { WAF_METODOS: 'GET HEAD POST OPTIONS PUT PATCH DELETE' } : {}) } })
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
