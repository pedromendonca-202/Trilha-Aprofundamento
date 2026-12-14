// Programas que as aulas usam, em versão fixada e com o hash conferido no download.
// ./oficina ferramentas <aula ou nome>...   Instala em ~/.local/share/oficina e põe um atalho em ~/.local/bin.
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { ALVOS, Aviso, KIT, clonarFixado, docker, exigirDocker, rodar, versoes } from './comum.mjs'

const gh = (repo, tag, arq) => `https://github.com/${repo}/releases/download/${tag}/${arq}`
const pd = (nome, v, amd64, arm64) => ({
  versao: v,
  amd64: [gh(`projectdiscovery/${nome}`, `v${v}`, `${nome}_${v}_linux_amd64.zip`), amd64],
  arm64: [gh(`projectdiscovery/${nome}`, `v${v}`, `${nome}_${v}_linux_arm64.zip`), arm64],
})

// [endereço, sha256] por arquitetura. "dentro" é o caminho do programa no pacote, quando não é o próprio nome.
export const BINARIOS = {
  nuclei: pd('nuclei', '3.11.1', 'ea63d4ae232808cd7c6bc00d0142428e231fab59dae01042246097d195835ab6', '8044e3d9768ba0a744b2872c1a87e813006f013da97ca9f50f7661a4203bec07'),
  katana: pd('katana', '1.9.0', '143281b738bfc745469447930529c085ac84122cf5c94ed25ed54542f1a8f59f', '363fcda8823f246bab8a3ede695dd4432c22dfd2a5a958ce653e28e32e2e13db'),
  httpx: pd('httpx', '1.13.1', '04c90929d8b20afec1ba859036beb86277cefa91e48adeff770137c9b37a9866', 'b31b6dab655705187cd739423125726f569286dbe11f320483e3352fa1a54e91'),
  subfinder: pd('subfinder', '2.17.0', 'a39c3e5c7a26ef3c430915c4d6cbf7716a00f26769a75e9405aba796142eba37', '24913d49dddc1d3a5e99a4a7580da5be980959b9415b96f52c4f7f4124392190'),
  ffuf: {
    versao: '2.3.0',
    amd64: [gh('ffuf/ffuf', 'v2.3.0', 'ffuf_2.3.0_linux_amd64.tar.gz'), 'b2a3c725fcb9da175159682f54d6e9149f2905b00d84d155e7efc5d599975ceb'],
    arm64: [gh('ffuf/ffuf', 'v2.3.0', 'ffuf_2.3.0_linux_arm64.tar.gz'), 'e2d712615d53da797ee929006e41f2df5a7960a5353133db9c150ddaa22ae4e8'],
  },
  gitleaks: {
    versao: '8.30.1',
    amd64: [gh('gitleaks/gitleaks', 'v8.30.1', 'gitleaks_8.30.1_linux_x64.tar.gz'), '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'],
    arm64: [gh('gitleaks/gitleaks', 'v8.30.1', 'gitleaks_8.30.1_linux_arm64.tar.gz'), 'e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080'],
  },
  trufflehog: {
    versao: '3.100.1',
    amd64: [gh('trufflesecurity/trufflehog', 'v3.100.1', 'trufflehog_3.100.1_linux_amd64.tar.gz'), 'b2460688116f29ce33f1afe16d14fef3fa3db928e74ba55a6c9fed392c60ad69'],
    arm64: [gh('trufflesecurity/trufflehog', 'v3.100.1', 'trufflehog_3.100.1_linux_arm64.tar.gz'), '017b4f2124199c164579caff85c07839be1c79f6e5908b0f1dd3bccc775c6452'],
  },
  'osv-scanner': {
    versao: '2.7.1',
    amd64: [gh('google/osv-scanner', 'v2.7.1', 'osv-scanner_linux_amd64'), 'fb7dab19a8bd9bbe5c3189f09d4b7ee1820c9553a23bac202648a56efd2f6ee8'],
    arm64: [gh('google/osv-scanner', 'v2.7.1', 'osv-scanner_linux_arm64'), '983d22fbad9724514e3fcc6acc83b5fa64c5ffa6b0d9f510028f22c1b223ff81'],
  },
  syft: {
    versao: '1.57.2',
    amd64: [gh('anchore/syft', 'v1.57.2', 'syft_1.57.2_linux_amd64.tar.gz'), 'ad92bd3ec1b94a3df01d4d0aec199afa9c42b72e86da436ff5f837914d32706b'],
    arm64: [gh('anchore/syft', 'v1.57.2', 'syft_1.57.2_linux_arm64.tar.gz'), '8efe605309c98798e1ee0cffdcf8c05ca26819b4cd44c0b03650f1e963e9bdb6'],
  },
  // Nunca 0.69.4, 0.69.5 nem 0.69.6: foram publicadas com código malicioso (GHSA-69fq-xp46-6x23).
  trivy: {
    versao: '0.77.0',
    amd64: [gh('aquasecurity/trivy', 'v0.77.0', 'trivy_0.77.0_Linux-64bit.tar.gz'), 'c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6'],
    arm64: [gh('aquasecurity/trivy', 'v0.77.0', 'trivy_0.77.0_Linux-ARM64.tar.gz'), 'fd74c0251b136a68532f1cdbe38c3a52c2da1b4f11b0b81f643babfbc36ca595'],
  },
  dive: {
    versao: '0.13.1',
    amd64: [gh('wagoodman/dive', 'v0.13.1', 'dive_0.13.1_linux_amd64.tar.gz'), '0970549eb4a306f8825a84145a2534153badb4d7dcf3febd1967c706367c3d0e'],
    arm64: [gh('wagoodman/dive', 'v0.13.1', 'dive_0.13.1_linux_arm64.tar.gz'), '2fcd2cf20f634ccdb41efac44048b204bfc867c115641f37a7420693ed480a18'],
  },
  hadolint: {
    versao: '2.15.1',
    amd64: [gh('hadolint/hadolint', 'v2.15.1', 'hadolint-linux-x86_64'), 'c7187db94eeeeca956519a6af171adc31453941a1e777961f6e680f697c8c507'],
    arm64: [gh('hadolint/hadolint', 'v2.15.1', 'hadolint-linux-arm64'), 'f6198ef8090f404dbb771abfee086eb8c48ac177f30da7fd3510aca35b344b5d'],
  },
  zizmor: {
    versao: '1.33.1',
    amd64: [gh('zizmorcore/zizmor', 'v1.33.1', 'zizmor-x86_64-unknown-linux-gnu.tar.gz'), '3e6a301c7a820a2501915f5a9de8c0486da82bdec7965f068477538a98743d43'],
    arm64: [gh('zizmorcore/zizmor', 'v1.33.1', 'zizmor-aarch64-unknown-linux-gnu.tar.gz'), 'aa487c792a7cbbe86e4f8dccd3b66de33b3b51813c090aaa0842d7ea08a3fc35'],
  },
  uv: {
    versao: '0.13.12',
    amd64: [gh('astral-sh/uv', '0.13.12', 'uv-x86_64-unknown-linux-gnu.tar.gz'), '0bc2e0afabc7791518b20545e54bc5dec8c401b4063ce4b5060133a73210f8ee'],
    arm64: [gh('astral-sh/uv', '0.13.12', 'uv-aarch64-unknown-linux-gnu.tar.gz'), '33566e9a9736a658745e843cae59e9d749c46b370ec1a96394a1bbae4cfc64bc'],
  },
}

