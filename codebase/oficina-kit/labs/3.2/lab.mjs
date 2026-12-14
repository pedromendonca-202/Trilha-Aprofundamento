// Laboratório 3.2, o teste final: o modelo e o guia inteiros, a partir de um clone limpo, e a estreia de alguém que nunca
// os viu. O laboratório não traz projeto: o material é o que o aluno construiu de 1.1 a 3.1.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { campo, preenchido, secao, tabela } from '../1.1/texto.mjs'
import { lerGrafo, semComentarios, volta } from '../1.2/grafo.mjs'
import { fluxoDaCi, partesPreenchidas, versaoDoNode, versoes } from '../1.4/lab.mjs'
import { clonar, git, passarPeloPortao } from '../1.4/portao.mjs'

export const titulo = 'Seu padrão da casa'

export function preparar(ctx) {
  for (const arq of ['LEIA.md', 'tarefa.md', 'novato.md', 'perguntas.md', 'pr.md', 'molde-indice.md']) ctx.copiar(arq, arq)
}

const PAGINAS = {
  'checklist.md': '1.1', 'pastas.md': '1.2', 'nomes.md': '1.3', 'padroes.md': '1.4', 'documentacao.md': '1.5',
  'servicos.md': '2.1', 'dados-e-contratos.md': '2.2', 'repositorios.md': '2.3', 'github.md': '2.4', 'trabalho-em-time.md': '2.5', 'arrumar.md': '3.1',
}
const PARTES_DO_INDICE = ['O que cortamos', 'Como o time adota', 'Como isto muda', 'Quando sair do padrão']
const CASOS = [[45, '45 min'], [60, '1 h'], [90, '1 h 30 min'], [125, '2 h 5 min'], [0, '0 min']]

