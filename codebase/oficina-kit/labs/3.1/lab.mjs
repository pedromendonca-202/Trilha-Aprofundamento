import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { gitEm } from '../../kit.mjs'

export const titulo = 'Arrumar um sistema bagunçado sem quebrar'

const COMPARAR = path.join(import.meta.dirname, 'comparar.mjs')
const BOLETIM = 'src/boletim.ts'
const QUANTAS = '3000'

// ---------------------------------------------------------------- o histórico do sistema legado

const SEM_RECUPERACAO = '(a.recuperacao === null || a.recuperacao === undefined || a.recuperacao === \'\')'
const entre = (texto, inicio, fim) => texto.slice(texto.indexOf(inicio), texto.indexOf(fim, texto.indexOf(inicio)) + fim.length)

// Do mais novo para o mais velho: cada commit diz como o arquivo era antes dele. [novo, antigo]
const COMMITS = [
  ['teo', '2026-11-30', 'Espaço sobrando no nome', () => [['a.nome.trim()', 'a.nome']]],
  ['caio', '2026-11-23', 'Quantos aprovados na linha da turma', (t) => [['  let ap = 0\n', ''], [entre(t, '    if (n > 0 && m > 6.9', 'ap++\n'), ''], ["';' + ap + ' aprovados;;;\\n'", "';;;;\\n'"]]],
  ['ana', '2026-11-09', 'Opção para mostrar as matrículas canceladas', (t) => [[entre(t, '      if (!o.comCanceladas)', '        continue\n      }\n    }\n'), '      continue\n    }\n'], ['o: any = {}', '_: any = {}']]],
  ['bia', '2026-10-26', 'Matrícula cancelada não entra no boletim', () => [["    if (a.status == 'cancelada') {\n      continue\n    }\n", '']]],
  ['teo', '2026-10-19', 'Certificado não sai com pendência', () => [["          if (!a.pendencia) {\n            cert = 'sim'\n          }\n", "          cert = 'sim'\n"]]],
  ['ana', '2026-09-28', 'Nota de recuperação entra na média', (t) => [[entre(t, '      if (m >= 5 && m < 7) {', '\n      }\n'), ''], [`if (m >= 5 && ${SEM_RECUPERACAO})`, 'if (m >= 5)']]],
  ['caio', '2026-09-14', 'Média sem arredondar para cima\n\nA secretaria confere com a planilha dela, que corta a segunda casa.\nArredondando, 6,95 virava 7,0 e o aluno passava sem ter passado.', () => [['Math.floor', 'Math.round']]],
  ['ana', '2026-08-31', 'Ponto e vírgula no fim da linha\n\nO importador da secretaria conta seis campos. Sem o último, recusa o arquivo inteiro.', () => [["certificado;\\n'", "certificado\\n'"], ["cert + ';\\n'", "cert + '\\n'"], ["';;;;\\n'", "';;;\\n'"]]],
  ['bia', '2026-08-24', 'F quer dizer que faltou na prova e vale zero', () => [['        if (isNaN(v)) v = 0 // F = faltou na prova\n', '']]],
  ['teo', '2026-08-17', 'Nota com vírgula, do jeito que o professor digita', (t) => [[entre(t, "      if (typeof v == 'string')", '\n      }\n'), '']]],
]

function historico(atual) {
  const versoes = []
  let texto = atual
  for (const [autor, dia, mensagem, trocas] of COMMITS) {
    versoes.unshift({ autor, dia, mensagem, texto })
    for (const [novo, antigo] of trocas(texto)) {
      if (!novo || !texto.includes(novo)) throw new Error(`histórico do 3.1: não achei o trecho de "${mensagem.split('\n')[0]}"`)
      texto = texto.replaceAll(novo, antigo)
    }
  }
  return { primeira: texto, versoes }
}

export function preparar(ctx) {
  ctx.copiar('LEIA.md', 'LEIA.md')
  const git = { ...ctxGit(ctx) }
  const { primeira, versoes } = historico(fs.readFileSync(path.join(ctx.origem, 'legado', BOLETIM), 'utf8').replaceAll('\r\n', '\n'))
  ctx.copiar('legado/src/feriados.ts', 'legado/src/feriados.ts')
  ctx.copiar('legado/package.json', 'legado/package.json')
  git.commitar('Feriados nacionais', { autor: 'caio', quando: '2024-02-05T10:00:00-03:00' })
  ctx.copiar('legado/src/secretaria.ts', 'legado/src/secretaria.ts')
  ctx.copiar('legado/src/exemplo.ts', 'legado/src/exemplo.ts')
  ctx.escrever(`legado/${BOLETIM}`, primeira)
  git.commitar('Boletim da turma em CSV', { autor: 'caio', quando: '2026-08-10T10:00:00-03:00' })
  for (const v of versoes) {
    ctx.escrever(`legado/${BOLETIM}`, v.texto)
    git.commitar(v.mensagem, { autor: v.autor, quando: `${v.dia}T10:00:00-03:00` })
  }
  ctx.copiar('legado/README.md', 'legado/README.md')
  ctx.copiar('legado/ferramentas', 'legado/ferramentas')
  git.commitar('README e ferramenta de medir mudanças', { autor: 'bia', quando: '2026-12-01T10:00:00-03:00' })
  git.ok('tag', 'inicio')
}

