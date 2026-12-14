// Laboratórios do Módulo 3 (criptografia). Uso: ./kit m3 <lab>   (na caixa, em ~/oficina/kit)
import { randomBytes } from 'node:crypto'
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Aviso, KIT, OFICINA, caixa, compose, docker, enderecoDoAlvo, exigirDocker, garantirRedeLab, rodar, versoes } from './comum.mjs'

export const PASTA = join(OFICINA, 'm3')
const GERADO = join(KIT, 'm3', 'tls', 'gerado')
const SENHAS_IMG = 'oficina-m3-senhas:local'
const JWT_TOOL_IMG = 'oficina-m3-jwt-tool:local'

const AJUDA = `Laboratórios do Módulo 3 (pasta de trabalho: ~/oficina/m3)

  ./kit m3 preparar                cria ~/oficina/m3 com as listas e os arquivos do kit
  ./kit m3 testssl <domínio>       3.2: testssl.sh contra o SEU domínio
  ./kit m3 tls                     3.2: sobe o banco.lab verdadeiro e o impostor
  ./kit m3 tls trocar              3.2: banco.lab passa a levar ao impostor
  ./kit m3 tls destrocar           3.2: banco.lab volta ao verdadeiro
  ./kit m3 tls psql "<string>"     3.2: conecta e pergunta "select quem from origem"
  ./kit m3 senhas                  3.3: terminal com hashcat (CPU), sem rede
  ./kit m3 jwt                     3.4: sobe o serviço de tokens
  ./kit m3 jwt_tool <opções>       3.4: roda o jwt_tool na pasta ~/oficina/m3
  ./kit m3 conferir 3.1|3.2|3.3|3.4 [arquivo]
  ./kit m3 parar                   para os serviços do módulo`

/** Copia os arquivos do kit para a pasta do aluno, sem sobrescrever o que ele já mexeu. */
export function preparar() {
  const copiar = (de, para) => {
    mkdirSync(para, { recursive: true })
    for (const e of readdirSync(de, { withFileTypes: true })) {
      if (e.isDirectory()) copiar(join(de, e.name), join(para, e.name))
      else if (!existsSync(join(para, e.name))) copyFileSync(join(de, e.name), join(para, e.name))
    }
  }
  copiar(join(KIT, 'm3', 'aluno'), PASTA)
  // A 3.3 chama a lista pelo nome, sem a pasta: os dois caminhos funcionam.
  const atalho = join(PASTA, '10k-most-common.txt')
  if (!existsSync(atalho)) symlinkSync('listas/10k-most-common.txt', atalho)
}

/** Lê (ou cria, na primeira vez) o arquivo com a senha de laboratório sorteada. */
function credencial(arquivo, chave, texto) {
  const caminho = join(PASTA, arquivo)
  if (!existsSync(caminho)) {
    writeFileSync(caminho, texto(randomBytes(9).toString('base64url')))
    chmodSync(caminho, 0o600)
  }
  const v = readFileSync(caminho, 'utf8').match(new RegExp(`^${chave}=(.+)$`, 'm'))?.[1]
  if (!v) throw new Aviso(`${caminho} não tem ${chave}. Apague o arquivo e rode de novo.`)
  return v.trim()
}
const senhaTls = () => credencial('tls.env', 'SENHA', (s) => `# Banco de laboratório da 3.2 (./kit m3 tls). Só vale aqui.\nUSUARIO=aluno\nSENHA=${s}\nBANCO=lab\n`)
const senhaJwt = () => credencial('jwt.env', 'SENHA', (s) => `# Login do serviço da 3.4 (./kit m3 jwt). Só vale aqui.\nUSUARIO=ana\nSENHA=${s}\n`)

