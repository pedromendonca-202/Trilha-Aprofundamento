// Laboratório 1.4: o painel da Farol roda, mas nada impede um erro de entrar. O aluno liga as travas e depois confere que
// elas seguram, passando cinco PRs dos colegas por um portão que repete nesta máquina o que a CI faria.
import fs from 'node:fs'
import path from 'node:path'
import { git as gitEm, lerPrevisao, passarPeloPortao, PRS } from './portao.mjs'

export const titulo = 'Padrões automáticos'

const MENSAGENS = {
  'pr/bia-certificado': ['bia', 'Texto do certificado'],
  'pr/caio-contato': ['caio', 'Lista de emails da turma'],
  'pr/teo-busca': ['teo', 'Busca de aluno pelo nome'],
  'pr/ana-media': ['ana', 'Média da turma'],
  'pr/bia-bonus': ['bia', 'Ponto extra de quem entrega o projeto'],
}
const PARTES = ['O comando', 'O que a máquina cobra', 'Versões', 'O que fica com as pessoas', 'Exceções', 'Quando mudar isto']

export function preparar(ctx) {
  for (const arq of ['LEIA.md', 'previsao.md', 'molde-padroes.md', 'portao.mjs']) ctx.copiar(arq, arq)
  ctx.copiar('projeto', 'projeto')
  const git = ctx.git('projeto')
  git.iniciar()
  git.ok('add', '-A', '--', ':!src/legado', ':!.github')
  git.commitar('Painel da turma: aulas concluídas e situação', { autor: 'ana', quando: '2026-02-09T10:00:00-03:00', tudo: false })
  git.ok('add', '-A', '--', 'src/legado')
  git.commitar('Exportação no formato da planilha da secretaria', { autor: 'caio', quando: '2026-02-20T16:30:00-03:00', tudo: false })
  git.commitar('Lint na CI', { autor: 'teo', quando: '2026-03-02T09:15:00-03:00' })
  for (const pr of PRS) {
    const [autor, mensagem] = MENSAGENS[pr]
    git.ok('switch', '-q', '-c', pr, 'main')
    ctx.copiar(`prs/${pr.slice(3)}`, 'projeto')
    git.commitar(mensagem, { autor, quando: '2026-03-09T11:00:00-03:00' })
  }
  git.ok('switch', '-q', 'main')
}

const ler = (...p) => { try { return fs.readFileSync(path.join(...p), 'utf8') } catch { return null } }
const json = (texto) => { try { return JSON.parse(texto) } catch { return null } }
const semAcento = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// Versão exata: 2.6.11 serve; ^2.6.11, *, latest e 2.x não servem.
export function versoes(pasta) {
  const pacote = json(ler(pasta, 'package.json'))
  if (!pacote) return 'o package.json não existe ou não é um JSON válido'
  const soltas = Object.entries({ ...pacote.dependencies, ...pacote.devDependencies }).filter(([, v]) => !/^(npm:.+@)?\d+\.\d+\.\d+(-[\w.]+)?$/.test(v))
  if (soltas.length) return `versão que muda sozinha: ${soltas.map(([n, v]) => `${n} em "${v}"`).join(', ')}`
  if (gitEm(['ls-files', '--error-unmatch', 'package-lock.json'], pasta).codigo) return 'o package-lock.json não está no Git. Veja se alguém mandou ignorar esse arquivo'
  return true
}