// Os que rodam em contêiner, com um atalho que se usa como se fosse um programa comum.
const ENVOLTORIOS = { semgrep: 'IMAGEM_SEMGREP', 'zap-baseline.py': 'IMAGEM_ZAP' }

// Repositórios que são material de consulta ou lista, não programa.
const REPOS = {
  seclists: { pasta: join(ALVOS, 'SecLists'), url: 'https://github.com/danielmiessler/SecLists.git', commit: 'COMMIT_SECLISTS', so: ['Discovery/Web-Content'] },
  // O nuclei procura os modelos da comunidade em ~/nuclei-templates. Tag v10.5.3.
  'nuclei-templates': { pasta: join(homedir(), 'nuclei-templates'), url: 'https://github.com/projectdiscovery/nuclei-templates.git', commit: '06e2a782a9a17331248f1d5b970e155b825213df' },
  'lgpd-skills': { pasta: join(ALVOS, 'lgpd-skills'), url: 'https://github.com/goul4rt/lgpd-skills.git', commit: 'a6ba081a5d99e2dfb52ab6a25f199eb31846140b' },
}

// A cópia do aluno só oferece as ferramentas das aulas que já foram publicadas.
const publicada = (a) => existsSync(join(KIT, 'autoria')) || existsSync(join(KIT, 'conferir', `${a}.mjs`)) || existsSync(join(KIT, `lab-${a.replace('.', '-')}`))