/** CA do kit, certificado do verdadeiro assinado por ela e certificado autoassinado do impostor. */
function gerarCertificados() {
  if (existsSync(join(GERADO, 'impostor.crt'))) return
  mkdirSync(GERADO, { recursive: true })
  const ssl = (...a) => rodar('openssl', a, { capturar: true, cwd: GERADO })
  const ec = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes']
  const nome = ['-subj', '/CN=banco.lab', '-addext', 'subjectAltName=DNS:banco.lab']
  ssl('req', '-x509', ...ec, '-keyout', 'ca-kit.key', '-out', 'ca-kit.crt', '-days', '3650', '-subj', '/CN=CA do kit da oficina',
    '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign,cRLSign')
  ssl('req', '-x509', ...ec, '-keyout', 'real.key', '-out', 'real.crt', '-days', '3650', ...nome, '-CA', 'ca-kit.crt', '-CAkey', 'ca-kit.key', '-addext', 'basicConstraints=critical,CA:FALSE')
  ssl('req', '-x509', ...ec, '-keyout', 'impostor.key', '-out', 'impostor.crt', '-days', '3650', ...nome)
  for (const k of ['ca-kit.key', 'real.key', 'impostor.key']) chmodSync(join(GERADO, k), 0o600)
}

const tlsDePe = () => docker(['ps', '-q', '--filter', 'name=^m3-psql$'], { capturar: true }).saida !== ''

/** Move o nome banco.lab entre os dois bancos: é o que um DNS envenenado faria. */
export function apontar(para) {
  if (!tlsDePe()) throw new Aviso('Os bancos da 3.2 não estão de pé. Suba com: ./kit m3 tls')
  for (const quem of ['real', 'impostor']) {
    docker(['network', 'disconnect', 'lab', `m3-banco-${quem}`], { capturar: true, tolera: true })
    docker(['network', 'connect', ...(quem === para ? ['--alias', 'banco.lab'] : []), 'lab', `m3-banco-${quem}`], { capturar: true })
  }
}

/** Uma consulta pelo contêiner m3-psql, com a string de conexão dada. */
export function psql(conexao, op = {}) {
  return docker(['exec', 'm3-psql', 'psql', conexao, '-X', '-tA', '-c', 'select quem from origem'], { capturar: true, tolera: true, ...op })
}

function tls([acao, ...resto]) {
  switch (acao) {
    case undefined: case 'subir': {
      garantirRedeLab(); gerarCertificados()
      copyFileSync(join(GERADO, 'ca-kit.crt'), join(PASTA, 'ca-kit.crt'))
      compose('m3/tls', ['up', '-d', '--wait', '--wait-timeout', '120'], { env: { M3_SENHA: senhaTls() } })
      apontar('real')
      console.log(`
Dois bancos de pé. O nome banco.lab leva ao verdadeiro.
  ./kit m3 tls psql "host=banco.lab sslmode=require"
  ./kit m3 tls psql "host=banco.lab sslmode=verify-full sslrootcert=ca-kit.crt"
  ./kit m3 tls trocar      e repita as duas
Usuário, senha e banco já vão preenchidos (estão em ~/oficina/m3/tls.env).`)
      return
    }
    case 'trocar': apontar('impostor'); console.log('Trocado: banco.lab agora leva ao impostor.'); return
    case 'destrocar': apontar('real'); console.log('Desfeito: banco.lab voltou ao banco verdadeiro.'); return
    case 'psql': {
      if (!resto[0]) throw new Aviso('Passe a string entre aspas: ./kit m3 tls psql "host=banco.lab sslmode=require"', 2)
      if (!tlsDePe()) throw new Aviso('Os bancos da 3.2 não estão de pé. Suba com: ./kit m3 tls')
      const r = psql(resto[0])
      if (r.codigo === 0) console.log(`CONECTOU. Quem respondeu: ${r.saida}`)
      else console.log(`NÃO CONECTOU. ${r.erro}`)
      return r.codigo === 0 ? 0 : 1
    }
    case 'parar': compose('m3/tls', ['down'], { env: { M3_SENHA: senhaTls() } }); return
    default: throw new Aviso(`Não conheço "tls ${acao}".\n\n${AJUDA}`, 2)
  }
}

/** Constrói a imagem uma vez só; a etiqueta muda quando o Dockerfile muda. */
function construir(img, pasta) {
  console.log(docker(['image', 'inspect', img], { capturar: true, tolera: true }).codigo ? 'Construindo a imagem (só na primeira vez; pode levar alguns minutos)...' : '')
  docker(['build', '-q', '-t', img, join(KIT, pasta)], { capturar: true })
}
const usuario = () => `${process.getuid?.() || 1000}:${process.getgid?.() || 1000}`
const interativo = () => (process.stdin.isTTY && process.stdout.isTTY ? ['-it'] : ['-i'])

