#!/usr/bin/env node
// A caixa da oficina em contêiner, do lado do seu computador. Só precisa do Docker Desktop e do Node.
// Uso: node devcontainer/caixa.mjs <comando>
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url))
const KIT = resolve(AQUI, '..')
// O comando como você o digita da pasta em que está, para as mensagens poderem ser copiadas.
const EU = `node ${(relative(process.cwd(), fileURLToPath(import.meta.url)) || 'caixa.mjs').replaceAll('\\', '/')}`
const NOME = process.env.OFICINA_CAIXA ?? 'oficina-caixa'
const CASA = '/home/ubuntu'
const COMPOSE = ['compose', '-f', join(AQUI, 'compose.yaml')]
if (process.env.OFICINA_COMPOSE_EXTRA) COMPOSE.push('-f', resolve(process.env.OFICINA_COMPOSE_EXTRA))

const AJUDA = `Caixa da oficina em contêiner (para quem não consegue a VM)

  subir                 constrói e liga a caixa, e copia o kit para dentro
  entrar                abre um terminal dentro da caixa (usuário ubuntu)
  atualizar             copia o kit de novo para dentro da caixa
  trazer <arq> [pasta]  traz um arquivo da caixa (caminho a partir de ~) para o seu computador
  levar <arq> [destino] leva um arquivo do seu computador para a caixa (destino a partir de ~)
  estado                diz se a caixa está ligada
  parar                 desliga a caixa, guardando tudo que está nela
  apagar --sim          apaga a caixa e tudo que está nela (volta ao zero)`

function docker(args, { capturar = false, toleraFalha = false } = {}) {
  const r = spawnSync('docker', args, { stdio: capturar ? ['ignore', 'pipe', 'pipe'] : 'inherit', encoding: 'utf8', windowsHide: true })
  if (r.error) sair('Não encontrei o comando docker. Instale e abra o Docker Desktop.')
  if (r.status !== 0 && !toleraFalha) {
    if (capturar) process.stderr.write(r.stderr)
    process.exit(r.status ?? 1)
  }
  return r
}
function sair(msg, codigo = 1) { console.error(msg); process.exit(codigo) }
const ligada = () => docker(['inspect', '-f', '{{.State.Running}}', NOME], { capturar: true, toleraFalha: true }).stdout.trim() === 'true'
const exigirLigada = () => ligada() || sair(`A caixa está desligada. Ligue com: ${EU} subir`)
const naCasa = (c) => (c.startsWith('/') ? c : `${CASA}/${c.replace(/^~\//, '')}`)

function copiarKit() {
  docker(['exec', NOME, 'sh', '-c', `rm -rf /tmp/kit-novo && mkdir -p /tmp/kit-novo ${CASA}/oficina/kit`])
  docker(['cp', '-q', `${KIT}/.`, `${NOME}:/tmp/kit-novo`])
  // Copia por cima (sem apagar): preserva o .env que os laboratórios geram dentro do kit.
  docker(['exec', NOME, 'sh', '-c',
    `rm -rf /tmp/kit-novo/.git && cp -a /tmp/kit-novo/. ${CASA}/oficina/kit/ && rm -rf /tmp/kit-novo && chown -R ubuntu:ubuntu ${CASA}/oficina && sh ${CASA}/oficina/kit/ferramentas/ajustar.sh`])
}

const [cmd, ...args] = process.argv.slice(2)
switch (cmd) {
  case 'subir': {
    if (docker(['info', '-f', '{{.ServerVersion}}'], { capturar: true, toleraFalha: true }).status !== 0) {
      sair('O Docker não respondeu. Abra o Docker Desktop, espere ele ligar e rode de novo.')
    }
    console.log('Construindo e ligando a caixa (na primeira vez baixa cerca de 1 GB; leva de 3 a 15 minutos, conforme a internet)...')
    if (docker([...COMPOSE, 'up', '-d', '--build', '--wait', '--wait-timeout', '180'], { toleraFalha: true }).status !== 0) {
      sair(`\nA caixa não subiu. A causa está na última mensagem acima. As mais comuns:
  "port is already allocated", "ports are not available" ou "Only one usage of each socket address":
      um programa seu já usa a porta que aparece na mensagem. Feche-o e rode de novo.
  "no space left on device":  falta espaço em disco.
  falha de download ou "toomanyrequests":  espere um pouco e rode de novo; o que já baixou não se perde.
Rodar de novo é sempre seguro: ${EU} subir`)
    }
    copiarKit()
    console.log(`\nCaixa ligada, com o kit em ~/oficina/kit.
  Entrar:   ${EU} entrar
  Depois:   cd ~/oficina/kit && ./oficina ajuda
Cada "./oficina subir <alvo>" diz o endereço para abrir no navegador. O do Juice Shop é http://127.0.0.1:3080.`)
    break
  }
  case 'entrar':
    exigirLigada()
    process.exit(docker(['exec', '-it', '-u', 'ubuntu', '-w', `${CASA}/oficina`, NOME, 'bash', '-l'], { toleraFalha: true }).status ?? 1)
    break
  case 'atualizar':
    exigirLigada(); copiarKit(); console.log('Kit atualizado em ~/oficina/kit.')
    break
  case 'trazer': {
    if (!args[0]) sair(`Diga o arquivo. Ex.: ${EU} trazer oficina/evidencias/verificar-0-2.txt ../oficina-seguranca`, 2)
    exigirLigada()
    const pasta = resolve(args[1] ?? '.')
    if (!existsSync(pasta)) mkdirSync(pasta, { recursive: true })
    docker(['cp', '-q', `${NOME}:${naCasa(args[0])}`, pasta])
    console.log(`Trazido para ${pasta}`)
    break
  }
  case 'levar': {
    if (!args[0]) sair(`Diga o arquivo. Ex.: ${EU} levar notas.txt oficina/`, 2)
    if (/(^|[\\/])(\.env[^\\/]*|\.ssh|\.aws|id_[a-z0-9]+)$/i.test(resolve(args[0]))) sair('Esse arquivo parece guardar credencial. Nada seu entra na caixa (aula 0.2).')
    exigirLigada()
    const destino = naCasa(args[1] ?? 'oficina/')
    docker(['cp', '-q', resolve(args[0]), `${NOME}:${destino}`])
    docker(['exec', NOME, 'chown', '-R', 'ubuntu:ubuntu', destino])
    console.log(`Levado para ${destino}`)
    break
  }
  case 'estado':
    docker([...COMPOSE, 'ps', '-a'])
    break
  case 'parar':
    docker([...COMPOSE, 'stop'])
    console.log('Caixa desligada. O que está nela continua guardado.')
    break
  case 'apagar':
    if (!args.includes('--sim')) sair(`Isso apaga tudo que está dentro da caixa. Traga antes o que quiser guardar e rode: ${EU} apagar --sim`, 2)
    docker([...COMPOSE, 'down', '-v'])
    console.log('Caixa apagada.')
    break
  default:
    console.log(AJUDA)
    process.exit(cmd && cmd !== 'ajuda' ? 2 : 0)
}