// Erros plantados no clone do modelo, um por ferramenta.
const ERROS = {
  formato: { 'src/zz-formato.ts': 'export   const  aulas   =    12\n' },
  tipos: { 'src/zz-tipos.ts': "export const minutos: number = 'noventa'\n" },
  lint: { 'src/zz-lint.ts': 'export function mesmaAula(a: string, b: string) {\n  return a === a && b !== \'\'\n}\n' },
  teste: { 'src/zz-teste.test.ts': "import assert from 'node:assert/strict'\nimport { test } from 'node:test'\n\ntest('o portão', () => {\n  assert.equal(1, 2)\n})\n" },
}
// Formatos de chave conhecidos, e senha dentro de endereço de banco.
const SEGREDO = /\b(sb_secret_[\w-]{8,}|sk-[\w-]{20,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}|xox[abp]-[\w-]{10,})|postgres(ql)?:\/\/[^\s:/]+:(?!\[|<|\$|\*)[^\s@]+@|-----BEGIN [A-Z ]*PRIVATE KEY/

const ler = (...p) => { try { return fs.readFileSync(path.join(...p), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') } catch { return null } }
const listar = (pasta) => git(['-c', 'core.quotepath=false', 'ls-files'], pasta).saida.split('\n').filter(Boolean)
const ehRepositorio = (pasta) => fs.existsSync(path.join(pasta, '.git'))
const naoCommitado = (pasta) => git(['status', '--porcelain'], pasta).saida.split('\n').filter(Boolean).map((l) => l.slice(3))
// Texto do molde que ficou por preencher: uma linha inteira entre < e >, ou a pergunta do molde com > e nada embaixo.
const temMolde = (texto) => /^\s*(- )?<(?!!)[^<>\n]{12,}>\s*$/m.test(texto.replace(/```[\s\S]*?```/g, ''))

// Links e comandos que os documentos citam. docs/decisoes é registro com data: pode citar o que já saiu.
function mentiras(pasta, arquivos, scripts) {
  const achadas = []
  for (const arq of arquivos.filter((a) => a.endsWith('.md') && !a.startsWith('docs/decisoes/'))) {
    const texto = ler(pasta, arq) ?? ''
    for (const [, alvo] of texto.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^([a-z][\w+.-]*:|#|\/\/)/i.test(alvo)) continue
      const caminho = path.join(pasta, path.dirname(arq), decodeURI(alvo.split('#')[0]))
      if (!fs.existsSync(caminho)) achadas.push(`${arq} aponta para ${alvo}, que não existe`)
    }
    if (scripts) for (const [, nome] of texto.matchAll(/npm run ([\w:-]+)/g)) if (!scripts[nome]) achadas.push(`${arq} manda rodar "npm run ${nome}", que não existe`)
  }
  return achadas
}

// As peças do modelo que nasceram em cada aula. Cada uma devolve o que falta, ou nada.
const PECAS = [
  ['1.2', (c) => new Set(c.arquivos.filter((a) => /^src\/[^/]+\/.+\.ts$/.test(a)).map((a) => a.split('/')[1])).size < 2 && 'src/ com pelo menos dois assuntos, cada um na sua pasta'],
  ['1.5', (c) => [/rodar|comecar|instal/, /document|onde (fica|esta)|saber mais/].some((s) => !preenchido(secao(ler(c.pasta, 'README.md'), s))) && 'README.md com "Como rodar" e "Documentos"'],
  ['3.2', (c) => !preenchido(secao(ler(c.pasta, 'README.md'), 'Projeto novo'), 10) && 'README.md com "Projeto novo": o que trocar e o que ligar à mão em quem nasce do modelo'],
  ['1.5', (c) => ['docs/arquitetura.md', 'CLAUDE.md'].filter((a) => !preenchido(ler(c.pasta, a), 10)).join(' e ') + ''],
  ['1.5', (c) => !/npm run verificar/.test(ler(c.pasta, 'CLAUDE.md') ?? '') && 'CLAUDE.md dizendo qual comando confere a mudança'],
  ['2.1', (c) => !preenchido(ler(c.pasta, 'docs/servicos.md'), 10) && 'docs/servicos.md'],
  ['2.2', (c) => !(c.arquivos.some((a) => /^src\/contratos\/.+\.test\.ts$/.test(a)) && c.arquivos.some((a) => /^src\/contratos\/.+(?<!\.test)\.ts$/.test(a))) && 'src/contratos/ com o contrato e o teste dele'],
  ['2.4', (c) => !c.arquivos.some((a) => /^\.github\/ISSUE_TEMPLATE\/(?!config\.).+\.(ya?ml|md)$/.test(a)) && 'o formulário de tarefa em .github/ISSUE_TEMPLATE/'],
  ['2.4', (c) => !c.arquivos.includes('.github/pull_request_template.md') && '.github/pull_request_template.md'],
  ['2.5', (c) => !preenchido(secao(ler(c.pasta, 'docs/operacao.md'), 'Como publicar e voltar')) && 'docs/operacao.md com "Como publicar e voltar"'],
]

function decisoes(c) {
  const adrs = c.arquivos.filter((a) => /^docs\/decisoes\/\d{4}-.+\.md$/.test(a))
  const numeros = adrs.map((a) => a.match(/(\d{4})-/)[1])
  for (const [n, aula] of [['0001', '1.5'], ['0002', '2.3']]) if (!numeros.includes(n)) return `falta docs/decisoes/${n}-... (aula ${aula})`
  const repetido = numeros.find((n, i) => numeros.indexOf(n) !== i)
  if (repetido) return `há duas decisões com o número ${repetido}`
  const vazia = adrs.find((a) => !preenchido(secao(ler(c.pasta, a), 'Contexto'), 4))
  return vazia ? `${vazia}: sem contexto, quem chega depois não sabe se a decisão ainda vale` : true
}

function migrations(c) {
  const pasta = ['supabase/migrations', 'migrations'].find((p) => c.arquivos.some((a) => a.startsWith(`${p}/`)))
  if (!pasta) return 'falta a pasta de migrations com a regra de versão (aula 2.5)'
  if (!preenchido(ler(c.pasta, pasta, 'README.md'), 5)) return `${pasta}/README.md não diz a regra de versão`
  const versao = (a) => path.basename(a).match(/^(\d+)_/)?.[1]
  const sql = c.arquivos.filter((a) => a.startsWith(`${pasta}/`) && a.endsWith('.sql'))
  const repetida = sql.find((a, i) => sql.findIndex((b) => versao(b) === versao(a)) !== i)
  return repetida ? `duas migrations com a versão ${versao(repetida)}: o banco pula uma delas` : true
}

// Cada linha do CODEOWNERS precisa casar com algum arquivo: pasta que mudou de nome deixa a linha sem efeito, sem aviso.
function donos(c) {
  const texto = ler(c.pasta, '.github/CODEOWNERS')
  if (!texto) return 'falta .github/CODEOWNERS (aula 2.4)'
  const linhas = texto.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean).map((l) => l.split(/\s+/))
  if (!linhas.some((l) => l.length > 1)) return 'nenhuma linha do CODEOWNERS tem dono'
  const solta = linhas.find(([padrao]) => !git(['ls-files', '-c', '-i', '-x', padrao], c.pasta).saida.trim())
  return solta ? `no CODEOWNERS, ${solta[0]} não casa com nenhum arquivo do modelo` : true
}

// Os nomes que o glossário manda evitar não voltaram ao código, e nenhum assunto importa outro em círculo. src/contratos fica
// de fora dos nomes: é a fronteira, e lá valem os nomes do outro sistema.
const palavras = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length > 2).map((p) => p.replace(/s$/, ''))
function nomesEImports(ctx, c) {
  const grafo = lerGrafo(c.pasta)
  const circulo = volta(Object.fromEntries(Object.entries(grafo).map(([a, no]) => [a, no.importa.map((i) => i.alvo)])))
  if (circulo) return `os imports dão uma volta: ${circulo.join(' -> ')} (aula 1.2)`
  const termos = tabela(secao(ler(ctx.guia, 'nomes.md') ?? '', 'Glossário') ?? '').filter((l) => l.length >= 4 && l[3])
  if (!termos.length) return 'guia/nomes.md não tem glossário com a coluna do que não usar (aula 1.3)'
  for (const [arq, no] of Object.entries(grafo)) {
    if (arq.startsWith('src/contratos/')) continue
    const usadas = new Set(palavras(`${arq} ${semComentarios(no.codigo)}`))
    for (const l of termos) {
      const certas = palavras(`${l[0]} ${l[2]}`)
      const ruim = palavras(l[3].replace(/\([^)]*\)/g, ' ')).find((p) => !certas.includes(p) && usadas.has(p))
      if (ruim) return `${arq} usa "${ruim}", e o guia manda dizer ${l[2] || l[0]}`
    }
  }
  return true
}

// O índice do guia: cada página com a regra e com quem cobra, e o que a "máquina" cobra existe no modelo.
function indice(ctx, c) {
  const texto = ler(ctx.guia, 'README.md')
  if (!texto) return 'falta guia/README.md (aula 0.1); o molde do índice está em molde-indice.md'
  const linhas = tabela(secao(texto, 'Páginas') ?? '')
  const paginas = fs.readdirSync(ctx.guia).filter((a) => a.endsWith('.md') && a !== 'README.md')
  const quem = new Set()
  for (const p of paginas) {
    const l = linhas.find((x) => x[0]?.includes(`(${p})`) || x[0]?.includes(`(./${p})`))
    if (!l) return `${p} não está na tabela "Páginas" com link. Ou entra no índice, ou sai do guia`
    if (!preenchido(l[1], 3)) return `${p}: falta a regra que mais importa. Se não há nenhuma, a página precisa existir?`
    const tipo = /^\W*(m[aá]quina|pessoa)\b/i.exec(l[2] ?? '')?.[1].toLowerCase().replace('á', 'a')
    if (!tipo) return `${p}: diga quem cobra, começando por "máquina" ou "pessoa"`
    quem.add(tipo)
    if (tipo === 'pessoa') { if (!preenchido(l[2], 2)) return `${p}: qual pessoa? Escreva o papel dela`; continue }
    const citados = [...l[2].matchAll(/`([^`]+)`/g)].map((m) => m[1])
    if (!citados.length) return `${p}: se é a máquina que cobra, qual comando ou arquivo? Escreva entre crases`
    for (const x of citados) {
      const script = /^npm (?:run )?([\w:-]+)$/.exec(x)?.[1]
      if (script ? !c.pacote.scripts?.[script] : !fs.existsSync(path.join(c.pasta, x))) return `${p}: \`${x}\` não existe no modelo, então ninguém cobra`
    }
  }
  if (quem.size < 2) return 'tudo com o mesmo cobrador. Releia a tabela: alguma regra a máquina não alcança, e alguma ela já cobra'
  return true
}

// O commit que trouxe a função, e o instante do commit que a pessoa tinha na mão quando começou.
function estreia(modelo) {
  const trouxe = git(['log', '--reverse', '--format=%H %P', '-S', 'duracaoEmTexto', '--', 'src'], modelo).saida.trim().split('\n').find((l) => l.split(' ').length === 2)
  if (!trouxe) return null
  return { base: Number(git(['show', '-s', '--format=%ct', trouxe.split(' ')[1]], modelo).saida) }
}

function rodarDuracao(c) {
  const arq = c.arquivos.find((a) => /^src\/.+\.ts$/.test(a) && !a.endsWith('.test.ts') && /export\s+(async\s+)?(function|const|let)\s+duracaoEmTexto\b/.test(ler(c.pasta, a)))
  if (!arq) return 'nenhum arquivo de src/, na main do modelo, exporta duracaoEmTexto. O PR da estreia já foi juntado?'
  const codigo = `const m = await import(${JSON.stringify(pathToFileURL(path.join(c.pasta, arq)).href)}); console.log(JSON.stringify(${JSON.stringify(CASOS.map(([n]) => n))}.map((n) => m.duracaoEmTexto(n))))`
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', codigo], { encoding: 'utf8', windowsHide: true, timeout: 20_000 })
  if (r.status !== 0) return `${arq} não roda sozinho: ${r.stderr.split('\n').find((l) => /Error/.test(l)) ?? 'erro ao importar'}`
  const saiu = JSON.parse(r.stdout.trim().split('\n').at(-1))
  const errado = CASOS.findIndex(([, texto], i) => saiu[i] !== texto)
  if (errado >= 0) return `duracaoEmTexto(${CASOS[errado][0]}) devolve "${saiu[errado]}", e a tarefa pede "${CASOS[errado][1]}"`
  return c.arquivos.some((a) => a.endsWith('.test.ts') && /duracaoEmTexto/.test(ler(c.pasta, a))) || 'a função está certa, e nenhum teste fala dela. A tarefa pedia'
}

export async function conferir(ctx) {
  const { item } = ctx
  const { modelo, guia } = ctx
  const temModelo = fs.existsSync(modelo) && ehRepositorio(modelo)
  const cl = temModelo ? clonar(modelo) : null
  try {
    const c = cl && !cl.erro ? { pasta: cl.clone, arquivos: listar(cl.clone) } : null
    if (c) { try { c.pacote = JSON.parse(ler(c.pasta, 'package.json')) } catch { c.pacote = {} } }
    // Sem modelo não há o que olhar; cada linha diz isso em vez de quebrar.
    const noModelo = (nome, teste, dica = '') => item(`modelo: ${nome}`, dica, () => (c ? teste(c) : 'modelo/ não existe ou não tem um Git próprio (aula 1.1)'))

    await noModelo('tudo em commit, na main', () => {
      const ramo = git(['branch', '--show-current'], modelo).saida.trim()
      if (ramo !== 'main') return `o modelo está no ramo "${ramo}". Quem clona recebe esse ramo, e não a main`
      const soltos = naoCommitado(modelo)
      return soltos.length ? `fora do commit: ${soltos.slice(0, 4).join(', ')}. Quem clona não recebe` : true
    })
    await noModelo('versões fixas, uma versão do Node e a CI que confere', (x) => {
      for (const teste of [versoes, versaoDoNode, fluxoDaCi]) { const r = teste(x.pasta); if (r !== true) return `${r} (aula 1.4)` }
      return true
    })
    const r = c ? passarPeloPortao(modelo, { prs: [], extra: ERROS, cru: ['formato'] }) : null
    await noModelo('um clone limpo instala e passa no npm run verificar', () => {
      if (!r.instalou) return `npm ci falhou no clone: ${r.porque.split('\n').find((l) => /error/i.test(l)) ?? ''}`
      return r.main.liberado || `o verificar falha no clone (${r.main.motivo}). ${r.main.motivo === 'formato' ? 'Rode npm run arrumar e faça o commit: o formatador olha também os documentos .md' : 'Rode na sua pasta; se lá passa, falta algo no commit'}`
    })
    await noModelo('um erro de formato, de lint, de tipos e de teste não passam', () => {
      if (!r.main?.liberado) return 'só dá para saber com o verificar verde'
      const passou = Object.entries(r.prs).filter(([, x]) => x.liberado).map(([n]) => n)
      return passou.length ? `o verificar deixou passar: ${passou.join(', ')}` : true
    })
    await noModelo('as peças de cada aula estão lá', (x) => {
      const falta = PECAS.map(([aula, teste]) => [aula, teste(x)]).filter(([, f]) => f).map(([aula, f]) => `${f} (aula ${aula})`)
      return falta.length ? `falta ${falta.join('; ')}` : true
    })
    await noModelo('o código usa os nomes do guia, e nenhum import dá a volta', (x) => nomesEImports(ctx, x))
    await noModelo('as decisões têm número próprio e contexto', decisoes)
    await noModelo('a pasta de migrations diz a regra, e nenhuma versão se repete', migrations)
    await noModelo('cada linha do CODEOWNERS ainda vale para algum arquivo', donos)
    await noModelo('os documentos não mentem: todo link e todo comando existem', (x) => {
      const m = mentiras(x.pasta, x.arquivos, x.pacote.scripts ?? {})
      return m.length ? m.slice(0, 3).join('; ') : true
    })

    const temGuia = (nome, teste) => item(`guia: ${nome}`, '', () => (fs.existsSync(guia) ? teste() : 'falta a pasta guia/ (aula 0.1)'))
    await temGuia('todas as páginas existem, sem molde por preencher', () => {
      const falta = Object.entries(PAGINAS).filter(([p]) => !preenchido(ler(guia, p), 10)).map(([p, aula]) => `${p} (aula ${aula})`)
      if (falta.length) return `falta ${falta.join(', ')}`
      const cru = Object.keys(PAGINAS).filter((p) => temMolde(ler(guia, p)))
      return cru.length ? `ainda há texto do molde entre < e > em: ${cru.join(', ')}` : true
    })
    await temGuia('o README é o índice: a regra de cada página e quem a cobra', () => (c ? indice(ctx, c) : 'depende do modelo'))
    await temGuia('o README diz o que saiu, como se adota, como muda e quando não vale', () => partesPreenchidas(ler(guia, 'README.md'), PARTES_DO_INDICE))
    await temGuia('tem Git próprio, tudo em commit, e os links funcionam', () => {
      if (!ehRepositorio(guia)) return 'sem um repositório, ninguém propõe mudança no guia por PR. Dentro de guia: git init -b main'
      const soltos = naoCommitado(guia)
      if (soltos.length) return `fora do commit: ${soltos.slice(0, 4).join(', ')}`
      const m = mentiras(guia, listar(guia), null)
      return m.length ? m.slice(0, 3).join('; ') : true
    })
    await item('nenhuma chave nem arquivo .env, no modelo e no guia', '', () => {
      if (!c || !fs.existsSync(guia)) return 'depende do modelo e do guia'
      const env = c.arquivos.find((a) => /(^|\/)\.env(\.(?!example$)[\w.]+)?$/.test(a))
      if (env) return `${env} está no Git do modelo`
      const doGuia = ehRepositorio(guia) ? listar(guia) : fs.readdirSync(guia)
      const onde = c.arquivos.filter((a) => SEGREDO.test(ler(c.pasta, a) ?? '')).map((a) => `modelo/${a}`).concat(doGuia.filter((a) => SEGREDO.test(ler(guia, a) ?? '')).map((a) => `guia/${a}`))
      return onde.length ? `há um valor com cara de segredo em ${onde[0]}. Se for de verdade, troque a chave antes de apagar a linha: o histórico guarda` : true
    })

    await item('estreia: o PR foi juntado, e a função faz o que a tarefa pede', '', () => (c ? rodarDuracao(c) : 'depende do modelo'))
    await item('estreia: pr.md responde ao modelo de PR do projeto', '', () => {
      const pr = ler(ctx.destino, 'pr.md') ?? ''
      if (!preenchido(pr.replace(/<!--[\s\S]*?-->/g, ''), 10)) return 'pr.md está vazio: cole o texto que a pessoa, ou o chat, escreveu'
      const titulos = [...(c ? ler(c.pasta, '.github/pull_request_template.md') ?? '' : '').matchAll(/^#{2,}\s+(.+)$/gm)].map((m) => m[1].trim())
      const vazios = titulos.filter((t) => !preenchido((secao(pr, t) ?? '').replace(/^\s*>.*$/gm, '')))
      return vazios.length ? `o modelo de PR pergunta, e o texto não responde: ${vazios.join(', ')}. O modelo pergunta demais, ou quem estreou não o achou?` : true
    })
    await item('estreia: cada pergunta virou correção em commit', '', () => {
      const texto = ler(ctx.destino, 'perguntas.md')
      if (!texto) return 'falta perguntas.md'
      const vazio = ['Quem estreou', 'Minutos até o npm run verificar', 'Minutos até o ramo'].find((x) => !preenchido(campo(texto, x) ?? ''))
      if (vazio) return `perguntas.md: falta "${vazio}"`
      const linhas = tabela(texto).filter((l) => l.some(Boolean))
      if (!linhas.length) return 'nenhuma linha na tabela. Se não houve pergunta, escreva "nenhuma" e como você sabe'
      const e = temModelo && estreia(modelo)
      if (!e) return 'a função da tarefa ainda não chegou à main do modelo, então não dá para saber o que veio depois dela'
      for (const [pergunta, mudou, arquivo = ''] of linhas) {
        if (!preenchido(mudou, 3)) return `"${pergunta}": o que mudou por causa disso?`
        if (/^\W*nenhuma\b/i.test(pergunta)) continue
        const [onde, ...resto] = arquivo.replace(/[`\s]/g, '').split('/')
        const pasta = { modelo, guia }[onde]
        if (!pasta || !resto.length) return `"${pergunta}": o arquivo corrigido precisa começar por modelo/ ou guia/`
        const ultimo = ehRepositorio(pasta) ? Number(git(['log', '-1', '--format=%ct', '--', resto.join('/')], pasta).saida) : 0
        if (!ultimo) return `${arquivo} não existe, ou não está em commit`
        if (ultimo <= e.base) return `${arquivo} não mudou desde antes da estreia. Responder no chat não conserta o repositório`
      }
      return true
    })
  } finally { cl?.apagar() }
}
