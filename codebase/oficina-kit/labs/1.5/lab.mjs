import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { gitEm } from '../../kit.mjs'
import { campo, preenchido, secao, semComentario, tabela } from '../1.1/texto.mjs'

export const titulo = 'Documentos que dizem a verdade e o teste do novato'

// Estes três têm outro nome no kit para não valerem dentro dele.
const NOME_NO_PROJETO = { gitignore: '.gitignore', 'env.example': '.env.example', 'claude.txt': 'CLAUDE.md' }

export function preparar(ctx) {
  ctx.copiar('painel', 'painel')
  for (const [de, para] of Object.entries(NOME_NO_PROJETO)) fs.renameSync(path.join(ctx.destino, 'painel', de), path.join(ctx.destino, 'painel', para))
  const git = ctx.git('painel')
  git.iniciar()
  git.commitar('painel com os eventos contados na hora', { autor: 'bia', quando: '2026-05-08T11:00:00-03:00' })
  for (const a of ['LEIA.md', 'conversa.md', 'novato.md']) ctx.copiar(a, a)
}

const ler = (...p) => { try { return fs.readFileSync(path.join(...p), 'utf8').replace(/\r\n/g, '\n') } catch { return null } }

// ---- o novato teimoso: só faz o que está num bloco de código do README ----

