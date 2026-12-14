#!/usr/bin/env node
// O comando da oficina. Uso: ./oficina <comando> (na caixa, em ~/oficina/kit)
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ALVO, APELIDO, prepararThreatDragon } from './alvos.mjs'
import { Aviso, KIT, OFICINA, caixa, compose, docker, exigirDocker, garantirRedeLab, rodar } from './comum.mjs'

// Conferências que são do Balcão (o "passa se" roda lá, com ./balcao conferir).
const DO_BALCAO = /^(2\.[1-5]|4\.[126]|5\.[1-4]|6\.[3467]|7\.[12467]|8\.[15]|9\.(1|2|3|4|8|10)|11\.3|12\.[13]|13\.[13]|14\.2)$/
// Aulas em que a conferência é na conversa, com o porquê.
const COM_O_TUTOR = {
  '0.1': 'a 0.1 não tem laboratório', '1.1': 'a 1.1 não tem laboratório', '1.2': 'a 1.2 não tem laboratório',
  '1.4': 'a 1.4 não tem laboratório', '4.4': 'a 4.4 não tem laboratório na oficina',
  '4.5': 'as duas recusas aparecem no navegador: mostre ao tutor a mensagem de cada uma',
}

// Correção de referência pronta, para quem pulou o laboratório.
const APLICAR = { '7.5': join(KIT, 'automacao', 'aplicar.mjs') }
const FERRAMENTAS = join(KIT, 'ferramentas', 'binarios.mjs')

const AJUDA = `Oficina da trilha Segurança

  ./oficina subir <alvo>...          sobe um alvo (sem nome: juice-shop)
  ./oficina parar <alvo>|tudo        para; com --apagar-dados, apaga também os dados dele
  ./oficina refazer <alvo>           reconstrói depois de você editar o código do alvo
  ./oficina status                   o que está de pé, endereços e memória
  ./oficina conferir <aula>          confere o laboratório da aula (ex.: conferir 1.3)
  ./oficina logs <alvo>              últimas linhas de log do alvo${existsSync(APLICAR['7.5']) ? '\n  ./oficina aplicar 7.5              troca o fluxo da 7.5 pelo corrigido (para quem pulou o laboratório)' : ''}${existsSync(FERRAMENTAS) ? '\n  ./oficina ferramentas [aula]       instala os programas de uma aula, em versão fixada (ex.: ferramentas 12.1)' : ''}
  ./oficina m3 <lab>                 laboratórios do Módulo 3 (o mesmo que ./kit m3)
  ./oficina balcao <comando>         repassa ao Balcão (o mesmo que ./balcao)

Alvos:
${Object.entries(ALVO).map(([n, a]) => `  ${n.padEnd(17)} aula ${a.aulas}; cerca de ${a.memoria} de memória`).join('\n')}`

function alvo(nome) {
  const n = APELIDO[nome] ?? nome
  if (!ALVO[n]) throw new Aviso(`Não conheço o alvo "${nome}". Os que existem: ${Object.keys(ALVO).join(', ')}.${nome === 'balcao' ? ' O Balcão sobe com ./balcao subir.' : ''}`, 2)
  return n
}

const opComposeDe = (n, opcoes) => ({ env: ALVO[n].env?.(opcoes), pasta: ALVO[n].pasta })
// Projeto de terceiro que ainda não foi baixado não tem o que parar.
const instalado = (n) => !ALVO[n].pasta || existsSync(join(ALVO[n].pasta, '.env'))
const dePe = (n) => instalado(n) && compose(n, ['ps', '-aq'], { capturar: true, tolera: true, ...opComposeDe(n) }).saida !== ''

async function subir(nomes, opcoes, { refazer = false } = {}) {
  const lista = (nomes.length ? nomes : ['juice-shop']).map(alvo)
  caixa(); exigirDocker()
  for (const n of lista) {
    const a = ALVO[n]
    if (a.lab) garantirRedeLab()
    if (a.subir) { await a.subir(opcoes, { refazer }); continue }
    await a.antes?.(opcoes)
    console.log(`Subindo ${n}${a.construir ? ' (na primeira vez constrói as imagens; pode levar alguns minutos)' : ' (na primeira vez baixa a imagem)'}...`)
    compose(n, ['up', '-d', ...(refazer || a.construir ? ['--build'] : []), '--wait', '--wait-timeout', '300'], opComposeDe(n, opcoes))
    await a.logoDepois?.(opcoes)
    console.log(`\n${n} de pé.\n${a.depois(opcoes)}\n`)
  }
}

