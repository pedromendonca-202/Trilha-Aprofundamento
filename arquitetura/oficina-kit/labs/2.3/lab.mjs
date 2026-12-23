import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const titulo = 'Fronteiras que uma ferramenta confere'

export function preparar(ctx) {
  ctx.copiar('material')
  const git = ctx.git()
  git.iniciar()
  git.commitar('Agendê: agenda, cobrança, IA e atendimento', { autor: 'rafa' })
}

const SEM_AVISO = { env: { NODE_NO_WARNINGS: '1' }, limite: 60_000 }
const primeiroErro = (r) => (r.erro.split('\n').find((l) => /Error/.test(l)) ?? r.erro.split('\n')[0] ?? '').trim()

// Tudo o que planta defeito roda numa cópia: a pasta do aluno nunca muda.
function emCopia(origem, arquivos, fazer) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'agende-2-3-'))
  try {
    for (const p of ['src', 'package.json', 'regras.cjs']) if (fs.existsSync(path.join(origem, p))) fs.cpSync(path.join(origem, p), path.join(pasta, p), { recursive: true })
    for (const [arq, texto] of Object.entries(arquivos)) {
      fs.mkdirSync(path.dirname(path.join(pasta, arq)), { recursive: true })
      fs.writeFileSync(path.join(pasta, arq), texto)
    }
    return fazer(pasta)
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 3 })
  }
}

// As violações que o dependency-cruiser acha com as regras do aluno. Só contam as de gravidade `error`: as outras não param a CI.
function violacoes(ctx, arquivos = {}) {
  const programa = path.join(ctx.oficina, 'node_modules', 'dependency-cruiser', 'bin', 'dependency-cruiser.mjs')
  return emCopia(ctx.destino, arquivos, (pasta) => {
    const r = ctx.node([programa, 'src', '--config', 'regras.cjs', '--output-type', 'json'], { cwd: pasta, ...SEM_AVISO })
    let resumo
    try { resumo = JSON.parse(r.saida).summary } catch { throw new Error(`regras.cjs não rodou: ${primeiroErro(r)}`) }
    return resumo.violations.filter((v) => v.rule.severity === 'error').map((v) => ({ regra: v.rule.name, de: v.from, para: v.to }))
  })
}

// Usa o sistema pelas rotas, com dados que o aluno não viu.
const USO = `
import { GET as resumo } from './src/rotas/resumo.ts'
import { GET as fatura } from './src/rotas/fatura.ts'
import { POST as whatsapp } from './src/rotas/whatsapp.ts'
const antes = [fatura('aurora'), fatura('praca')]
const textos = [resumo('aurora', 'c2'), resumo('aurora', 'nao-existe'), whatsapp('praca', 'Tem vaga para luzes na sexta?'), whatsapp('praca', 'que horário abre?')]
for (let i = 0; i < 900; i++) resumo('aurora', 'c1')
for (let i = 0; i < 700; i++) whatsapp('praca', 'Quanto custa a escova?')
console.log('@@' + JSON.stringify({ antes, textos, aurora: fatura('aurora'), praca: fatura('praca') }))
`
function usar(ctx, origem, arquivos = {}) {
  return emCopia(origem, { ...arquivos, 'uso-do-kit.mjs': USO }, (pasta) => {
    const r = ctx.node(['uso-do-kit.mjs'], { cwd: pasta, ...SEM_AVISO })
    const linha = r.saida.split('\n').find((l) => l.startsWith('@@'))
    if (!linha) throw new Error(`o Agendê não rodou: ${primeiroErro(r) || 'sem mensagem'}`)
    return JSON.parse(linha.slice(2))
  })
}

