import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { COMMITS, MECANICA, PARES, REPOS, emComum } from './historia.mjs'

export const titulo = 'Um repositório ou vários'

// Uma chave inventada, no formato da Farol. Não abre nada.
const CHAVE = `farol_sk_${'exemplo'.repeat(3)}`

export function preparar(ctx) {
  ctx.copiar('material')
  ctx.escrever('conteudo/.env.local', `FAROL_CHAVE=${CHAVE}\n`)

  const git = {}
  for (const r of REPOS) {
    ctx.escrever(`historico/${r}/.gitkeep`, '')
    fs.rmSync(path.join(ctx.destino, 'historico', r, '.gitkeep'))
    git[r] = ctx.git(`historico/${r}`)
    git[r].iniciar()
  }
  const commits = {}
  for (const c of COMMITS) {
    const [repo, dia, autor, mensagem, mudancas, verdade] = c
    for (const [arquivo, trecho, troca] of mudancas) {
      const rel = `historico/${repo}/${arquivo}`
      const antes = ctx.ler(rel) ?? ''
      if (trecho === null) fs.rmSync(path.join(ctx.destino, rel))
      else if (troca === undefined) ctx.escrever(rel, antes + trecho)
      else {
        if (!antes.includes(trecho)) throw new Error(`historia.mjs: "${trecho}" não existe em ${rel}`)
        ctx.escrever(rel, antes.replaceAll(trecho, troca))
      }
    }
    const hash = git[repo].commitar(mensagem, { autor, quando: `${dia}T10:00:00-03:00` })
    if (verdade) commits[`${repo} ${hash.slice(0, 7)}`] = ''
  }
  ctx.escrever('leitura.json', `${JSON.stringify({ commits, nao_conta: [] }, null, 2)}\n`)
}

// ---------------------------------------------------------------- documentos

const semInstrucao = (t) => t.replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => !l.trim().startsWith('>')).join('\n').replace(/_{2,}/g, '')
const palavras = (t) => (semInstrucao(t).match(/[\p{L}\p{N}]{2,}/gu) ?? []).length

function secoes(texto) {
  const partes = {}
  for (const bloco of `\n${texto.replace(/\r\n/g, '\n')}`.split(/\n## +/).slice(1)) {
    const fim = bloco.indexOf('\n')
    partes[(fim < 0 ? bloco : bloco.slice(0, fim)).trim().toLowerCase()] = fim < 0 ? '' : bloco.slice(fim)
  }
  return partes
}

// A tabela não conta como texto escrito: cada uma tem a conferência dela.
const semTabela = (t) => t.split('\n').filter((l) => !l.trim().startsWith('|')).join('\n')
function vazias(texto, nomes) {
  const s = secoes(texto)
  return nomes.filter((n) => palavras(semTabela(s[n.toLowerCase()] ?? '')) < 5)
}

const linhasDaTabela = (texto) => texto.split('\n').filter((l) => l.trim().startsWith('|')).slice(2)
  .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))

// ---------------------------------------------------------------- exportação

const listar = (pasta) => (fs.existsSync(pasta)
  ? fs.readdirSync(pasta, { recursive: true }).filter((a) => fs.statSync(path.join(pasta, a)).isFile()).map((a) => a.split(path.sep).join('/')).sort()
  : [])

// Exporta uma cópia do conteúdo dele, com uma alteração feita aqui, e devolve o que saiu.
function exportar(ctx, alterar = () => {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-2-3-'))
  try {
    const origem = path.join(pasta, 'origem')
    const destino = path.join(pasta, 'publico')
    fs.cpSync(path.join(ctx.destino, 'conteudo'), origem, { recursive: true })
    alterar(origem)
    const r = ctx.node(['exportar.mjs', origem, destino], { limite: 30_000 })
    const saiu = listar(destino)
    return { codigo: r.codigo, mensagem: r.saida + r.erro, saiu, textos: saiu.map((a) => fs.readFileSync(path.join(destino, a), 'utf8')) }
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 3 })
  }
}

const AULAS = ['aulas/01-medir/aula.md', 'aulas/02-media/aula.md', 'aulas/03-grafico/aula.md']

// ---------------------------------------------------------------- conferência

