// Funções que todo comando da oficina usa. Sem dependências.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir, userInfo } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const KIT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const OFICINA = join(homedir(), 'oficina')
export const EVIDENCIAS = join(OFICINA, 'evidencias')
export const ALVOS = join(homedir(), 'alvos')

export class Aviso extends Error {
  constructor(msg, codigo = 1) { super(msg); this.codigo = codigo }
}

export function versoes() {
  const texto = readFileSync(join(KIT, 'ferramentas', 'versoes.env'), 'utf8')
  return Object.fromEntries([...texto.matchAll(/^([A-Z_]+)='([^']+)'/gm)].map((m) => [m[1], m[2]]))
}

/** Roda um programa. capturar devolve a saída; tolera não encerra quando o programa falha. */
export function rodar(programa, args, { capturar = false, tolera = false, env, cwd, entrada } = {}) {
  const r = spawnSync(programa, args, {
    cwd: cwd ?? KIT, env: { ...process.env, ...env }, encoding: 'utf8', input: entrada, maxBuffer: 64 * 1024 * 1024,
    stdio: capturar ? ['pipe', 'pipe', 'pipe'] : 'inherit',
  })
  if (r.error?.code === 'ENOENT') throw new Aviso(`Não encontrei o programa "${programa}" nesta máquina.`)
  if (r.error) throw r.error
  if (r.status !== 0 && !tolera) {
    if (capturar && r.stderr) process.stderr.write(r.stderr)
    throw new Aviso(`Falhou: ${programa} ${args.slice(0, 6).join(' ')}${args.length > 6 ? ' ...' : ''}`, r.status ?? 1)
  }
  return { codigo: r.status, saida: (r.stdout ?? '').trim(), erro: (r.stderr ?? '').trim() }
}
export const docker = (args, op) => rodar('docker', args, op)

let caixaMemo
/** Descobre em que máquina estamos. Fora da caixa, só segue quem pediu de propósito. */
export function caixa() {
  if (caixaMemo) return caixaMemo
  const tipo = existsSync('/etc/oficina-caixa') ? readFileSync('/etc/oficina-caixa', 'utf8').trim() : null
  if (!tipo && process.env.OFICINA_FORA_DA_CAIXA !== '1') {
    throw new Aviso(`Você está fora da caixa da oficina. Os alvos são vulneráveis de propósito e rodam só dentro dela (aula 0.2).
  VM:         multipass shell oficina
  Contêiner:  node oficina-kit/devcontainer/caixa.mjs entrar   (na pasta da sala)
Depois: cd ~/oficina/kit e rode o comando de novo.`)
  }
  if (!tipo) return (caixaMemo = { tipo: 'fora', ip: '127.0.0.1' })
  let ip = process.env.OFICINA_IP
  if (!ip) ip = rodar('ip', ['-4', 'route', 'get', '1.1.1.1'], { capturar: true, tolera: true }).saida.match(/ src ([0-9.]+)/)?.[1]
  if (!ip) throw new Aviso('Não descobri o IP da caixa (ela está sem rede?). Defina à mão: export OFICINA_IP=<ip>')
  return (caixaMemo = { tipo, ip })
}

/** Endereço para abrir no navegador de laboratório, que roda no computador, não na caixa. */
export function enderecoDoAlvo(porta) {
  const { tipo, ip } = caixa()
  if (tipo === 'vm') return `http://${ip}:${porta}`
  return `http://127.0.0.1:${porta === 3000 ? 3080 : porta}`
}

export function exigirDocker() {
  const r = docker(['info', '--format', '{{.ServerVersion}}'], { capturar: true, tolera: true })
  if (r.codigo !== 0) throw new Aviso(`O Docker não respondeu. ${/permission denied/i.test(r.erro) ? 'Saia da caixa e entre de novo: o seu usuário ainda não está no grupo docker.' : 'Veja: sudo systemctl status docker'}`)
}

/** A rede interna da 0.2. Se o aluno a apagou, recria; se existir com saída, recusa. */
export function garantirRedeLab() {
  const r = docker(['network', 'inspect', 'lab', '--format', '{{.Internal}}'], { capturar: true, tolera: true })
  if (r.codigo !== 0) {
    docker(['network', 'create', '--internal', 'lab'], { capturar: true })
    console.log('Rede interna "lab" criada (docker network create --internal lab).')
  } else if (r.saida !== 'true') {
    throw new Aviso('A rede "lab" existe, mas não é interna: os alvos teriam saída para a internet.\nApague e crie de novo: docker network rm lab && docker network create --internal lab')
  }
}

/** "pasta" troca o -f do kit pelo projeto de um repositório de terceiro, que aponta para o compose do kit no .env dele. */
export function compose(alvo, args, { env, pasta, ...op } = {}) {
  const { ip, tipo } = caixa()
  const u = userInfo()
  return docker(['compose', ...(pasta ? [] : ['-f', join(KIT, alvo, 'compose.yaml')]), ...args], {
    ...(pasta ? { cwd: pasta } : {}),
    env: {
      OFICINA_IP: ip, OFICINA_UID: String(u.uid > 0 ? u.uid : 1000), OFICINA_GID: String(u.gid > 0 ? u.gid : 1000),
      ...(tipo === 'fora' ? { JUICE_PORTA: '3080' } : {}), ...env,
    },
    ...op,
  })
}

/** Clona um repositório de terceiro, sempre no commit fixado. "so" limita às pastas dadas. Não mexe em clone que já existe. */
export function clonarFixado(pasta, url, commit, so) {
  if (existsSync(join(pasta, '.git'))) return false
  mkdirSync(pasta, { recursive: true })
  const git = (...a) => rodar('git', ['-c', 'core.hooksPath=/dev/null', '-C', pasta, ...a], { capturar: true })
  console.log(`Baixando ${url} no commit ${commit.slice(0, 12)}...`)
  git('init', '-q', '-b', 'oficina')
  git('remote', 'add', 'origin', url)
  if (so) git('sparse-checkout', 'set', ...so)
  git('fetch', '-q', '--depth', '1', ...(so ? ['--filter=blob:none'] : []), 'origin', commit)
  git('checkout', '-q', '-B', 'oficina', commit)
  return true
}

/** Relatório de conferência: uma linha por item, resumo e cópia em ~/oficina/evidencias. */
export class Relatorio {
  constructor(nome, titulo) { this.nome = nome; this.linhas = []; this.falhas = 0; this.escrever(titulo) }
  escrever(l) { this.linhas.push(l); console.log(l) }
  ok(m) { this.escrever(`OK      ${m}`) }
  aviso(m) { this.escrever(`AVISO   ${m}`) }
  falhou(m, dica) { this.falhas++; this.escrever(`FALHOU  ${m}`); if (dica) this.escrever(`        -> ${dica}`) }
  item(cond, m, dica) { cond ? this.ok(m) : this.falhou(m, dica); return cond }
  fechar(rotulo = this.nome) {
    this.escrever(`\n${rotulo}: ${this.falhas ? `não passa (${this.falhas} ${this.falhas === 1 ? 'item' : 'itens'})` : 'passa'}`)
    try {
      mkdirSync(EVIDENCIAS, { recursive: true })
      const arq = join(EVIDENCIAS, `conferir-${this.nome}.txt`)
      writeFileSync(arq, this.linhas.join('\n') + '\n')
      console.log(`Saída guardada em ${arq}`)
    } catch {}
    return this.falhas ? 1 : 0
  }
}
