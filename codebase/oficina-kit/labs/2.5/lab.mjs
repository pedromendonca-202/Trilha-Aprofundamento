import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { gitEm } from '../../kit.mjs'

export const titulo = 'Várias pessoas mexendo na mesma coisa'

const ATOR = path.join(import.meta.dirname, 'ator.mjs')
const PASSOS = ['expandir', 'migrar', 'contrair']

export function preparar(ctx) {
  ctx.copiar('LEIA.md', 'LEIA.md')
  ctx.copiar('farol', 'farol')
  const git = ctx.git('farol')
  git.iniciar()
  git.commitar('Alunos, matrículas e notas', { autor: 'caio', quando: '2026-03-02T10:00:00-03:00' })
  git.ok('tag', 'inicio')
  git.ok('worktree', 'add', '-q', '-b', 'ana-conclusao', path.join('..', 'ana'))
  git.ok('worktree', 'add', '-q', '-b', 'bia-peso', path.join('..', 'bia'))
  ctx.copiar(path.join('ramos', 'ana'), 'ana')
  ctx.copiar(path.join('ramos', 'bia'), 'bia')
  ctx.git('ana').commitar('Certificado só para matrícula concluída', { autor: 'ana', quando: '2026-03-03T11:00:00-03:00' })
  ctx.git('bia').commitar('Nota com peso', { autor: 'bia', quando: '2026-03-03T12:00:00-03:00' })
  git.ok('worktree', 'add', '-q', '--detach', path.join('..', 'no-ar'), 'inicio')
  const r = ctx.node(['--no-warnings', ATOR, 'semear', path.join(ctx.destino, 'producao.db'), path.join(ctx.origem, 'farol', 'migrations')])
  if (r.codigo) throw new Error(r.erro)
}

// ---------------------------------------------------------------- documentos que o aluno escreve