// O mesmo Node em todo lugar em que ele aparece, e o que está rodando agora obedece.
export function versaoDoNode(pasta) {
  const pacote = json(ler(pasta, 'package.json')) ?? {}
  const nvmrc = ler(pasta, '.nvmrc')?.trim()
  if (!nvmrc) return 'falta o .nvmrc, que é onde a CI lê a versão do Node'
  if (/[\0\uFFFD]/.test(nvmrc)) return 'o .nvmrc foi gravado numa codificação que a CI não lê. Aconteceu com o ">" do PowerShell: crie o arquivo pelo editor'
  const trava = [pacote.devEngines?.runtime].flat().find((r) => r?.name === 'node')
  if (!trava || (trava.onFail && trava.onFail !== 'error')) return 'nada impede de rodar com outro Node: "engines" só avisa. Veja na aula qual campo do package.json barra'
  const escritas = { '.nvmrc': nvmrc, 'engines.node': pacote.engines?.node, 'devEngines.runtime.version': trava.version }
  for (const [onde, v] of Object.entries(escritas)) {
    if (!v) return `falta a versão em ${onde}`
    if (!/^v?\d+(\.(\d+|x)){0,2}$/.test(v)) return `${onde} está como "${v}": uma faixa aberta deixa cada máquina com um Node`
  }
  const principais = Object.values(escritas).map((v) => v.replace(/^v/, '').split('.')[0])
  if (new Set(principais).size > 1) return `os lugares discordam: ${Object.entries(escritas).map(([o, v]) => `${o} diz ${v}`).join(', ')}`
  return true
}

