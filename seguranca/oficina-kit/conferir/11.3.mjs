// Aula 11.3: a imagem loja:depois, por dentro (camadas, usuário, falhas) e rodando com pouco.
import { mkdtempSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { OFICINA, Relatorio, docker, exigirDocker, rodar } from '../ferramentas/comum.mjs'
import { garantir } from '../ferramentas/binarios.mjs'

/** Valores do .env e do token: é o que não pode aparecer em lugar nenhum da imagem. */
export const segredosDe = (env, token) => [...env.split('\n').filter((l) => /^\w+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1).trim()]), ['o token do build', token.trim()]].filter(([, v]) => v.length >= 6)

/** Procura cada segredo nos blobs (camadas abertas com tar e, na configuração, o texto). */
function ondeEstao(pasta, segredos) {
  const achados = []
  const dir = join(pasta, 'blobs', 'sha256')
  for (const b of readdirSync(dir)) {
    const arq = join(dir, b)
    const lista = rodar('tar', ['-tf', arq], { capturar: true, tolera: true })
    const camada = lista.codigo === 0 && lista.saida
    if (!camada && statSync(arq).size > 5e6) continue
    for (const [nome, valor] of segredos) {
      const r = camada
        ? rodar('sh', ['-c', 'tar -xOf "$1" 2>/dev/null | grep -aqF -- "$2"', 'sh', arq, valor], { capturar: true, tolera: true }).codigo === 0
        : readFileSync(arq).includes(valor)
      if (r) achados.push(`${nome} ${camada ? `na camada ${b.slice(0, 12)}` : 'na configuração da imagem (docker history mostra)'}`)
    }
    if (camada) for (const f of lista.saida.split('\n')) if (/(^|\/)\.env[^/]*$/.test(f)) achados.push(`o arquivo ${f} na camada ${b.slice(0, 12)}`)
  }
  return achados
}

export async function conferir([imagem = 'loja:depois']) {
  exigirDocker()
  const r = new Relatorio('11.3', `Conferência da 11.3: a imagem ${imagem}`)
  const loja = join(OFICINA, 'loja-11-3'), arqToken = join(OFICINA, 'token-11-3.txt')
  const insp = docker(['image', 'inspect', imagem], { capturar: true, tolera: true })
  if (!r.item(insp.codigo === 0, `a imagem ${imagem} existe`, 'construa com: lab-11-3/loja.sh depois')) return r.fechar()
  if (!r.item(existsSync(join(loja, '.env')) && existsSync(arqToken), 'os segredos falsos do laboratório estão no lugar', 'eles são criados por lab-11-3/loja.sh preparar; para recomeçar, apague ~/oficina/loja-11-3 e prepare de novo')) return r.fechar()
  const segredos = segredosDe(readFileSync(join(loja, '.env'), 'utf8'), readFileSync(arqToken, 'utf8'))

  const tmp = mkdtempSync(join(tmpdir(), 'lab-11-3-'))
  try {
    rodar('sh', ['-c', 'docker save "$1" | tar -xf - -C "$2"', 'sh', imagem, tmp])
    const achados = ondeEstao(tmp, segredos)
    r.item(!achados.length, 'nenhum segredo em camada nenhuma, nem no histórico', achados.join('; '))
  } finally { rmSync(tmp, { recursive: true, force: true }) }

  const uid = docker(['run', '--rm', '--network', 'none', '--entrypoint', 'node', imagem, '-p', 'process.getuid()'], { capturar: true, tolera: true }).saida
  r.item(/^\d+$/.test(uid) && uid !== '0', `o processo não roda como root (uid ${uid || '?'})`, 'falta o USER node no último estágio')
  const tam = (i) => Number(docker(['image', 'inspect', '-f', '{{.Size}}', i], { capturar: true, tolera: true }).saida) / 1e6
  const antes = tam('loja:antes'), depois = tam(imagem)
  if (antes) r.item(depois < antes, `a imagem encolheu (${Math.round(antes)} MB para ${Math.round(depois)} MB)`, 'o que é só do build fica no primeiro estágio')
  else r.aviso('não achei loja:antes para comparar o tamanho')

  const tar = join(tmpdir(), `lab-11-3-${process.pid}.tar`)
  try {
    docker(['save', imagem, '-o', tar])
    const t = rodar(garantir('trivy'), ['image', '--input', tar, '--scanners', 'vuln', '--severity', 'CRITICAL', '--ignore-unfixed', '--format', 'json', '--quiet', '--disable-telemetry', '--skip-version-check'], { capturar: true, tolera: true })
    let j; try { j = JSON.parse(t.saida) } catch {}
    const criticas = (j?.Results ?? []).flatMap((x) => x.Vulnerabilities ?? []).map((v) => `${v.VulnerabilityID} em ${v.PkgName}`)
    r.item(j && !criticas.length, 'Trivy: nenhuma falha crítica com correção disponível', j ? criticas.slice(0, 5).join(', ') : `o Trivy não rodou: ${t.erro.split('\n').pop()}`)
  } finally { rmSync(tar, { force: true }) }

  const nome = `conferir-11-3-${process.pid}`
  try {
    const sobe = docker(['run', '-d', '--name', nome, '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', '--read-only', '--tmpfs', '/tmp', '--memory', '128m', '-p', '127.0.0.1::8080', imagem], { capturar: true, tolera: true })
    const porta = docker(['port', nome, '8080'], { capturar: true, tolera: true }).saida.match(/:(\d+)$/m)?.[1]
    let ok = false
    for (let i = 0; porta && i < 20 && !ok; i++) {
      ok = await fetch(`http://127.0.0.1:${porta}/`).then((x) => x.ok, () => false)
      if (!ok) await new Promise((f) => setTimeout(f, 500))
    }
    r.item(ok, 'a loja responde com --read-only, --cap-drop ALL e no-new-privileges', sobe.codigo ? sobe.erro.slice(0, 300) : docker(['logs', '--tail', '5', nome], { capturar: true, tolera: true }).erro.slice(0, 300))
  } finally { docker(['rm', '-f', nome], { capturar: true, tolera: true }) }
  console.log('\nCom o tutor: o que você achou e a ferramenta não, e uma linha do Dockerfile novo, à escolha dele.')
  return r.fechar()
}