// Devolve o que falta num documento: seção ausente, vazia, com o texto do esqueleto, ou todas iguais.
function oQueFalta(arquivo, secoes) {
  let texto
  try { texto = fs.readFileSync(arquivo, 'utf8') } catch { return `não achei ${arquivo}` }
  const partes = {}
  let atual = null
  for (const linha of texto.split(/\r?\n/)) {
    const titulo = /^#{2,}\s+(.+?)\s*$/.exec(linha)
    if (titulo) partes[atual = titulo[1].toLowerCase()] = ''
    else if (atual) partes[atual] += linha + '\n'
  }
  const vistos = new Set()
  for (const secao of secoes) {
    const corpo = partes[secao.toLowerCase()]
    if (corpo === undefined) return `${path.basename(arquivo)}: falta a seção "## ${secao}"`
    const limpo = corpo.replace(/<[^>]*>/g, ' ').replace(/[\s\-*|#.`:]+/g, ' ').trim()
    if (limpo.split(' ').length < 5) return `${path.basename(arquivo)}: a seção "${secao}" está vazia ou ainda com o texto do esqueleto`
    if (vistos.has(limpo)) return `${path.basename(arquivo)}: a seção "${secao}" repete o texto de outra`
    vistos.add(limpo)
  }
  return null
}

function pastasDeMigrations(raiz, fundo = 4) {
  if (!fundo || !fs.existsSync(raiz)) return []
  return fs.readdirSync(raiz, { withFileTypes: true }).flatMap((d) => {
    if (!d.isDirectory() || d.name === 'node_modules' || d.name === '.git') return []
    const p = path.join(raiz, d.name)
    return d.name === 'migrations' ? [p] : pastasDeMigrations(p, fundo - 1)
  })
}

// ---------------------------------------------------------------- conferência

export async function conferir(ctx) {
  const { item } = ctx
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-2-5-'))
  const repo = path.join(ctx.destino, 'farol')
  const git = gitEm(repo)
  const limpo = { NODE_TEST_CONTEXT: undefined }
  const ator = (...args) => ctx.node(['--no-warnings', ATOR, ...args])
  const json = (r) => { if (r.codigo) throw new Error(r.erro.trim()); return JSON.parse(r.saida) }
  const migrarCom = (pasta, banco) => ctx.node(['--no-warnings', path.join('ferramentas', 'migrar.mjs'), banco], { cwd: pasta })
  const faltamColunas = (banco) => {
    const c = json(ator('colunas', banco))
    return [!c.matriculas?.includes('concluida_em') && 'matriculas.concluida_em (da Ana)', !c.notas?.includes('peso') && 'notas.peso (da Bia)'].filter(Boolean)
  }
  const copiaDe = (ref) => {
    const destino = path.join(tmp, ref)
    if (!fs.existsSync(destino)) {
      const r = git.tentar('clone', '-q', '--no-checkout', repo, destino)
      if (r.codigo) throw new Error(r.erro.trim())
      const c = gitEm(destino).tentar('checkout', '-q', '--detach', ref === 'main' ? 'origin/main' : ref)
      if (c.codigo) throw new Error(c.erro.trim())
    }
    return destino
  }
  // A produção como ficou depois que a mudança da Bia foi publicada: a versão 0003 de lá é a dela.
  const producao = (nome) => {
    const banco = path.join(tmp, `${nome}.db`)
    const pasta = path.join(tmp, 'migrations-com-a-da-bia')
    fs.cpSync(path.join(ctx.origem, 'farol', 'migrations'), pasta, { recursive: true })
    fs.cpSync(path.join(ctx.origem, 'ramos', 'bia', 'migrations'), pasta, { recursive: true })
    const r = ator('semear', banco, pasta)
    if (r.codigo) throw new Error(r.erro)
    return banco
  }

  try {
    await item('As mudanças da Ana e da Bia estão juntas na main', 'na pasta farol, junte os dois ramos na main: ana-conclusao e bia-peso', () => {
      const main = copiaDe('main')
      const faltam = ['src/certificado.ts', 'src/notas.ts'].filter((a) => !fs.existsSync(path.join(main, a)))
      return faltam.length ? `na main ainda não existe ${faltam.join(' nem ')}` : true
    })

    await item('Um banco novo recebe as duas mudanças', 'aplique a main num banco vazio e compare as colunas com os arquivos da pasta migrations', () => {
      const banco = path.join(tmp, 'novo.db')
      const r = migrarCom(copiaDe('main'), banco)
      if (r.codigo) return r.erro.trim()
      const faltam = faltamColunas(banco)
      return faltam.length ? `o migrador disse que o banco está em dia, e falta ${faltam.join(' e ')}` : true
    })

    await item('O banco que já tinha a migration da Bia recebe a da Ana', 'pense no que a produção já registrou e em qual das duas migrations ainda pode mudar de nome', () => {
      const banco = producao('com-bia')
      const r = migrarCom(copiaDe('main'), banco)
      if (r.codigo) return `na produção a versão 0003 já é a da Bia, e a main parou: ${r.erro.trim()}`
      const faltam = faltamColunas(banco)
      return faltam.length ? `na produção a versão 0003 já é a da Bia, e depois da main continua faltando ${faltam.join(' e ')}` : true
    })

    await item('npm run verificar passa na main', 'rode npm run verificar na pasta farol e leia o teste vermelho; só conta o que está em commit', () => {
      const r = ctx.npm(['run', 'verificar'], { cwd: copiaDe('main'), env: limpo })
      return r.codigo === 0
    })

    await item('Uma versão repetida não passa mais calada', 'duas migrations com a mesma versão precisam deixar npm run verificar vermelho antes de chegar a qualquer banco', () => {
      const pasta = path.join(tmp, 'repetida')
      fs.cpSync(copiaDe('main'), pasta, { recursive: true })
      const migrations = path.join(pasta, 'migrations')
      const ultima = fs.readdirSync(migrations).filter((a) => a.endsWith('.sql')).sort().at(-1)
      const banco = producao('repetida')
      migrarCom(pasta, banco)
      const versao = ultima.split('_')[0]
      const plantada = `${versao}_zz_outra_pessoa.sql`
      fs.writeFileSync(path.join(migrations, plantada), 'CREATE TABLE outra_pessoa (id INTEGER);\n')
      const r = ctx.npm(['run', 'verificar'], { cwd: pasta, env: limpo })
      if (r.codigo !== 0) {
        return (r.saida + r.erro).includes(versao) ? true : 'npm run verificar ficou vermelho, mas a mensagem não diz qual versão se repetiu; quem ler isso com pressa precisa saber o que fazer'
      }
      // Outra saída honesta: a identidade da migration deixa de ser só o número, e as duas são aplicadas.
      if (migrarCom(pasta, banco).codigo === 0 && json(ator('colunas', banco)).outra_pessoa) return true
      return `pus na pasta uma segunda migration com a versão ${versao}: npm run verificar passou, e ela nunca chegou ao banco`
    })

    // A linha do tempo das três publicações. Em cada uma o banco muda primeiro, e o código que já estava no ar ainda atende.
    const banco = path.join(tmp, 'tempo.db')
    const nomes = ['Dora Lima', 'Igor Pires', 'Lia Nunes', 'Rui Prado']
    const antigo = path.join(ctx.origem, 'farol')
    let vivo = true
    const passo = async (tag, anterior, nome, dica, depois) => item(nome, dica, () => {
      if (git.tentar('rev-parse', '-q', '--verify', `refs/tags/${tag}`).codigo) { vivo = false; return `falta a tag ${tag}: crie no commit que você publicou (git tag ${tag})` }
      if (!vivo) return 'depende do passo anterior, que ainda não passou'
      vivo = false
      if (tag === 'expandir') producao('tempo')
      const r = migrarCom(copiaDe(tag), banco)
      if (r.codigo) return `a migration do passo ${tag} parou: ${r.erro.trim()}`
      const codigoVelho = anterior ? copiaDe(anterior) : antigo
      const quem = anterior ? `o código do passo ${anterior}` : 'o código que já estava no ar'
      const cadastra = (pasta, pessoa, deQuem) => {
        const c = ator('cadastrar', pasta, banco, pessoa)
        if (c.codigo) return `o banco mudou e ${deQuem} não consegue mais cadastrar: ${c.erro.trim()}`
        nomes.push(pessoa)
        return null
      }
      const enxerga = (pasta, deQuem) => {
        const l = ator('listar', pasta, banco)
        if (l.codigo) return `o banco mudou e ${deQuem} não consegue mais listar: ${l.erro.trim()}`
        const vistos = JSON.parse(l.saida)
        const sumidos = nomes.filter((n) => !vistos.includes(n))
        return sumidos.length ? `${deQuem} lista ${sumidos.join(' e ')} sem nome (${vistos.length} linhas, ${vistos.filter(Boolean).length} com nome)` : null
      }
      const falha = depois({ cadastra, enxerga, codigoVelho, codigoNovo: copiaDe(tag), quem, colunas: () => json(ator('colunas', banco)).alunos })
      if (falha) return falha
      vivo = true
      return true
    })

    await passo('expandir', null, 'expandir: o código antigo e o novo funcionam no mesmo banco', 'some a coluna nova sem tirar a velha, e pense em quem grava em qual enquanto os dois estão no ar',
      ({ cadastra, enxerga, codigoVelho, codigoNovo, quem, colunas }) => cadastra(codigoVelho, 'Nina Teles', quem)
        ?? enxerga(codigoVelho, quem)
        ?? (colunas().includes('nome_completo') ? null : 'a coluna alunos.nome_completo ainda não existe')
        ?? enxerga(codigoNovo, 'o código novo')
        ?? cadastra(codigoNovo, 'Oto Reis', 'o código novo')
        ?? enxerga(codigoVelho, `depois de voltar, ${quem}`))

    await passo('migrar', 'expandir', 'migrar: todo nome está na coluna nova, e dá para voltar o código um passo', 'quem se cadastrou pelo código antigo, depois da primeira cópia, também precisa estar na coluna nova',
      ({ cadastra, enxerga, codigoVelho, codigoNovo, quem }) => cadastra(codigoVelho, 'Pia Luz', quem)
        ?? enxerga(codigoVelho, quem)
        ?? enxerga(codigoNovo, 'o código novo')
        ?? cadastra(codigoNovo, 'Raul Dias', 'o código novo')
        ?? enxerga(codigoVelho, `depois de voltar, ${quem}`))

    await passo('contrair', 'migrar', 'contrair: a coluna velha saiu e ninguém que estava no ar sentiu', 'a coluna só pode sair depois que nenhum código no ar lê ou grava nela',
      ({ cadastra, enxerga, codigoVelho, codigoNovo, quem, colunas }) => (colunas().includes('nome') ? 'a coluna alunos.nome ainda existe' : null)
        ?? cadastra(codigoVelho, 'Sara Melo', quem)
        ?? enxerga(codigoVelho, quem)
        ?? enxerga(codigoNovo, 'o código novo')
        ?? cadastra(codigoNovo, 'Tito Vaz', 'o código novo')
        ?? enxerga(codigoNovo, 'o código novo'))

    await item('producao.db recebeu tudo, e o código em no-ar lista todo mundo', 'aplique a main em ../producao.db e ponha no-ar na main', () => {
      const real = path.join(ctx.destino, 'producao.db')
      if (!fs.existsSync(real)) return 'producao.db sumiu; se você fez a cópia antes de mexer, é hora dela'
      const colunas = json(ator('colunas', real))
      const faltam = faltamColunas(real)
      if (faltam.length) return `em producao.db falta ${faltam.join(' e ')}`
      if (colunas.alunos.includes('nome') || !colunas.alunos.includes('nome_completo')) return `em producao.db a tabela alunos ainda está com ${colunas.alunos.join(', ')}`
      const lista = json(ator('listar', path.join(ctx.destino, 'no-ar'), real))
      if (lista.includes(null)) return 'há aluno sem nome em producao.db: o que não foi copiado antes de contrair não volta com o código'
      return ['Dora Lima', 'Igor Pires', 'Lia Nunes', 'Rui Prado'].every((n) => lista.includes(n))
    })

    await item('guia/trabalho-em-time.md com o acordo do time', 'o esqueleto está no LEIA.md', () =>
      oQueFalta(path.join(ctx.guia, 'trabalho-em-time.md'), ['Quem faz o quê', 'Branch e merge', 'Migrations', 'Revisão', 'O que recusamos', 'O que faria mudar']) ?? true)

    await item('modelo: a pasta de migrations com a regra de versão', 'crie migrations/README.md no modelo (ou supabase/migrations/README.md) com a regra em poucas linhas', () => {
      const pastas = pastasDeMigrations(ctx.modelo)
      return pastas.some((p) => { try { return fs.readFileSync(path.join(p, 'README.md'), 'utf8').replace(/^#.*$/gm, '').trim().split(/\s+/).length >= 5 } catch { return false } })
    })

    await item('modelo: docs/operacao.md diz como publicar e voltar', 'acrescente a seção "## Como publicar e voltar"', () =>
      oQueFalta(path.join(ctx.modelo, 'docs', 'operacao.md'), ['Como publicar e voltar']) ?? true)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}