// A mesma lista de palavras e símbolos, em qualquer ordem, com outro espaço e outra pontuação opcional: só o formato mudou.
const essencia = (t) => (t.replace(/[\s;,()'"`]+/g, ' ').match(/[\p{L}\p{N}_$]+|[^\s\p{L}\p{N}_$]/gu) ?? []).sort().join(' ')

function commitDeFormato(pasta) {
  const lista = ler(pasta, '.git-blame-ignore-revs')
  const hashes = (lista ?? '').split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
  if (!hashes.length) return 'o .git-blame-ignore-revs não existe ou está vazio. Ele guarda o hash completo do commit que só formatou'
  if (/[\0\uFEFF\uFFFD]/.test(lista)) return 'o .git-blame-ignore-revs foi gravado numa codificação que o Git não lê. Aconteceu com o ">" do PowerShell: crie o arquivo pelo editor e cole o hash'
  for (const h of hashes) {
    if (!/^[0-9a-f]{40}$/.test(h)) return `"${h}" não é um hash completo (40 caracteres). git log --format=%H mostra o completo`
    if (gitEm(['merge-base', '--is-ancestor', h, 'HEAD'], pasta).codigo) return `o commit ${h.slice(0, 7)} não faz parte da main`
    const mudados = gitEm(['diff', '--name-status', `${h}^`, h], pasta).saida.trim().split('\n').filter(Boolean).map((l) => l.split('\t'))
    if (!mudados.some(([, arq]) => arq?.startsWith('src/'))) return `o commit ${h.slice(0, 7)} não formatou nada em src/`
    const outros = mudados.filter(([tipo, arq]) => {
      if (tipo !== 'M') return true
      return essencia(gitEm(['show', `${h}^:${arq}`], pasta).saida) !== essencia(gitEm(['show', `${h}:${arq}`], pasta).saida)
    })
    if (outros.length) return `o commit ${h.slice(0, 7)} não é só formatação: também mudou ${outros.map((o) => o[1]).join(', ')}. Quem revisa não acha essa mudança no meio do resto`
  }
  return true
}

export function fluxoDaCi(pasta) {
  const dir = path.join(pasta, '.github', 'workflows')
  const fluxos = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)) : []
  if (!fluxos.length) return 'falta um arquivo em .github/workflows/'
  const textos = fluxos.map((f) => [f, ler(dir, f).split(/\r?\n/).map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n')])
  for (const [f, t] of textos) {
    if (/continue-on-error:\s*true/.test(t)) return `${f}: um passo que pode falhar sem reprovar nada não é trava`
    if (/--write|--fix|run arrumar/.test(t)) return `${f}: a CI está consertando em vez de conferir. O conserto se perde quando a máquina dela é desligada`
    if (/@latest/.test(t)) return `${f}: usa a versão mais nova do dia, e não a do projeto`
    if (/\|\|\s*true/.test(t)) return `${f}: "|| true" transforma falha em sucesso`
  }
  const bom = textos.find(([, t]) => /npm run verificar/.test(t))
  if (!bom) return 'nenhum fluxo roda o mesmo comando que vocês rodam na máquina'
  if (!/pull_request/.test(bom[1])) return `${bom[0]}: não roda em pull request, que é quando ainda dá para impedir`
  if (!/npm ci\b/.test(bom[1])) return `${bom[0]}: instala sem obedecer à lista de versões do projeto`
  if (!/node-version-file/.test(bom[1])) return `${bom[0]}: a versão do Node está escrita de novo aqui, ou nem está. O setup-node sabe ler de um arquivo`
  return true
}

export function partesPreenchidas(texto, partes) {
  if (texto === null) return 'o arquivo não existe'
  const blocos = new Map(texto.split(/^## +/m).slice(1).map((b) => [semAcento(b.split('\n')[0]), b.split('\n').slice(1).join('\n')]))
  const vazias = partes.filter((p) => {
    const corpo = blocos.get(semAcento(p))
    if (corpo === undefined) return true
    const escrito = corpo.replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => !/^\s*>/.test(l)).join(' ')
    return /\b(TODO|a definir|preencher)\b/i.test(escrito) || (escrito.match(/\p{L}{2,}/gu) ?? []).length < 4
  })
  return vazias.length ? `sem a sua resposta em: ${vazias.join(', ')}` : true
}

const ANY = { 'any num arquivo novo': { 'src/turmas/entrada.ts': 'export function primeiroNome(aluno: any) {\n  return aluno.nome\n}\n' } }
const NO_MODELO = {
  tipo: { 'src/zz-portao.ts': "export const minutos: number = 'dez'\n" },
  teste: { 'src/zz-portao.test.ts': "import assert from 'node:assert/strict'\nimport { test } from 'node:test'\n\ntest('portão', () => {\n  assert.equal(1, 2)\n})\n" },
}

export async function conferir(ctx) {
  const { item } = ctx
  const projeto = path.join(ctx.destino, 'projeto')
  const saidaDe = (...args) => ctx.node(['src/index.ts', ...args], { cwd: projeto })

  await item('as versões das dependências são exatas e a lista completa está no Git', '', () => versoes(projeto))
  await item('o Node está fixado, e igual em todo lugar', '', () => versaoDoNode(projeto))
  await item('a formatação foi um commit só dela, e o git blame sabe pular esse commit', '', () => commitDeFormato(projeto))

  await item('a turma-a sai certa: pausa não conta como aula, e 7 aprova', 'compare a saída de "npm start -- turma-a" com as regras do README', () => {
    const { saida } = saidaDe('turma-a')
    return /Aluna 1\D+2 aulas.*aprovad/.test(saida) && /Aluno 2\D+1 aulas.*aprovad/.test(saida)
  })
  await item('a turma-b, com um aluno sem nota, não quebra', 'rode "npm start -- turma-b". O compilador avisa sobre essa linha, se você pedir', () => {
    const { codigo, saida } = saidaDe('turma-b')
    return codigo === 0 && /Aluno 4.*sem nota/i.test(saida) && !/undefined|NaN/.test(saida)
  })
  await item('a planilha da secretaria continua saindo igual', 'a secretaria importa esse arquivo: ligar a ferramenta não pode mudar o que ele contém', () => saidaDe('turma-a', 'planilha').saida.trimEnd() === 'matricula;nome;nota\r\nm1;Aluna 1;7\r\nm2;Aluno 2;9,5')

  // Daqui para baixo, só o que está no commit conta: é o que o colega e a CI recebem.
  const r = passarPeloPortao(projeto, { extra: ANY })
  const primeira = (t) => t.trim().split('\n').find((l) => /error|Error|×/.test(l))?.trim() ?? ''
  await item('um clone limpo instala com npm ci e a main passa no npm run verificar', '', () => {
    if (/EUSAGE/.test(r.porque)) return 'npm ci falhou no clone: ou o package-lock.json não está no commit, ou ele discorda do package.json'
    if (!r.instalou) return `npm ci falhou no clone: ${primeira(r.porque)}`
    if (r.main.liberado) return true
    if (r.main.motivo === 'falta o script') return 'não existe o script "verificar" no package.json commitado'
    if (r.main.motivo === 'formato' && !ler(projeto, '.gitattributes')) return 'na máquina de um colega com Windows, o Git troca o fim de linha e o formatador reclama de todos os arquivos. Falta dizer ao Git qual fim de linha usar'
    return `o verificar falha (${r.main.motivo}). Rode na sua pasta; se lá passa, falta commitar alguma coisa`
  })
  const barra = (nome, pr, dica) => item(nome, dica, () => {
    if (!r.main?.liberado) return 'só dá para saber com a main verde'
    return !r.prs[pr].liberado && r.prs[pr].motivo !== 'conflito'
  })
  await barra('o portão barra o PR mal formatado', 'pr/bia-certificado', 'o verificar deixou passar. Ele confere o formato ou conserta sozinho?')
  await barra('o portão barra o PR que usa um campo que não existe', 'pr/caio-contato', 'o verificar não confere tipos. O Node apaga os tipos e roda: quem reclama é outra ferramenta')
  await barra('o portão barra a busca que compara uma coisa com ela mesma', 'pr/teo-busca', 'formatado e com os tipos certos, e ainda assim errado. Falta uma das ferramentas no verificar')
  await barra('o portão barra o PR com teste quebrado', 'pr/ana-media', 'o verificar não roda os testes')
  await barra('o portão barra any em arquivo novo, e a planilha antiga não atrapalha', 'any num arquivo novo', 'a ferramenta acusa, mas só como aviso, ou a regra foi desligada para o projeto todo. Aviso não reprova')
  await item('a CI roda o mesmo comando, em pull request, e só confere', '', () => fluxoDaCi(projeto))

  await item('previsao.md tem a sua resposta para os cinco PRs', 'uma linha por PR, antes de rodar o portao.mjs', () => {
    const faltam = PRS.filter((pr) => !lerPrevisao(ctx.ler('previsao.md'))[pr])
    return faltam.length ? `falta a previsão de: ${faltam.join(', ')}` : true
  })

  await item('modelo/ tem as mesmas travas', 'leve os arquivos do projeto para o modelo', () => {
    if (!fs.existsSync(ctx.modelo)) return 'a pasta modelo/ ainda não existe: ela nasce na aula 1.1'
    const falta = ['package.json', 'package-lock.json', '.nvmrc', '.gitattributes', 'tsconfig.json'].filter((a) => !fs.existsSync(path.join(ctx.modelo, a)))
    if (falta.length) return `falta no modelo: ${falta.join(', ')}`
    for (const teste of [versoes, versaoDoNode, fluxoDaCi]) { const x = teste(ctx.modelo); if (x !== true) return `no modelo, ${x}` }
    return true
  })
  await item('um clone limpo do modelo passa, e um erro plantado nele não passa', 'o verificar do modelo não confere tudo', () => {
    if (!fs.existsSync(path.join(ctx.modelo, '.git'))) return 'o modelo/ ainda não é um repositório Git (aula 1.1)'
    const m = passarPeloPortao(ctx.modelo, { prs: [], extra: NO_MODELO })
    if (!m.instalou) return `npm ci falhou no clone do modelo: ${primeira(m.porque)}`
    if (!m.main.liberado) return `o verificar do modelo falha no clone (${m.main.motivo}). Está tudo commitado?`
    const passou = Object.entries(m.prs).filter(([, x]) => x.liberado).map(([n]) => n)
    return passou.length ? `o verificar do modelo deixou passar um erro de ${passou.join(' e um de ')}` : true
  })
  await item('guia/padroes.md diz o que a máquina cobra e o que fica com as pessoas', '', () => {
    const x = partesPreenchidas(ler(ctx.guia, 'padroes.md'), PARTES)
    return x === true ? true : `guia/padroes.md: ${x}. O molde está em molde-padroes.md`
  })
}