// Do texto do README à lista de passos. Devolve também as linhas que ele não soube fazer, para dizer na dica.
function passosDoReadme(readme) {
  const passos = []
  const estranhas = []
  for (const [, corpo] of semComentario(readme).matchAll(/^[ \t]*```[^\n]*\n([\s\S]*?)^[ \t]*```/gm)) {
    const linhas = corpo.split('\n').map((l) => l.trim().replace(/^(\$|>|PS>)\s+/, '').replace(/\s+#.*$/, '')).filter((l) => l && !l.startsWith('#'))
    const lidas = linhas.flatMap((l) => l.split(/\s*&&\s*|\s*;\s*/)).map(entender)
    // Bloco sem nenhum comando conhecido é desenho ou saída de exemplo, e não instrução.
    if (!lidas.some((p) => p.tipo !== 'estranha')) continue
    for (const p of lidas) (p.tipo === 'estranha' ? estranhas : passos).push(p)
  }
  return { passos, estranhas: estranhas.map((p) => p.linha) }
}

function entender(linha) {
  const t = (linha.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((x) => x.replace(/^["']|["']$/g, ''))
  if (['cp', 'copy', 'Copy-Item'].includes(t[0])) {
    const [de, para] = t.slice(1).filter((x) => !/^-(Path|Destination|Force|f|n)$/i.test(x))
    return { tipo: 'copiar', de, para, linha }
  }
  if (t[0] === 'npm') {
    if (['install', 'i', 'ci', '-v', '--version'].includes(t[1])) return { tipo: 'nada', linha }
    if (t[1] === 'run' || t[1] === 'run-script') return { tipo: 'script', nome: t[2], linha }
    if (['start', 'test', 't'].includes(t[1])) return { tipo: 'script', nome: t[1] === 't' ? 'test' : t[1], linha }
  }
  if (t[0] === 'node') return /^(-v|--version)$/.test(t[1] ?? '') ? { tipo: 'nada', linha } : { tipo: 'node', args: t.slice(1), linha }
  if ((t[0] === 'git' && t[1] === 'clone') || ['cd', 'Set-Location', 'nvm'].includes(t[0])) return { tipo: 'nada', linha }
  return { tipo: 'estranha', linha }
}

// `npm run x` vira os `node ...` que o script chama (com os pre e post), para rodar sem shell e sem deixar processo solto.
function abrirScript(nome, scripts, fundo = 0) {
  if (!scripts[nome]) return { erro: `o script "${nome}" não existe no package.json` }
  if (fundo > 5) return { erro: `o script "${nome}" chama a si mesmo` }
  const saida = []
  for (const n of [`pre${nome}`, nome, `post${nome}`].filter((x) => scripts[x])) {
    for (const parte of scripts[n].split(/\s*&&\s*/)) {
      const p = entender(parte)
      if (p.tipo === 'node') saida.push(p.args)
      else if (p.tipo === 'script') {
        const r = abrirScript(p.nome, scripts, fundo + 1)
        if (r.erro) return r
        saida.push(...r.args)
      } else return { erro: `a conferência só sabe rodar scripts feitos de "node ..." e "npm run ...", e "${n}" tem: ${parte}` }
    }
  }
  return { args: saida }
}

const esperar = (ms) => new Promise((r) => { setTimeout(r, ms) })
async function responde(url) {
  try { return (await fetch(url, { signal: AbortSignal.timeout(2000) })).status } catch { return 0 }
}

// Um clone do que está commitado, fora da oficina, apagado no fim.
async function emCloneLimpo(projeto, fazer) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'novato-'))
  const clone = path.join(base, 'painel')
  try {
    gitEm(base).ok('clone', '-q', '--no-hardlinks', projeto, clone)
    return await fazer(clone)
  } finally {
    fs.rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  }
}

async function seguirReadme(clone) {
  const readme = ler(clone, 'README.md')
  if (!readme) return 'não há README.md commitado'
  const { scripts = {} } = JSON.parse(ler(clone, 'package.json'))
  const urls = [...new Set([...semComentario(readme).matchAll(/http:\/\/(?:localhost|127\.0\.0\.1):\d+[\w/.-]*/g)].map((m) => m[0].replace(/[.]$/, '')))]
  if (!urls.length) return 'o README não diz que endereço abrir no fim (algo como http://localhost:PORTA/caminho)'
  const { passos, estranhas } = passosDoReadme(readme)
  const aviso = estranhas.length ? `. Linhas que a conferência não sabe rodar: ${estranhas.join(' | ')}` : ''
  if (!passos.length) return `não achei comando nenhum em bloco de código no README${aviso}`
  if (await responde(urls[0])) return `já tem um programa respondendo em ${urls[0]}: pare o seu painel (Ctrl+C) e confira de novo`

  // O ambiente do aluno não ajuda o novato: o que ele exportou na própria máquina fica de fora.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(PAINEL_|NODE_OPTIONS$|NODE_TEST)/.test(k)))
  for (const p of passos) {
    if (p.tipo === 'nada') continue
    if (p.tipo === 'copiar') {
      const [de, para] = [p.de, p.para].map((x) => x && path.resolve(clone, x))
      if (!de || !para || [de, para].some((x) => !x.startsWith(clone + path.sep))) return `não entendi "${p.linha}"`
      if (!fs.existsSync(de)) return `"${p.linha}": ${p.de} não existe num clone limpo`
      fs.copyFileSync(de, para)
      continue
    }
    const r = p.tipo === 'node' ? { args: [p.args] } : abrirScript(p.nome, scripts)
    if (r.erro) return `"${p.linha}": ${r.erro}`
    for (const todos of r.args) {
      // Com --watch o Node abre outro processo, que sobraria depois de parar este.
      const args = todos.filter((a) => !a.startsWith('--watch'))
      const filho = spawn(process.execPath, args, { cwd: clone, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
      let saida = ''
      let fim = null
      filho.stdout.on('data', (d) => { saida += d })
      filho.stderr.on('data', (d) => { saida += d })
      const acabou = new Promise((ok) => { filho.on('close', (codigo) => { fim = { codigo }; ok() }); filho.on('error', (e) => { saida += e.message; fim = { codigo: 1 }; ok() }) })
      try {
        for (let i = 0; i < 100 && !fim; i++) {
          if (await responde(urls[0])) {
            for (const u of urls) {
              const status = await responde(u)
              if (status === 0 || status >= 400) return `o painel subiu, mas ${u}, que está no README, responde ${status || 'nada'}`
            }
            return true
          }
          await Promise.race([acabou, esperar(200)])
        }
        if (!fim) return `"${p.linha}" ficou rodando e ${urls[0]} não respondeu. O que apareceu: ${saida.trim().split('\n').at(-1) || 'nada'}`
      } finally {
        if (!fim) { filho.kill(); await acabou }
      }
      if (fim.codigo !== 0) return `"${p.linha}" terminou em erro: ${saida.trim().split('\n').filter(Boolean).at(-1) ?? 'sem mensagem'}`
    }
  }
  return `os passos do README acabaram e ${urls[0]} não responde: falta o comando que sobe o painel${aviso}`
}

// ---- documentos contra o código ----

// Decisão é registro com data: pode citar o que já não existe. O resto fala do presente.
const REGISTRO = /^docs\/decisoes\//
const NASCE_DEPOIS = /^(\.\/)?(dados(\/|$)|\.env$|node_modules(\/|$))/
function documentos(raiz, rel = '') {
  return fs.readdirSync(path.join(raiz, rel), { withFileTypes: true }).flatMap((d) => {
    if (['node_modules', '.git'].includes(d.name)) return []
    const sub = rel ? `${rel}/${d.name}` : d.name
    return d.isDirectory() ? documentos(raiz, sub) : d.name.endsWith('.md') ? [sub] : []
  })
}
function mentiras(raiz) {
  const pacote = JSON.parse(ler(raiz, 'package.json') ?? '{}')
  const minimo = Number(/(\d+)/.exec(pacote.engines?.node ?? '')?.[1] ?? 0)
  const achadas = []
  for (const doc of documentos(raiz)) {
    const texto = semComentario(ler(raiz, doc))
    for (const [, n] of texto.matchAll(/npm run ([\w:-]+)/g)) if (!pacote.scripts?.[n]) achadas.push(`${doc}: o script "${n}" não existe`)
    // Entre crases pode haver de tudo (nome de branch, de pacote). É caminho quando começa numa pasta da raiz ou termina em extensão conhecida.
    const pareceCaminho = (c) => /^[\w.@/-]+$/.test(c) && !c.startsWith('/') && (/\.(mjs|js|tsx?|json|jsonl|md|ya?ml)$/.test(c) || (c.includes('/') && fs.existsSync(path.join(raiz, c.split('/')[0]))))
    const citados = REGISTRO.test(doc) ? [] : [...texto.matchAll(/`([^`\s]+)`/g)].map((m) => m[1]).filter(pareceCaminho)
    const ligados = [...texto.matchAll(/\]\(([^)#\s]+)/g)].map((m) => m[1]).filter((c) => !/^(https?:|mailto:|\/)/.test(c))
    for (const c of citados) if (!NASCE_DEPOIS.test(c) && ![raiz, path.join(raiz, path.dirname(doc))].some((b) => fs.existsSync(path.join(b, c)))) achadas.push(`${doc}: ${c} não existe`)
    for (const c of ligados) if (!NASCE_DEPOIS.test(c) && !fs.existsSync(path.join(raiz, path.dirname(doc), c))) achadas.push(`${doc}: o link para ${c} não leva a nada`)
    for (const [, v] of texto.matchAll(/\bNode(?:\.js)? (\d+)/g)) if (Number(v) < minimo) achadas.push(`${doc}: diz Node ${v}, e o package.json pede ${pacote.engines.node}`)
  }
  return achadas
}

function textosDe(pasta) {
  return fs.readdirSync(pasta, { withFileTypes: true }).map((d) => (d.isDirectory() ? textosDe(path.join(pasta, d.name)) : ler(pasta, d.name))).join('\n')
}

const PARTES_ADR = ['Contexto', 'Opções', 'Decisão', 'Consequências', 'Rever se']
function conferirDecisao(raiz, onde) {
  const pasta = path.join(raiz, 'docs', 'decisoes')
  const nome = fs.existsSync(pasta) && fs.readdirSync(pasta).find((a) => /^0001-.+\.md$/.test(a))
  if (!nome) return `falta ${onde}/docs/decisoes/0001-<assunto>.md, commitado`
  const md = ler(pasta, nome)
  const vazia = PARTES_ADR.find((p) => !preenchido(secao(md, p), 6))
  if (vazia) return `${nome}: a parte "${vazia}" não existe ou está vazia. As cinco partes são ${PARTES_ADR.join(', ')}`
  const opcoes = secao(md, 'Opções').split('\n').filter((l) => /^\s*([-*]|\d+\.|#{2,}|\|)\s*\S/.test(l) && !/^\s*\|\s*:?-/.test(l))
  return opcoes.length >= 2 || `${nome}: só uma opção não é decisão. Liste a que perdeu também, e por que perdeu`
}

function conferirClaudeMd(md, limite, onde) {
  if (!preenchido(md, 12)) return `${onde}/CLAUDE.md não existe no último commit ou está vazio`
  const diario = md.split('\n').find((l) => /^\s*[-*]?\s*\**\d{1,2}\/\d{1,2}/.test(l))
  if (diario) return `${onde}/CLAUDE.md ainda tem diário ("${diario.trim().slice(0, 40)}..."): o histórico mora no Git, e a decisão em docs/decisoes`
  if (/aspas duplas/i.test(md) && /aspas simples/i.test(md)) return `${onde}/CLAUDE.md tem duas regras que se contradizem (as aspas). O código do projeto mostra qual vale`
  const linhas = md.trim().split('\n').length
  return linhas <= limite || `${onde}/CLAUDE.md tem ${linhas} linhas, e o limite que você escreveu no guia é ${limite}`
}

const SECOES_OPERACAO = ['de pe', 'cada erro', 'voltar', 'quem decide']

export async function conferir(ctx) {
  const { item, modelo, guia } = ctx
  const painel = path.join(ctx.destino, 'painel')
  const git = gitEm(painel)
  const noGuia = ler(guia, 'documentacao.md')
  const limite = Number(/\d+/.exec(campo(noGuia, 'Limite do CLAUDE.md') ?? '')?.[0] ?? 0)

  // Tudo do painel é conferido num clone: vale o que está commitado, como para qualquer pessoa do time.
  // O do README é só dele: seguir os passos cria dados/ e .env, e o clone deixa de ser limpo.
  await item('README: um clone limpo chega à página só com o que está escrito', 'siga o README numa pasta nova', () => emCloneLimpo(painel, seguirReadme))
  await emCloneLimpo(painel, async (clone) => {
    await item('nenhum documento cita o que não existe', '', () => {
      const m = mentiras(clone)
      return !m.length || `${m[0]}${m.length > 1 ? ` (e mais ${m.length - 1})` : ''}`
    })
    await item('npm run docs acha a mentira sozinho', '', () => {
      const r = abrirScript('docs', JSON.parse(ler(clone, 'package.json')).scripts ?? {})
      if (r.erro) return r.erro
      const acusa = (arq, linha) => {
        const inteiro = path.join(clone, arq)
        const antes = fs.existsSync(inteiro) ? fs.readFileSync(inteiro) : ''
        if (linha) fs.writeFileSync(inteiro, `${antes}\n${linha}\n`)
        try { return r.args.some((args) => spawnSync(process.execPath, args, { cwd: clone, encoding: 'utf8', windowsHide: true, timeout: 60_000 }).status !== 0) } finally { if (linha) fs.writeFileSync(inteiro, antes) }
      }
      if (acusa('README.md', '')) return 'num clone limpo ele já termina em erro: ou sobrou uma mentira, ou ele acusa o que só nasce depois (dados/, .env)'
      if (!acusa('README.md', 'Rode `npm run comando-inventado`.')) return 'citei no README um script que não existe, e ele não reclamou'
      if (!acusa('README.md', 'Veja `docs/arquivo-inventado.md`.')) return 'citei no README, entre crases, um arquivo que não existe, e ele não reclamou'
      return acusa('docs/arquitetura.md', 'A pasta `src/inventada/` cuida disso.') || 'citei em docs/arquitetura.md uma pasta que não existe, e ele não reclamou'
    })
    await item('desenho do sistema: as pastas que existem', '', () => {
      const md = ler(clone, 'docs', 'arquitetura.md') ?? ''
      const faltam = fs.readdirSync(path.join(clone, 'src'), { withFileTypes: true }).filter((d) => d.isDirectory() && !md.includes(`src/${d.name}`)).map((d) => `src/${d.name}/`)
      return !faltam.length || `docs/arquitetura.md não fala de ${faltam.join(' e ')}`
    })
    await item('operação: cada erro que o painel imprime tem um primeiro passo', '', () => {
      const md = semComentario(ler(clone, 'docs', 'operacao.md'))
      const vazia = SECOES_OPERACAO.find((s) => !preenchido(secao(md, s), 5))
      if (vazia) return 'docs/operacao.md: preencha as quatro seções. Os comentários em cada uma dizem o que entra'
      if (!md.includes('/saude')) return 'docs/operacao.md: o painel tem um endereço que diz se está bem, e o guia não fala dele. Procure em src/servidor.mjs'
      const codigos = [...new Set(textosDe(path.join(clone, 'src')).match(/PAINEL-\d+/g))].sort()
      // O passo de um código é o que vem depois dele, até o próximo código ou o próximo título.
      const trechos = md.split(/(?=PAINEL-\d+)/)
      const semPasso = codigos.filter((c) => !trechos.some((x) => x.startsWith(c) && preenchido(x.slice(c.length).split(/\n#/)[0], 6)))
      return !semPasso.length || `docs/operacao.md: falta dizer o que fazer em ${semPasso.join(', ')}`
    })
    await item('decisão registrada: por que o progresso é contado, e não guardado', '', () => conferirDecisao(clone, 'painel'))
    await item('CLAUDE.md do painel: só regra, dentro do limite que você escolheu', '', () => {
      if (!limite) return 'escolha o limite primeiro: uma linha "- Limite do CLAUDE.md: N linhas" em guia/documentacao.md'
      return conferirClaudeMd(semComentario(ler(clone, 'CLAUDE.md')), limite, 'painel')
    })
  })

  await item('o teste do novato, com um chat de verdade', 'preencha labs/1.5/novato.md depois de ver um chat novo seguir os documentos', () => {
    const md = ctx.ler('novato.md')
    const minutos = /\d+/.test(campo(md, 'Minutos') ?? '')
    const vazio = ['Onde ele travou', 'O que eu mudei', 'O que eu deixei'].find((r) => !preenchido(campo(md, r), 3))
    if (!minutos) return 'novato.md: quantos minutos levou até a página abrir?'
    if (vazio) return `novato.md: falta "${vazio}..."`
    return git.ok('status', '--porcelain') === '' || 'há mudança no painel que não está em nenhum commit: o novato só enxerga o que foi commitado'
  })
  await item('guia: documentacao.md', '', () => {
    if (noGuia === null) return 'falta o arquivo guia/documentacao.md'
    const linhas = tabela(noGuia).filter((c) => c.length >= 3 && c.every((x) => preenchido(x)))
    if (linhas.length < 3) return 'a tabela precisa de pelo menos três documentos, cada um com a pergunta que responde e quem mantém (o papel)'
    if (!limite) return 'falta a linha "- Limite do CLAUDE.md: N linhas"'
    return preenchido(campo(noGuia, 'O que não escrevemos'), 5) || 'falta a linha "- O que não escrevemos: ..." com o motivo'
  })
  await item('modelo: os documentos de um projeto novo, commitados', '', () => {
    if (!fs.existsSync(path.join(modelo, '.git'))) return 'modelo/ ainda não é um repositório (veja a aula 1.1)'
    return emCloneLimpo(modelo, (m) => {
      const readme = ler(m, 'README.md')
      if (!preenchido(secao(readme, /rodar|comecar|instal/), 2)) return 'README.md do modelo: falta a seção que diz como rodar'
      if (!preenchido(secao(readme, /document|onde (fica|esta)|saber mais/), 4)) return 'README.md do modelo: falta uma seção "Documentos", que aponta para os outros'
      for (const a of ['arquitetura', 'operacao']) if (!preenchido((ler(m, 'docs', `${a}.md`) && semComentario(ler(m, 'docs', `${a}.md`))) ?? '', 20)) return `falta docs/${a}.md no modelo, ou está vazio`
      const d = conferirDecisao(m, 'modelo')
      if (d !== true) return d
      const c = conferirClaudeMd(semComentario(ler(m, 'CLAUDE.md')), limite || Infinity, 'modelo')
      if (c !== true) return c
      const x = mentiras(m)
      return !x.length || `o modelo já nasce mentindo: ${x[0]}`
    })
  })
}