function ctxGit(ctx) {
  fs.mkdirSync(path.join(ctx.destino, 'legado'), { recursive: true })
  const git = ctx.git('legado')
  git.iniciar()
  return git
}

// ---------------------------------------------------------------- conferência

// Defeitos que uma arrumação apressada costuma trazer. A foto do aluno tem de ficar vermelha com cada um.
const DEFEITOS = [
  ['a média exatamente 7', [['if (m >= 7) {', 'if (m > 7) {']]],
  ['a segunda casa da média', [['      m = m / n\n      m = Math.floor(m * 10) / 10', '      m = m / n\n      m = Math.round(m * 10) / 10']]],
  ['o fim de cada linha, que o importador da secretaria conta', [["cert + ';\\n'", "cert + '\\n'"]]],
  ['a prova que o aluno perdeu (F)', [['if (isNaN(v)) v = 0', 'if (isNaN(v)) continue']]],
  ['a nota que ainda está em branco', [["if (v === null || v === undefined || v === '') continue", "if (v === null || v === undefined || v === '') v = 0"]]],
  ['o limite exato de faltas', [['t.aulas > 0.25', 't.aulas >= 0.25']]],
  ['a conta da recuperação', [['m = (m + r) / 2', 'm = Math.max(m, r)']]],
  ['a ordem dos alunos quando há nome com acento', [["l.sort((a: any, b: any) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0))", "l.sort((a: any, b: any) => a.nome.localeCompare(b.nome, 'pt'))"]]],
  ['o certificado de quem tem pendência', [['if (!a.pendencia)', 'if (true)']]],
  ['a opção de mostrar as canceladas', [["';;Cancelada;;nao;\\n'", "';;;;nao;\\n'"]]],
  ['a contagem de aprovados da turma', [['m > 6.9', 'm > 7']]],
]

const PEDIDO = [['m >= 5 && m < 7', 'm >= 5 && m < (o.mediaMinima ?? 7)'], ['if (m >= 7) {', 'if (m >= (o.mediaMinima ?? 7)) {'], ['m > 6.9', 'm >= (o.mediaMinima ?? 7)']]

function trocar(texto, trocas) {
  for (const [de, para] of trocas) {
    if (!texto.includes(de)) throw new Error(`3.1: não achei "${de}" no original`)
    texto = texto.replaceAll(de, para)
  }
  return texto
}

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

