#!/usr/bin/env node
// Túnel do seu computador até a VM da oficina. Roda no computador: node oficina-kit/tunel.mjs
// Por que existe: o navegador só trata http://localhost como contexto seguro. O cookie __Host- da 2.2 e a
// passkey da 4.5 não funcionam pelo IP da VM. Deixe esta janela aberta; Ctrl+C fecha o túnel.
// A chave SSH é criada aqui, só para isto, e só abre portas da VM: não é a sua, não dá terminal nem roda comando.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { homedir } from 'node:os'
import { join } from 'node:path'

const VM = 'oficina'
const PORTAS = {
  3000: 'Balcão', 3001: 'página de ataque (2.3)', 4000: 'servidor de escuta', 4400: 'provedor de pagamento falso (7.4)', 5678: 'n8n (7.5)', 8000: 'exemplo de passkeys (4.5)', 8025: 'caixa de email da 7.5', 8180: 'Keycloak (4.3)',
  45401: 'Supabase do Balcão (API)', 45403: 'Supabase do Balcão (Studio)', 45404: 'caixa de email do Balcão',
}
const PASTA = join(homedir(), '.oficina-seguranca')
const CHAVE = join(PASTA, 'tunel_ed25519')
const CONHECIDOS = join(PASTA, 'known_hosts')

const sair = (msg) => { console.error(msg); process.exit(1) }
function rodar(prog, args, dica) {
  const r = spawnSync(prog, args, { encoding: 'utf8' })
  if (r.error) sair(`Não encontrei o comando ${prog}. ${dica ?? ''}`)
  if (r.status !== 0) sair(`Falhou: ${prog} ${args[0]}\n${r.stderr}`)
  return r.stdout
}
const mp = (...a) => rodar('multipass', a, 'Quem usa a caixa em contêiner não precisa de túnel: as portas já abrem em localhost.')
const livre = (porta) => new Promise((ok) => {
  const s = createServer().once('error', () => ok(false)).once('listening', () => s.close(() => ok(true)))
  s.listen(porta, '127.0.0.1')
})

const info = JSON.parse(mp('info', VM, '--format', 'json')).info[VM]
if (info.state !== 'Running') sair(`A VM está ${info.state}. Ligue com: multipass start ${VM}`)
const ip = info.ipv4[0]

mkdirSync(PASTA, { recursive: true, mode: 0o700 })
if (!existsSync(CHAVE)) rodar('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'oficina-tunel', '-f', CHAVE], 'Instale o cliente OpenSSH (no Windows: Configurações > Recursos opcionais).')
const publica = readFileSync(`${CHAVE}.pub`, 'utf8').trim()
// Restaurar o snapshot "limpa" apaga esta linha; por isso o script confere toda vez.
mp('exec', VM, '--', 'sh', '-c', `grep -qF '${publica.split(' ')[1]}' ~/.ssh/authorized_keys || echo 'restrict,port-forwarding,command="/usr/sbin/nologin" ${publica}' >> ~/.ssh/authorized_keys`)
const identidade = mp('exec', VM, '--', 'cat', '/etc/ssh/ssh_host_ed25519_key.pub').trim().split(' ').slice(0, 2).join(' ')
writeFileSync(CONHECIDOS, `oficina-vm ${identidade}\n`)

const abertas = []
for (const p of Object.keys(PORTAS)) {
  if (await livre(Number(p))) abertas.push(p)
  else console.log(`Porta ${p} já está em uso no seu computador (${PORTAS[p]} não vai abrir). Feche o programa que a usa e rode de novo.`)
}
if (!abertas.length) sair('Nenhuma porta livre para o túnel. Ele já está aberto em outra janela?')

const ssh = spawn('ssh', [
  '-N', '-F', 'none', '-i', CHAVE, '-p', process.env.OFICINA_SSH_PORTA ?? '22',
  '-o', 'IdentitiesOnly=yes', '-o', 'IdentityAgent=none', '-o', 'ForwardAgent=no', '-o', 'BatchMode=yes',
  '-o', `UserKnownHostsFile="${CONHECIDOS}"`, '-o', 'HostKeyAlias=oficina-vm', '-o', 'StrictHostKeyChecking=yes', '-o', 'HostKeyAlgorithms=ssh-ed25519',
  '-o', 'ServerAliveInterval=15', '-o', 'ExitOnForwardFailure=yes', '-o', 'LogLevel=ERROR',
  ...abertas.flatMap((p) => ['-L', `127.0.0.1:${p}:127.0.0.1:${p}`]), `ubuntu@${ip}`,
], { stdio: 'inherit' })
ssh.on('error', (e) => sair(`Não consegui abrir o ssh: ${e.message}`))
ssh.on('spawn', () => {
  console.log(`Túnel para a VM (${ip}). Deixe esta janela aberta; Ctrl+C fecha.`)
  for (const p of abertas) console.log(`  http://localhost:${p.padEnd(6)} ${PORTAS[p]}`)
  console.log('Os alvos (Juice Shop, vulnerable-node...) continuam no IP da VM, fora do túnel.')
})
ssh.on('exit', (c) => process.exit(c ?? 0))
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => ssh.kill())
