// Aula 8.4: a regra do aluno contra os cinco arquivos de teste. Uso: ./oficina conferir 8.4 <regra.yml>
import { randomBytes } from 'node:crypto'
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Aviso, KIT, OFICINA, Relatorio, docker, versoes } from '../ferramentas/comum.mjs'
import { garantir } from '../ferramentas/binarios.mjs'

export const ESPERADO = {
  'cliente-prefixo.tsx': [true, 'cliente com NEXT_PUBLIC_..._SECRET_KEY'],
  'cliente-literal.tsx': [true, 'cliente com o valor sb_secret_ escrito'],
  'cliente-legado.tsx': [true, 'cliente com SERVICE_ROLE no nome'],
  'servidor.ts': [false, 'servidor lendo a chave secreta: é o lugar dela'],
  'cliente-publicavel.tsx': [false, 'cliente com a chave publicável: é pública por desenho'],
}
export function analisar(r, arquivos) {
  for (const [arq, [devia, nome]] of Object.entries(ESPERADO)) {
    const disparou = arquivos.has(arq)
    r.item(disparou === devia, `${arq}: ${disparou ? 'disparou' : 'não disparou'} (${nome})`,
      devia ? 'a regra precisa pegar este' : arq === 'servidor.ts' ? 'falta limitar a arquivo com "use client" (pattern-inside)' : 'a expressão está larga demais: pega a chave publicável')
  }
}

/** Copia os arquivos de teste para ~/oficina/testes-8-4 e põe neles uma chave falsa com o tamanho de uma real, sorteada agora. */
function prepararTestes() {
  const pasta = join(OFICINA, 'testes-8-4'), literal = join(pasta, 'cliente-literal.tsx')
  rmSync(pasta, { recursive: true, force: true })
  cpSync(join(KIT, 'lab-8-4', 'testes'), pasta, { recursive: true })
  writeFileSync(literal, readFileSync(literal, 'utf8').replace('EXEMPLO_FALSO', randomBytes(16).toString('hex').slice(0, 31)))
  return pasta
}

export async function conferir([regra]) {
  const arq = resolve(regra ?? '')
  if (!regra || !existsSync(arq)) throw new Aviso('Diga o arquivo da regra: lab-8-4/conferir-regra.sh regra.yml', 2)
  garantir('semgrep')
  const r = new Relatorio('8.4', `Conferência da 8.4: ${arq}`)
  const res = docker(['run', '--rm', '--network', 'none', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', '-e', 'HOME=/tmp', '-e', 'SEMGREP_ENABLE_VERSION_CHECK=0',
    '-v', `${prepararTestes()}:/src:ro`, '-v', `${arq}:/regra.yml:ro`, '-w', '/src', versoes().IMAGEM_SEMGREP,
    'semgrep', 'scan', '--metrics=off', '--no-git-ignore', '--config', '/regra.yml', '--json', '.'], { capturar: true, tolera: true })
  let j
  try { j = JSON.parse(res.saida) } catch {}
  const erros = (j?.errors ?? []).filter((e) => e.level === 'error')
  if (!r.item(j && !erros.length && res.codigo === 0, 'o Semgrep leu a regra sem erro', (erros[0]?.long_msg ?? erros[0]?.message ?? res.erro).slice(0, 600))) return r.fechar()
  analisar(r, new Set(j.results.map((x) => x.path.split('/').pop())))
  console.log('\nCom o tutor: a tabela dos 20 pacotes e a classificação dos cinco achados do Semgrep, cada um com o motivo.')
  return r.fechar()
}