export async function conferir(ctx) {
  const { item } = ctx
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-3-1-'))
  const repo = path.join(ctx.destino, 'legado')
  const git = gitEm(repo)
  const original = path.join(ctx.origem, 'legado')
  const textoOriginal = fs.readFileSync(path.join(original, BOLETIM), 'utf8').replaceAll('\r\n', '\n')
  const blob = (commit) => git.tentar('rev-parse', '-q', '--verify', `${commit}:${BOLETIM}`).saida.trim()
  const curto = (commit) => commit.slice(0, 7)

  const codigoEm = (commit) => {
    const destino = path.join(tmp, commit)
    if (!fs.existsSync(destino)) {
      const r = git.tentar('clone', '-q', '--no-checkout', repo, destino)
      if (r.codigo) throw new Error(r.erro.trim())
      gitEm(destino).ok('checkout', '-q', '--detach', commit)
    }
    return destino
  }
  const comparar = (a, b, opcoesA, opcoesB, quantas = QUANTAS) => {
    const r = ctx.node(['--no-warnings', COMPARAR, a, b, JSON.stringify(opcoesA), JSON.stringify(opcoesB), quantas])
    if (r.codigo) throw new Error(r.erro.trim().split('\n').find((l) => /Error/.test(l)) ?? 'o código não carregou')
    return JSON.parse(r.saida)
  }
  const diferenca = (d) => (d.entrada ? 'o código mudou a turma que recebeu, e o original não mexia nela' : `a linha que saía "${d.era}" agora sai "${d.virou}"`)
  // Quantos testes rodaram e se todos passaram.
  const testar = (pasta) => {
    const r = ctx.node(['--test', '--test-reporter=tap'], { cwd: pasta, env: { NODE_TEST_CONTEXT: undefined } })
    return { verde: r.codigo === 0, quantos: Number(/^# tests (\d+)/m.exec(r.saida)?.[1] ?? 0), falhou: /^\s*not ok \d+ - (.*)$/m.exec(r.saida)?.[1] }
  }

  try {
    const commits = git.ok('rev-list', '--reverse', '--topo-order', 'inicio..HEAD').split('\n').filter(Boolean)
    const arquivosDe = (c) => git.ok('diff', '--name-only', 'inicio', c).split('\n').filter((a) => a && a !== BOLETIM)
    const temTeste = (c) => arquivosDe(c).some((a) => /\.test\.[cm]?[jt]s$/.test(a))
    const foto = commits.filter((c) => blob(c) === blob('inicio') && temTeste(c)).at(-1)
    const semFoto = 'depende da foto em um commit próprio'

    await item('A foto do comportamento veio antes de mexer no código', 'faça um commit só com os testes, com src/boletim.ts ainda igual ao que você recebeu', () => {
      if (!foto) return commits.some(temTeste) ? 'os testes só aparecem depois que src/boletim.ts já tinha mudado: eles descrevem o código novo, não o antigo. Volte ao início com git switch -c de-novo inicio e fotografe primeiro' : undefined
      const t = testar(codigoEm(foto))
      if (!t.quantos) return `no commit ${curto(foto)} nenhum teste rodou`
      return t.verde ? true : `no commit ${curto(foto)} os testes falham no código original: ${t.falhou}`
    })

    await item('A foto fica vermelha quando o comportamento muda', 'estrague o código de propósito e veja se algum teste percebe', () => {
      if (!foto) return semFoto
      const pasta = path.join(tmp, 'defeitos')
      fs.cpSync(codigoEm(foto), pasta, { recursive: true })
      const passaram = DEFEITOS.filter(([, trocas]) => {
        fs.writeFileSync(path.join(pasta, BOLETIM), trocar(textoOriginal, trocas))
        return testar(pasta).verde
      })
      return passaram.length ? `plantei ${DEFEITOS.length} defeitos no código original, um por vez, e ${passaram.length === 1 ? 'um passou' : `${passaram.length} passaram`} sem ninguém ver. Mexiam em: ${passaram.map(([nome]) => nome).join('; ')}. Acrescente um caso para cada um, no commit da foto ou em outro antes da arrumação` : true
    })

    await item(`O código de hoje responde igual ao original em ${QUANTAS} turmas`, 'compare a saída dos dois com a mesma turma', () => {
      if (blob('HEAD') === blob('inicio')) return 'src/boletim.ts ainda é o que você recebeu; só conta o que está em commit'
      const d = comparar(original, codigoEm('HEAD'), {}, {})
      return d.iguais ? true : diferenca(d)
    })

    await item('A foto original continua verde no código de hoje', 'a foto não se refaz durante a arrumação: se ela ficou vermelha, quem mudou foi o código', () => {
      if (!foto) return semFoto
      if (blob('HEAD') === blob('inicio')) return 'src/boletim.ts ainda é o que você recebeu'
      const hoje = testar(codigoEm('HEAD'))
      if (!hoje.verde) return `npm test está vermelho no último commit: ${hoje.falhou}`
      const pasta = path.join(tmp, 'foto-no-codigo-de-hoje')
      fs.cpSync(codigoEm('HEAD'), pasta, { recursive: true })
      for (const a of arquivosDe(foto)) {
        const de = path.join(codigoEm(foto), a)
        if (fs.existsSync(de)) { fs.mkdirSync(path.dirname(path.join(pasta, a)), { recursive: true }); fs.copyFileSync(de, path.join(pasta, a)) }
      }
      const t = testar(pasta)
      return t.verde && t.quantos > 0 ? true : `com os testes do commit ${curto(foto)}, o código de hoje falha em: ${t.falhou}`
    })

    await item('O pedido da turma de férias funciona em todos os lugares', 'emitirBoletim(turma, { mediaMinima: 6 }) vale para a situação, o certificado, a recuperação e a contagem de aprovados', () => {
      const pasta = path.join(tmp, 'pedido')
      fs.mkdirSync(path.join(pasta, 'src'), { recursive: true })
      fs.writeFileSync(path.join(pasta, BOLETIM), trocar(textoOriginal, PEDIDO))
      for (const mediaMinima of [6, 6.5, 8]) {
        const d = comparar(pasta, codigoEm('HEAD'), { mediaMinima }, { mediaMinima })
        if (!d.iguais) return d.entrada ? diferenca(d) : `com mediaMinima ${String(mediaMinima).replace('.', ',')}, esperava a linha "${d.era}" e saiu "${d.virou}"`
      }
      return true
    })

    await item('A arrumação e o pedido estão em commits separados', 'arrume primeiro, com a foto verde; o pedido entra depois, em um commit só dele', () => {
      const atende = (c) => blob(c) && blob(c) !== blob('inicio') && !comparar(codigoEm(c), codigoEm(c), {}, { mediaMinima: 6 }, '200').iguais
      const onde = commits.findIndex(atende)
      if (onde < 0) return 'nenhum commit atende ao pedido ainda'
      const antes = onde ? commits[onde - 1] : 'inicio'
      return blob(antes) === blob('inicio') ? `o commit ${curto(commits[onde])} é o primeiro que mexe em src/boletim.ts e já traz o pedido: quem for revisar não sabe o que mudou de lugar e o que mudou de resultado. Refaça a partir da foto: git switch -c de-novo ${foto ? curto(foto) : 'inicio'}` : true
    })

    await item('guia/arrumar.md preenchido', 'o esqueleto está no LEIA.md', () =>
      oQueFalta(path.join(ctx.guia, 'arrumar.md'), ['Por onde começamos', 'A foto', 'O que mantivemos e por quê', 'O que fica como está', 'Com o time trabalhando', 'Quando reescrever']) ?? true)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}
