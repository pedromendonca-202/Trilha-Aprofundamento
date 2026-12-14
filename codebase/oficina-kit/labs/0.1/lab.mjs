import fs from 'node:fs'
import path from 'node:path'
import { Parar, gitEm } from '../../kit.mjs'
import { preenchido } from '../1.1/texto.mjs'

export const titulo = 'A oficina pronta: Node, Git e as três pastas'
// Não há material: as pastas são do aluno, e quem cria é ele. Só existe a conferência.
export const semPasta = true
const GIT_MINIMO = [2, 28]

export function preparar(ctx) {
  fs.rmdirSync(ctx.destino)
  throw new Parar('a 0.1 não tem material para preparar: crie as pastas como a aula diz e rode conferir 0.1')
}

export async function conferir({ item, oficina }) {
  await item('Node 22.18 ou mais novo', '', () => {
    const [a, b] = process.versions.node.split('.').map(Number)
    return a > 22 || (a === 22 && b >= 18) || `aqui está o ${process.versions.node}; instale a versão LTS em https://nodejs.org/en/download`
  })
  const git = gitEm(process.cwd())
  await item(`Git ${GIT_MINIMO.join('.')} ou mais novo`, '', () => {
    let v
    try { v = git.tentar('--version').saida } catch { return 'o Git não respondeu: instale por https://git-scm.com/install e abra um terminal novo' }
    const [a, b] = (/(\d+)\.(\d+)/.exec(v) ?? []).slice(1).map(Number)
    return a > GIT_MINIMO[0] || (a === GIT_MINIMO[0] && b >= GIT_MINIMO[1]) || `aqui está "${v.trim()}"; instale uma versão atual por https://git-scm.com/install`
  })
  await item('o Git sabe quem você é', 'todo commit leva um nome e um email. Rode: git config --global user.name "Seu nome" e git config --global user.email "seu@email"', () => {
    const r = (chave) => { try { return git.tentar('config', chave).saida.trim() } catch { return '' } }
    return Boolean(r('user.name') && r('user.email'))
  })
  for (const [pasta, para] of [['modelo', 'o repositório-modelo'], ['guia', 'o guia de organização'], ['labs', 'um laboratório por pasta']]) {
    await item(`pasta ${pasta}/ (${para})`, `crie a pasta ${pasta} dentro de ${oficina}`, () => fs.existsSync(path.join(oficina, pasta)) && fs.statSync(path.join(oficina, pasta)).isDirectory())
  }
  await item('guia/README.md diz de que projeto é este guia', 'crie guia/README.md com uma linha: que projeto é, o que ele faz e para quem', () => {
    const arq = path.join(oficina, 'guia', 'README.md')
    return fs.existsSync(arq) && (preenchido(fs.readFileSync(arq, 'utf8').replace(/^#.*$/gm, ''), 5) || 'a linha está curta demais: diga que projeto é, o que ele faz e para quem (o título não conta)')
  })
}