async function parar(nomes, apagar) {
  if (!nomes.length) throw new Aviso('Diga qual: ./oficina parar <alvo> (ou: parar tudo)', 2)
  caixa(); exigirDocker()
  const todos = nomes.includes('tudo')
  for (const n of todos ? Object.keys(ALVO) : nomes.map(alvo)) {
    if (ALVO[n].parar) await ALVO[n].parar(apagar, { calado: todos })
    else {
      if (!instalado(n) || (todos && !apagar && !dePe(n))) continue
      prepararParaCompose(n)
      compose(n, ['down', ...(apagar ? ['-v'] : [])], opComposeDe(n))
    }
    if (!todos) console.log(`${n} parado${apagar ? ', com os dados apagados' : ''}.`)
  }
  if (todos) {
    pararM3(apagar)
    console.log(`Todos os alvos parados${apagar ? ', com os dados apagados' : ''}. (O Balcão para com ./balcao parar.)`)
  }
}
// O compose do Threat Dragon lê o .env até para derrubar.
const prepararParaCompose = (n) => n === 'threat-dragon' && prepararThreatDragon()
function pararM3(apagar) {
  for (const lab of ['m3/tls', 'm3/jwt']) compose(lab, ['down', ...(apagar ? ['-v'] : [])], { capturar: true, tolera: true, env: { M3_SENHA: 'x' } })
}

function status() {
  const { tipo, ip } = caixa(); exigirDocker()
  console.log(`Caixa: ${{ vm: 'máquina virtual', conteiner: 'contêiner (isolamento mais fraco que o da VM)', fora: 'FORA DA CAIXA' }[tipo]}, IP ${ip}`)
  const rede = docker(['network', 'inspect', 'lab', '--format', '{{.Internal}}'], { capturar: true, tolera: true }).saida
  console.log(`Rede lab: ${rede === 'true' ? 'interna, sem saída' : rede === 'false' ? 'EXISTE, MAS COM SAÍDA (apague e crie com --internal)' : 'ainda não criada'}`)
  const nomes = docker(['ps', '--filter', 'label=com.docker.compose.project', '--format', '{{.Names}}|{{.Label "com.docker.compose.project"}}|{{.Status}}|{{.Ports}}'], { capturar: true }).saida
  const linhas = nomes.split('\n').filter(Boolean).map((l) => l.split('|')).filter(([, p]) => p.startsWith('oficina-') && p !== 'oficina-caixa')
  if (!linhas.length) { console.log('Nenhum alvo de pé. Suba um: ./oficina subir juice-shop'); return }
  const uso = Object.fromEntries(docker(['stats', '--no-stream', '--format', '{{.Name}}|{{.MemUsage}}', ...linhas.map((l) => l[0])], { capturar: true }).saida.split('\n').map((l) => l.split('|')))
  console.log('\nContêiner                    Estado                         Memória     Porta')
  for (const [nome, , estado, portas] of linhas) {
    console.log(`${nome.padEnd(28)} ${estado.padEnd(30)} ${(uso[nome] ?? '').split(' / ')[0].padEnd(11)} ${portas.split(', ').filter((p) => p.includes('->')).join(', ')}`)
  }
}

async function conferir(args) {
  const aula = args[0]
  if (!aula) throw new Aviso('Diga a aula: ./oficina conferir 1.3', 2)
  if (aula === '0.2') return rodar('bash', [join(KIT, 'verificar-0-2.sh')], { tolera: true }).codigo
  if (COM_O_TUTOR[aula]) { console.log(`Nada para conferir por script: ${COM_O_TUTOR[aula]}.`); return 0 }
  // Nas aulas em que o laboratório tem duas partes (6.6, 7.3...), a do kit roda aqui e a do Balcão, com ./balcao conferir.
  const modulo = join(KIT, 'conferir', `${aula}.mjs`)
  const temModulo = /^\d+\.\d+$/.test(aula) && existsSync(modulo)
  if (!temModulo && DO_BALCAO.test(aula)) return balcao(['conferir', ...args])
  if (!temModulo) throw new Aviso(`Não há conferência para "${aula}" neste kit. Confira com o tutor pelo "Passa se" da aula.`, 2)
  const { conferir: executar } = await import(pathToFileURL(modulo))
  return executar(args.slice(1))
}