export function hashcat(args, op) {
  return docker(['run', '--rm', '--init', ...(op?.capturar ? [] : interativo()), '--network', 'none', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--user', usuario(), '-e', 'HOME=/home/aluno', '-v', `${PASTA}:/trabalho`, SENHAS_IMG, ...args], { tolera: true, ...op })
}

function senhas(args) {
  construir(SENHAS_IMG, 'm3/senhas')
  if (!args.length) {
    console.log(`Terminal com hashcat, sem rede, na sua pasta ~/oficina/m3 (aqui, /trabalho). Saia com "exit".
  hashcat -m 1400 -a 0 sha256.txt listas/10k-most-common.txt
  hashcat -b -m 1400
`)
  }
  return hashcat(args.length ? args : ['bash']).codigo
}

function jwt([acao]) {
  if (acao === 'parar') { compose('m3/jwt', ['down'], { env: { M3_SENHA: senhaJwt() } }); return }
  if (acao && acao !== 'subir') throw new Aviso(`Não conheço "jwt ${acao}".\n\n${AJUDA}`, 2)
  garantirRedeLab()
  compose('m3/jwt', ['up', '-d', '--build', '--wait', '--wait-timeout', '120'], { env: { M3_SENHA: senhaJwt() } })
  const base = `http://${caixa().ip}:4304`
  console.log(`
Serviço de pé em ${base} (no navegador de laboratório: ${enderecoDoAlvo(4304)})
Usuário ana; senha em ~/oficina/m3/jwt.env. Os tokens valem 5 minutos.
  curl -s ${base}/login -H 'content-type: application/json' -d '{"usuario":"ana","senha":"<senha>"}'
  curl -so ~/oficina/m3/chave-publica.pem ${base}/chave-publica.pem
  curl -si ${base}/v1/admin -H 'Authorization: Bearer <token>'      (e /v2, /v3, /certo)
  ./kit m3 jwt_tool <token> -X a
Guarde os tokens forjados, um por linha, em ~/oficina/m3/tokens.txt e confira: ./kit m3 conferir 3.4`)
}

function jwtTool(args) {
  construir(JWT_TOOL_IMG, 'm3/jwt-tool')
  return docker(['run', '--rm', ...interativo(), '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '-v', `${PASTA}:/trabalho`, JWT_TOOL_IMG, ...args], { tolera: true }).codigo
}

function testssl(args) {
  const alvo = args.find((a) => !a.startsWith('-'))
  if (!alvo) throw new Aviso('Diga o seu domínio: ./kit m3 testssl exemplo.com.br', 2)
  console.log(`testssl.sh contra ${alvo}. Só contra domínio seu (aula 1.4).`)
  return docker(['run', '--rm', ...interativo(), versoes().IMAGEM_TESTSSL, ...args], { tolera: true }).codigo
}

export async function m3([lab, ...args]) {
  if (!lab || lab === 'ajuda') { console.log(AJUDA); return }
  caixa(); preparar()
  if (lab === 'preparar') { console.log(`Pasta pronta: ${PASTA}`); return }
  if (lab === 'conferir' || lab === 'verificar') {
    const modulo = join(KIT, 'conferir', `${args[0]}.mjs`)
    if (!/^3\.[1-4]$/.test(args[0] ?? '')) throw new Aviso('Diga a aula: ./kit m3 conferir 3.1 (ou 3.2, 3.3, 3.4)', 2)
    return (await import(pathToFileURL(modulo))).conferir(args.slice(1))
  }
  exigirDocker()
  switch (lab) {
    case 'tls': return tls(args)
    case 'senhas': return senhas(args)
    case 'jwt': return jwt(args)
    case 'jwt_tool': case 'jwt-tool': return jwtTool(args)
    case 'testssl': return testssl(args)
    case 'parar': tls(['parar']); jwt(['parar']); return
    default: throw new Aviso(`Não conheço "m3 ${lab}".\n\n${AJUDA}`, 2)
  }
}
