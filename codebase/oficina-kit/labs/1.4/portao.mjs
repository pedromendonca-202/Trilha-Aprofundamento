// O portão: faz nesta máquina o que a CI faz no GitHub. Para cada PR, num clone limpo do projeto, junta o ramo na main
// e roda `npm run verificar`. Passou, o merge está liberado; não passou, está bloqueado.
//
//   node portao.mjs
//
// Antes de rodar, preencha previsao.md.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const PRS = ['pr/bia-certificado', 'pr/caio-contato', 'pr/teo-busca', 'pr/ana-media', 'pr/bia-bonus']

// Sem NODE_TEST_CONTEXT: um node --test dentro de outro herda essa variável e termina em sucesso mesmo com teste quebrado.
const { NODE_TEST_CONTEXT: _, ...AMBIENTE } = process.env

function rodar(programa, args, cwd) {
  const r = spawnSync(programa, args, { cwd, env: AMBIENTE, encoding: 'utf8', windowsHide: true, timeout: 300_000, maxBuffer: 32 * 1024 * 1024 })
  return { codigo: r.status ?? 1, saida: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}` }
}

export const npm = (args, cwd) =>
  process.platform === 'win32' ? rodar(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm', ...args], cwd) : rodar('npm', args, cwd)

// core.autocrlf=true é o padrão do instalador do Git no Windows: o clone é o do colega, não o da sua máquina.
export const git = (args, cwd) =>
  rodar('git', ['-c', 'user.name=Portão', '-c', 'user.email=portao@farol.test', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=', ...args], cwd)

export function clonar(projeto) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'portao-'))
  const clone = path.join(pasta, 'clone')
  const r = git(['clone', '-q', '-c', 'core.autocrlf=true', projeto, clone], pasta)
  return { clone, erro: r.codigo ? r.saida : '', apagar: () => fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) }
}

// A primeira ferramenta que reclamou, pela cara da mensagem dela.
export function motivo(saida) {
  if (/Missing script/i.test(saida)) return 'falta o script'
  const formato = /would have printed|differs from formatting output|Code style issues/.test(saida)
  // Só a dica que reprova (× ou !). O Biome mostra também sugestões, marcadas com i, que não reprovam nada.
  if (/\blint\/\w+\/.*\s+[×!]|✖ \d+ problems?/.test(saida)) return 'lint'
  if (formato || /assist\/source/.test(saida)) return 'formato'
  if (/error TS\d+/.test(saida)) return 'tipos'
  if (/failing tests|^not ok|ℹ fail [1-9]/m.test(saida)) return 'teste'
  return 'outro'
}

const verificar = (pasta) => {
  const r = npm(['run', 'verificar'], pasta)
  return { liberado: r.codigo === 0, motivo: r.codigo === 0 ? '' : motivo(r.saida), saida: r.saida }
}

// Passa cada ramo pelo portão. `extra` acrescenta arquivos a um clone da main, como um PR que ainda não existe; os que
// estão em `cru` entram sem passar pelo formatador do projeto.
export function passarPeloPortao(projeto, { prs = PRS, extra = {}, cru = [] } = {}) {
  const { clone, erro, apagar } = clonar(projeto)
  try {
    if (erro) return { instalou: false, porque: erro, main: null, prs: {} }
    const ci = npm(['ci', '--no-audit', '--no-fund', '--prefer-offline'], clone)
    if (ci.codigo) return { instalou: false, porque: ci.saida, main: null, prs: {} }
    const main = verificar(clone)
    const resultado = {}
    const limpar = () => { git(['merge', '--abort'], clone); git(['reset', '-q', '--hard'], clone); git(['clean', '-fdq'], clone) }
    for (const pr of prs) {
      const m = git(['merge', '-q', '--no-commit', '--no-ff', `origin/${pr}`], clone)
      if (m.codigo) resultado[pr] = { liberado: false, motivo: 'conflito', saida: m.saida }
      else {
        // Só a Bia, no PR do certificado, esqueceu de rodar o formatador do projeto antes de abrir.
        if (pr !== 'pr/bia-certificado') npm(['run', 'arrumar'], clone)
        resultado[pr] = verificar(clone)
      }
      limpar()
    }
    for (const [nome, arquivos] of Object.entries(extra)) {
      for (const [arq, texto] of Object.entries(arquivos)) {
        fs.mkdirSync(path.dirname(path.join(clone, arq)), { recursive: true })
        fs.writeFileSync(path.join(clone, arq), texto)
      }
      if (!cru.includes(nome)) npm(['run', 'arrumar'], clone)
      resultado[nome] = verificar(clone)
      limpar()
    }
    return { instalou: true, main, prs: resultado }
  } finally { apagar() }
}

export function lerPrevisao(texto) {
  const previsto = {}
  for (const pr of PRS) {
    const linha = (texto ?? '').split(/\r?\n/).find((l) => l.startsWith('|') && l.includes(pr))
    const resposta = linha?.split('|')[2]?.trim()
    if (resposta && /[a-zà-ú]{3}/i.test(resposta)) previsto[pr] = resposta
  }
  return previsto
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const aqui = path.dirname(fileURLToPath(import.meta.url))
  const arquivo = path.join(aqui, 'previsao.md')
  const previsto = lerPrevisao(fs.existsSync(arquivo) ? fs.readFileSync(arquivo, 'utf8') : '')
  const faltam = PRS.filter((pr) => !previsto[pr])
  if (faltam.length) {
    console.error(`Preveja antes de rodar. Em previsao.md falta a sua resposta para: ${faltam.join(', ')}`)
    process.exit(2)
  }
  console.log('Clonando o projeto e instalando com npm ci (só o que está no commit entra)...\n')
  const r = passarPeloPortao(path.join(aqui, 'projeto'))
  if (!r.instalou) {
    console.error(`O npm ci falhou no clone limpo, então nenhum PR chega a ser conferido:\n\n${r.porque.trim().split('\n').slice(0, 12).join('\n')}`)
    process.exit(1)
  }
  if (!r.main.liberado) {
    console.error(`A main já está vermelha (${r.main.motivo}). Com ela assim, todo PR fica vermelho sem ter culpa. Final da saída:\n\n${r.main.saida.trim().split('\n').slice(-15).join('\n')}`)
    process.exit(1)
  }
  console.log(`${'PR'.padEnd(20)} ${'resultado'.padEnd(22)} sua previsão`)
  for (const pr of PRS) {
    const x = r.prs[pr]
    console.log(`${pr.padEnd(20)} ${(x.liberado ? 'liberado' : `bloqueado: ${x.motivo}`).padEnd(22)} ${previsto[pr]}`)
  }
}