export const POR_AULA = Object.fromEntries(Object.entries({
  '6.6': ['nuclei', 'zap-baseline.py'],
  '8.1': ['gitleaks', 'trufflehog'], '8.3': ['osv-scanner', 'syft'], '8.4': ['semgrep'], '8.6': ['zizmor'],
  '9.7': ['uv'],
  '11.3': ['dive', 'hadolint', 'trivy'],
  '12.1': ['katana', 'ffuf', 'httpx', 'nuclei', 'subfinder', 'seclists', 'nuclei-templates'], '12.2': ['zap-baseline.py'],
  '14.2': ['lgpd-skills'],
  '15.1': ['gitleaks', 'semgrep', 'osv-scanner', 'zizmor', 'trivy'],
}).filter(([a]) => publicada(a)))
const OFERECIDAS = new Set(Object.values(POR_AULA).flat())

const BIN = join(homedir(), '.local', 'bin')
const ESTANTE = join(homedir(), '.local', 'share', 'oficina')

function atalho(alvo, nome) {
  mkdirSync(BIN, { recursive: true })
  const a = join(BIN, nome)
  try { lstatSync(a); rmSync(a) } catch {}
  symlinkSync(alvo, a)
}

function baixarPrograma(nome) {
  const b = BINARIOS[nome]
  const pasta = join(ESTANTE, `${nome}-${b.versao}`)
  const prog = join(pasta, nome)
  if (!existsSync(prog)) {
    const [url, sha] = b[process.arch === 'arm64' ? 'arm64' : 'amd64']
    console.log(`Baixando ${nome} ${b.versao}...`)
    const tmp = mkdtempSync(join(tmpdir(), 'oficina-'))
    try {
      const arq = join(tmp, 'pacote')
      rodar('curl', ['-fsSL', '--retry', '4', '--retry-all-errors', '-o', arq, url])
      const real = createHash('sha256').update(readFileSync(arq)).digest('hex')
      if (real !== sha) throw new Aviso(`O ${nome} baixado não bate com o hash esperado. Nada foi instalado.\n  esperado ${sha}\n  veio     ${real}`)
      mkdirSync(ESTANTE, { recursive: true })
      const fora = join(tmp, 'fora'); mkdirSync(fora)
      if (url.endsWith('.zip')) rodar('unzip', ['-q', arq, '-d', fora])
      else if (url.endsWith('.tar.gz')) rodar('tar', ['-xzf', arq, '-C', fora])
      else renameSync(arq, join(fora, nome))
      const achado = rodar('find', [fora, '-type', 'f', '-name', nome], { capturar: true }).saida.split('\n')[0]
      if (!achado) throw new Aviso(`O pacote do ${nome} não trouxe o programa.`)
      chmodSync(achado, 0o755)
      mkdirSync(pasta, { recursive: true })
      rodar('mv', [achado, prog])
    } finally { rmSync(tmp, { recursive: true, force: true }) }
  }
  atalho(prog, nome)
  return prog
}

/** Garante as ferramentas e devolve o caminho da primeira. */
export function garantir(...nomes) {
  return nomes.map((n) => {
    if (!OFERECIDAS.has(n)) throw new Aviso(`Não conheço a ferramenta "${n}".\n\n${lista()}`, 2)
    if (BINARIOS[n]) return baixarPrograma(n)
    if (ENVOLTORIOS[n]) {
      const img = versoes()[ENVOLTORIOS[n]]
      if (docker(['image', 'inspect', img], { capturar: true, tolera: true }).codigo !== 0) { exigirDocker(); console.log(`Baixando a imagem do ${n}...`); docker(['pull', '-q', img]) }
      const sh = join(KIT, 'ferramentas', 'envoltorios', n)
      chmodSync(sh, 0o755); atalho(sh, n)
      return sh
    }
    const r = REPOS[n]
    if (r) { clonarFixado(r.pasta, r.url, r.commit, r.so); return r.pasta }
    throw new Aviso(`Não conheço a ferramenta "${n}".\n\n${lista()}`, 2)
  })[0]
}

const lista = () => `Ferramentas por aula (./oficina ferramentas <aula> instala todas as dela):
${Object.entries(POR_AULA).map(([a, f]) => `  ${a.padEnd(5)} ${f.join(', ')}`).join('\n')}`

export function ferramentas(pedidos) {
  if (!pedidos.length) { console.log(lista()); return }
  const nomes = [...new Set(pedidos.flatMap((p) => POR_AULA[p] ?? [p]))]
  garantir(...nomes)
  console.log(`\nProntas: ${nomes.map((n) => (BINARIOS[n] ? `${n} ${BINARIOS[n].versao}` : n)).join(', ')}.`)
  if (!process.env.PATH.split(':').includes(BIN)) console.log('Saia da caixa e entre de novo para o terminal achar os comandos.')
}
