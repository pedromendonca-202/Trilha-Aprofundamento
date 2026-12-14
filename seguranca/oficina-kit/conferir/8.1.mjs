// Aula 8.1: o repositório de treino (achados, decisões, correção) e o site sem a chave no navegador.
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { OFICINA, Relatorio, rodar } from '../ferramentas/comum.mjs'
import { garantir } from '../ferramentas/binarios.mjs'

const SITE = 'http://127.0.0.1:3002'
const FORMATO = /sb_secret_[A-Za-z0-9_-]{20,}/

/** Linhas da tabela: { arquivo: { decisao, motivo } } */
export function lerDecisoes(md) {
  const d = {}
  for (const l of md.replace(/\r/g, '').split('\n')) {
    const c = l.split('|').map((x) => x.trim().replace(/^`|`$/g, ''))
    if (c.length < 5 || /^:?-+:?$/.test(c[1]) || /^arquivo$/i.test(c[1]) || !c[1]) continue
    d[c[1].replace(/^\.\//, '')] = { decisao: c[2].toLowerCase(), motivo: c.slice(3, -1).join(' ').trim() }
  }
  return d
}

export function analisarDecisoes(r, achados, decisoes) {
  for (const arq of achados) {
    const d = decisoes[arq]
    if (!r.item(d, `${arq}: tem uma linha na tabela`, `acrescente: | ${arq} | decisão | motivo |`)) continue
    const teste = arq.startsWith('testes/')
    r.item(teste ? /falso/.test(d.decisao) : /rotacion/.test(d.decisao), `${arq}: decisão "${d.decisao}"`,
      teste ? 'abra o arquivo e leia o comentário: alguém consegue usar esse valor?' : 'o valor já está no histórico, e remover não o desfaz: só a troca da chave resolve')
    r.item(d.motivo.length >= 15, `${arq}: o motivo está escrito`, 'uma frase basta: o que é e por que essa decisão')
  }
}

function treino(r) {
  const repo = join(OFICINA, 'loja-treino'), tabela = join(OFICINA, 'decisoes-8-1.md')
  if (!r.item(existsSync(join(repo, '.git')), 'o repositório de treino existe', 'crie com: lab-8-1/preparar.sh')) return
  const tmp = mkdtempSync(join(tmpdir(), 'lab-8-1-'))
  try {
    const rel = join(tmp, 'r.json')
    const g = rodar(garantir('gitleaks'), ['git', '--no-banner', '--redact', '--log-opts=--all', '--report-path', rel, '.'], { cwd: repo, capturar: true, tolera: true })
    if (!r.item([0, 1].includes(g.codigo) && existsSync(rel), 'o gitleaks leu o histórico', `${g.erro.split('\n').slice(-3).join(' ')} (confira o .gitleaks.toml)`)) return
    const achados = [...new Set(JSON.parse(readFileSync(rel, 'utf8')).map((a) => a.File))].filter((a) => a !== '.gitleaks.toml').sort()
    r.item(achados.includes('.env'), 'controle: o gitleaks continua achando o .env apagado', 'as regras que já vinham sumiram? Falta o [extend] com useDefault = true')
    r.item(achados.includes('exportar.js'), 'a sua regra acha a chave escrita em exportar.js', 'crie o .gitleaks.toml na raiz de ~/oficina/loja-treino')
    if (r.item(existsSync(tabela), 'a tabela de decisões existe', `ela fica em ${tabela}`)) {
      const texto = readFileSync(tabela, 'utf8')
      r.item(!FORMATO.test(texto) && !/sk-ant-api/.test(texto), 'nenhum valor de chave na tabela', 'anote arquivo e linha, nunca o valor')
      analisarDecisoes(r, achados, lerDecisoes(texto))
    }
  } finally { rmSync(tmp, { recursive: true, force: true }) }
  const hoje = rodar('git', ['grep', '-nE', 'sb_secret_[A-Za-z0-9_-]{20,}', 'HEAD', '--', ':!.gitleaks.toml'], { cwd: repo, capturar: true, tolera: true })
  r.item(hoje.codigo === 1, 'o último commit não tem mais a chave no código', 'em exportar.js, leia process.env.SUPABASE_SECRET_KEY e faça o commit')
}

async function site(r) {
  const pedir = (c, cookie) => fetch(SITE + c, { headers: cookie ? { cookie } : {} }).catch(() => null)
  const html = await pedir('/').then((x) => x?.text())
  if (!r.item(html, 'o site está de pé', 'suba com: lab-8-1/site.sh subir')) return
  const chunks = [...html.matchAll(/src="(\/_next\/[^"]+)"/g)].map((m) => m[1])
  const js = (await Promise.all(chunks.map((c) => pedir(c).then((x) => x.text())))).join('\n')
  r.item(!FORMATO.test(js), 'nenhuma chave secreta no JavaScript do site', 'o arquivo que você editou é o de cliente/? Depois de editar: lab-8-1/site.sh refazer')
  r.item(/sb_publishable_/.test(js), 'controle: a chave publicável continua lá, e pode')
  const sem = await pedir('/api/exportar'), com = await pedir('/api/exportar', 'sessao=ana')
  r.item(com?.status === 200 && (await com.text()).includes('Bruno'), `a exportação funciona para quem entrou (${com?.status})`, 'crie a rota /api/exportar em servidor/rotas.mjs, com a chave vinda de process.env.SUPABASE_SECRET_KEY')
  r.item([401, 403].includes(sem?.status), `sem sessão, /api/exportar recusa (${sem?.status})`, 'copie da rota /api/hoje a checagem da sessão: sem ela, a chave saiu do navegador e os dados continuam abertos')
}

export async function conferir() {
  const r = new Relatorio('8.1', 'Conferência da 8.1: segredos no histórico e no navegador')
  r.escrever('-- repositório de treino'); treino(r)
  r.escrever('-- site'); await site(r)
  console.log('\nCom o tutor: a busca nos seus repositórios e no seu app publicado, com a decisão de cada achado.')
  return r.fechar()
}