const palavrasDe = (texto, secao) => {
  const corpo = `\n${texto.replace(/\r\n/g, '\n')}`.split(/\n## +/).find((b) => b.startsWith(secao)) ?? ''
  return (corpo.split('\n').slice(1).filter((l) => !l.trim().startsWith('>')).join(' ').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length
}

export async function conferir(ctx) {
  const { item } = ctx
  const material = path.join(ctx.origem, 'material')

  await item('A previsão e o motivo estão em fronteiras.md', 'duas ou três frases em cada parte, com as suas palavras', () => {
    const texto = ctx.ler('fronteiras.md') ?? ''
    for (const secao of ['Previsão', 'Por que a seta']) if (palavrasDe(texto, secao) < 8) return `falta escrever em fronteiras.md a parte "${secao}..."`
    return true
  })

  await item('O código de agora passa nas regras, e npm run arch confirma', 'rode npm run arch e leia a primeira violação: ela diz quem importou quem', () => {
    const v = violacoes(ctx)
    if (v.length) return `ainda há ${v.length === 1 ? 'uma violação' : `${v.length} violações`}: ${v[0].de} importa ${v[0].para} (regra ${v[0].regra})`
    const r = ctx.npm(['run', '--silent', 'arch'], SEM_AVISO)
    return r.codigo === 0 || `npm run arch saiu com erro: ${(r.saida + r.erro).trim().split('\n')[0]}`
  })

  // Cada arquivo plantado quebra uma regra só, e o que não quebra nenhuma tem de continuar passando.
  let plantadas = null
  const planta = () => (plantadas ??= violacoes(ctx, {
    'src/modulos/agenda/interno/kit-a.ts': "import { b } from './kit-b.ts'\nexport const a = () => b\n",
    'src/modulos/agenda/interno/kit-b.ts': "import { a } from './kit-a.ts'\nexport const b = () => a\n",
    'src/modulos/ia/index.ts': 'export const resumirConsulta = () => null\nexport const responderMensagem = () => null\n',
    'src/modulos/cobranca/interno/kit-ia.ts': "import { resumirConsulta } from '../../ia/index.ts'\nexport const x = resumirConsulta\n",
    'src/modulos/agenda/interno/kit-vizinho.ts': "import { planoDe } from '../../cobranca/interno/planos.ts'\nexport const x = planoDe\n",
    'src/rotas/kit-rota.ts': "import type { Consulta } from '../modulos/agenda/interno/consultas.ts'\nexport type X = Consulta\n",
    'src/modulos/prontuario/index.ts': "export { ficha } from './interno/ficha.ts'\n",
    'src/modulos/prontuario/interno/ficha.ts': "import { buscarConsulta } from '../../agenda/index.ts'\nexport const ficha = buscarConsulta\n",
    'src/modulos/atendimento/interno/kit-novo.ts': "import { ficha } from '../../prontuario/interno/ficha.ts'\nexport const x = ficha\n",
    'src/rotas/kit-boa.ts': "import { ficha } from '../modulos/prontuario/index.ts'\nexport const GET = ficha\n",
  }))
  const pegou = (trecho) => planta().some((v) => v.de.includes(trecho))

  await item('A regra 1 pega uma volta', 'falta a regra com circular: true, com severity error', () => pegou('agenda/interno/kit-a') || pegou('agenda/interno/kit-b'))
  await item('A regra 2 pega a cobrança importando a IA, mesmo pela porta', 'a regra é sobre o módulo ia inteiro, e não só sobre a pasta interno dele', () => pegou('kit-ia.ts'))
  await item('A regra 3 vale para módulos, rotas e tipos, e para um módulo que ainda não existe', 'olhe o LEIA.md, passo 3', () => {
    if (!pegou('kit-vizinho.ts')) return 'plantei a agenda importando cobranca/interno, e nada foi acusado'
    if (!pegou('kit-rota.ts')) return 'plantei uma rota importando um tipo de agenda/interno, e nada foi acusado: quem está em src/rotas também tem de respeitar a porta, e a opção tsPreCompilationDeps precisa continuar ligada'
    if (!pegou('kit-novo.ts')) return 'criei um módulo novo, prontuario, e deixei outro importar o interno dele: nada foi acusado. A regra listou os módulos de hoje? Capture o nome com ( ) e use $1'
    return true
  })
  await item('As regras não barram o que é permitido', 'importar pela porta (index.ts), ou o interno do próprio módulo, é permitido', () => {
    const v = planta().find((x) => x.de.includes('kit-boa.ts') || x.de.includes('modulos/prontuario/'))
    return v ? `a regra ${v.regra} barrou ${v.de} importando ${v.para}, que é permitido` : true
  })

  await item('O Agendê faz o mesmo que fazia, e a fatura não mudou', 'a correção muda quem avisa quem, e não o que o cliente vê nem o que ele paga', () => {
    const certo = usar(ctx, material)
    const agora = usar(ctx, ctx.destino)
    if (JSON.stringify(agora.textos) !== JSON.stringify(certo.textos)) return 'uma das respostas do Agendê mudou'
    for (const c of ['aurora', 'praca']) {
      if (agora[c].totalEmCentavos !== certo[c].totalEmCentavos) return `a fatura de ${c} devia ser de ${certo[c].totalEmCentavos} centavos, e saiu ${agora[c].totalEmCentavos}. Toda chamada ao modelo tem de ser contada, a do resumo e a do WhatsApp`
    }
    return true
  })

  await item('A IA muda por dentro e a fatura não percebe', 'rode node pedido-da-terca.mjs: as duas faturas têm de sair iguais', () => {
    const certo = usar(ctx, material)
    const depois = usar(ctx, ctx.destino, { 'src/modulos/ia/interno/historico.ts': fs.readFileSync(path.join(material, 'pedido-da-terca', 'historico.ts'), 'utf8') })
    if (depois.aurora.totalEmCentavos !== certo.aurora.totalEmCentavos || depois.praca.totalEmCentavos !== certo.praca.totalEmCentavos) {
      return 'com o pedido de terça, a fatura saiu outra: alguém ainda soma o uso a partir do texto guardado no histórico da IA. A contagem tem de ser entregue na hora da chamada'
    }
    return true
  })

  await item('As regras e a correção estão no Git', 'git add -A e git commit, nesta pasta: regra que não foi enviada não protege ninguém', () => {
    const r = ctx.git().tentar('status', '--porcelain', '--', 'src', 'regras.cjs')
    if (r.codigo !== 0) return 'esta pasta deixou de ser um repositório: rode preparar 2.3 --recomecar'
    return !r.saida.trim()
  })
}