export async function conferir(ctx) {
  const { item } = ctx
  const leitura = () => JSON.parse(ctx.ler('leitura.json') ?? '{}')

  await item('os commits sem tarefa foram lidos e ligados à mudança certa', 'veja o diff de cada um: git -C historico/painel show <hash>', () => {
    const respostas = leitura().commits ?? {}
    const faltam = []
    const trocados = []
    for (const c of COMMITS.filter((x) => x[5])) {
      const hash = ctx.git(`historico/${c[0]}`).ok('log', '--format=%h', '--abbrev=7', '--fixed-strings', `--grep=${c[3]}`)
      const id = `${c[0]} ${hash}`
      const dita = String(respostas[id] ?? '').trim()
      if (!dita) faltam.push(id)
      else if (dita.toLowerCase() !== c[5].toLowerCase()) trocados.push(id)
    }
    if (faltam.length) return `ainda sem resposta em leitura.json: ${faltam.join(', ')}`
    return trocados.length ? `releia o diff de: ${trocados.join(', ')}. A data e a mensagem enganam; o que ele muda no código, não` : true
  })

  await item('a troca mecânica ficou de fora da conta', 'há uma tarefa que tocou todos os repositórios no mesmo dia, sem que um dependa do outro: ponha o número dela em nao_conta', () => {
    const fora = (leitura().nao_conta ?? []).map((t) => String(t).trim().toUpperCase())
    if (!fora.includes(MECANICA)) return false
    return fora.length === 1 || `em nao_conta também está ${fora.filter((t) => t !== MECANICA).join(', ')}: isso é mudança de verdade`
  })

  await item('medicao.md tem a previsão, os números e o motivo do engano', 'preencha as partes com as suas palavras', () => {
    const texto = ctx.ler('medicao.md') ?? ''
    const faltam = vazias(texto, ['Previsão', 'O que a conta por dia disse', 'Por que ela enganou', 'O que o número não diz'])
    if (faltam.length) return `falta escrever: ${faltam.join(', ')}`
    const linhas = linhasDaTabela(texto)
    for (const [a, b] of PARES) {
      const linha = linhas.find(([par]) => par?.includes(a) && par.includes(b))
      if (!/^\d+$/.test(linha?.[1] ?? '')) return `falta o número do par ${a} + ${b}`
      if (Number(linha[1]) !== emComum(a, b)) return `o número do par ${a} + ${b} não bate com o histórico: rode node medir.mjs tarefa depois de completar leitura.json`
    }
    return true
  })

  await item('a exportação leva as três aulas e mais nada que não esteja na lista', 'a lista diz o que PODE sair; arquivo novo nasce de fora', () => {
    const r = exportar(ctx, (origem) => {
      fs.writeFileSync(path.join(origem, 'aulas', '02-media', 'notas-da-bia.md'), 'Trocar o exemplo.\n')
      fs.mkdirSync(path.join(origem, 'aulas', '04-nova'))
      fs.writeFileSync(path.join(origem, 'aulas', '04-nova', 'rascunho.md'), 'Ideias soltas.\n')
      fs.writeFileSync(path.join(origem, 'turmas.csv'), 'turma;aluno\n')
    })
    if (r.codigo !== 0) return `a exportação parou: ${r.mensagem.trim().split('\n')[0]}`
    const novos = r.saiu.filter((a) => /notas-da-bia|rascunho|turmas\.csv/.test(a))
    if (novos.length) return `criei um arquivo que ninguém liberou, e ele saiu: ${novos[0]}`
    const ruins = r.saiu.filter((a) => !AULAS.includes(a) && a !== 'LEIA-ME.md')
    if (ruins.length) return `saiu ${ruins[0]}, que não é material aberto`
    const faltam = AULAS.filter((a) => !r.saiu.includes(a))
    return faltam.length ? `não saiu ${faltam[0]}, que é material aberto` : true
  })

  await item('gabarito ou chave dentro de um arquivo liberado faz a exportação parar', 'confira o texto de todos os arquivos antes de copiar o primeiro, e termine com erro', () => {
    const limpo = exportar(ctx)
    if (limpo.codigo === 0 && limpo.textos.some((t) => /^\s*(#+\s*)?gabarito\b/im.test(t))) return 'a aula 2 saiu com o gabarito no meio do texto'
    const casos = [
      ['uma linha que começa com "Gabarito:"', 'aulas/03-grafico/aula.md', '\nGabarito: muda tudo.\n'],
      ['um título "## Gabarito"', 'aulas/01-medir/aula.md', '\n## Gabarito\n\nAceite qualquer número.\n'],
      ['uma chave farol_sk_', 'aulas/03-grafico/aula.md', `\nRode com ${CHAVE}.\n`],
    ]
    for (const [nome, arquivo, texto] of casos) {
      const r = exportar(ctx, (origem) => fs.appendFileSync(path.join(origem, arquivo), texto))
      if (r.codigo === 0) return `pus ${nome} em ${arquivo}, e a exportação terminou como se estivesse tudo certo`
      if (r.saiu.length) return `pus ${nome} em ${arquivo}: ela acusou, mas já tinha copiado ${r.saiu.length} arquivo(s)`
      if (!r.mensagem.includes(path.basename(path.dirname(arquivo)))) return 'a exportação parou sem dizer em qual arquivo está o problema'
    }
    return limpo.codigo === 0 || `a exportação ainda não termina com o conteúdo de hoje: ${limpo.mensagem.trim().split('\n')[0]}`
  })

  await item('a decisão 0002 está no modelo, com a opção recusada defendida', 'preencha todas as partes', () => {
    const pasta = path.join(ctx.modelo, 'docs', 'decisoes')
    if (!fs.existsSync(ctx.modelo)) return 'falta a pasta modelo/, que nasce na aula 1.1: crie-a e siga'
    const nome = fs.existsSync(pasta) && fs.readdirSync(pasta).find((a) => /^0002-.+\.md$/.test(a))
    if (!nome) return 'falta modelo/docs/decisoes/0002-quantos-repositorios.md: o molde está em molde-0002.md'
    const texto = fs.readFileSync(path.join(pasta, nome), 'utf8')
    const faltam = vazias(texto, ['Contexto', 'O que isto não resolve', 'Opção recusada', 'Quando rever'])
    if (faltam.length) return `falta escrever: ${faltam.join(', ')}`
    const linhas = linhasDaTabela(texto)
    if (linhas.length < 2) return 'a tabela da decisão precisa de uma linha por sistema'
    const ruim = linhas.find((l) => l.length < 4 || l.some((c) => !/\p{L}{2,}/u.test(c)))
    return ruim ? `na tabela da decisão, há uma coluna vazia na linha "${ruim[0]}"` : true
  })

  await item('guia/repositorios.md está escrito', 'uma página curta, com as partes pedidas no LEIA.md', () => {
    let texto = ''
    try { texto = fs.readFileSync(path.join(ctx.guia, 'repositorios.md'), 'utf8') } catch { return 'falta guia/repositorios.md' }
    const faltam = vazias(texto, ['Quando juntar', 'Quando separar', 'Como medir', 'O que é público'])
    return faltam.length ? `falta escrever no guia: ${faltam.join(', ')}` : true
  })
}