async function aplicar([aula]) {
  if (!existsSync(APLICAR[aula] ?? '')) throw new Aviso(`Só a 7.5 tem correção pronta: ./oficina aplicar 7.5`, 2)
  caixa(); exigirDocker()
  return (await import(pathToFileURL(APLICAR[aula]))).aplicar()
}

/** "logs <alvo>" ou o nome de um serviço dentro do alvo (a 7.5 usa "logs crm-falso"). */
function logs(nome = '', opcoes) {
  const dono = Object.keys(ALVO).find((n) => ALVO[n].servicos?.includes(nome))
  const n = dono ?? alvo(nome)
  prepararParaCompose(n)
  compose(n, ['logs', '--tail', '100', ...opcoes, ...(dono ? [nome] : [])], { ...opComposeDe(n), tolera: true })
}

function balcao(args) {
  caixa()
  const pasta = process.env.OFICINA_BALCAO ?? join(OFICINA, 'balcao')
  if (!existsSync(join(pasta, 'scripts', 'balcao.mjs'))) {
    const pacote = join(KIT, 'balcao-aluno.bundle')
    if (!existsSync(pacote)) {
      // A escuta não depende do app: a 2.4 (vulnerable-node) e a 4.3 (Keycloak) a usam sem ele.
      if (args[0] === 'escuta') return rodar('node', [join(KIT, 'ferramentas', 'escuta.mjs')], { tolera: true }).codigo ?? 0
      throw new Aviso(`O Balcão ainda não está nesta caixa: ele não foi publicado nesta versão do kit.
Não é erro seu. A nota no começo do laboratório da aula diz o que dá para fazer hoje.
(O "./balcao escuta" já funciona, porque não depende dele.)`)
    }
    console.log(`Instalando o Balcão em ${pasta} (só na primeira vez)...`)
    rodar('git', ['clone', '-q', pacote, pasta])
    rodar('git', ['-C', pasta, 'remote', 'remove', 'origin'])
  }
  if (!existsSync(join(pasta, 'node_modules'))) {
    console.log('Instalando as dependências do Balcão (npm ci)...')
    rodar('npm', ['ci', '--no-audit', '--no-fund'], { cwd: pasta })
  }
  return rodar('node', [join(pasta, 'scripts', 'balcao.mjs'), ...args], { cwd: pasta, tolera: true }).codigo ?? 1
}

async function principal([cmd, ...args]) {
  const opcoes = args.filter((a) => a.startsWith('--'))
  const nomes = args.filter((a, i) => !a.startsWith('--') && !['--paranoia', '--llm', '--modelo'].includes(args[i - 1])) // as opções com valor
  switch (cmd) {
    case 'subir': return subir(nomes, args)
    case 'refazer': if (!nomes.length) throw new Aviso('Diga qual: ./oficina refazer vulnerable-node', 2); return subir(nomes, args, { refazer: true })
    case 'parar': return parar(nomes, opcoes.includes('--apagar-dados'))
    case 'status': return status()
    case 'conferir': case 'verificar': return conferir(args)
    case 'logs': return logs(nomes[0], opcoes)
    case 'aplicar': return aplicar(nomes)
    case 'ferramentas':
      if (!existsSync(FERRAMENTAS)) throw new Aviso('Esta cópia do kit ainda não traz as ferramentas das aulas seguintes.', 2)
      caixa(); return (await import(pathToFileURL(FERRAMENTAS))).ferramentas(args)
    case 'm3': return (await import('./m3.mjs')).m3(args)
    case 'balcao': return balcao(args)
    case undefined: case 'ajuda': case '--ajuda': case '--help': case '-h': console.log(AJUDA); return
    default: throw new Aviso(`Comando desconhecido: ${cmd}\n\n${AJUDA}`, 2)
  }
}

principal(process.argv.slice(2)).then(
  (codigo) => { process.exitCode = codigo ?? 0 },
  (e) => {
    if (!(e instanceof Aviso)) throw e
    console.error(e.message)
    process.exitCode = e.codigo || 1
  },
)
