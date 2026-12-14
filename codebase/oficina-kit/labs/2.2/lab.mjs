import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const titulo = 'Como os sistemas conversam'

export function preparar(ctx) {
  ctx.copiar('material')
}

// ---------------------------------------------------------------- rodar os sistemas dele numa cópia

// Copia o laboratório para uma pasta temporária, aplica as trocas e roda. A pasta do aluno nunca é alterada.
function emCopia(ctx, trocas, fazer) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-2-2-'))
  try {
    fs.cpSync(ctx.destino, pasta, { recursive: true, filter: (p) => !['.git', 'node_modules'].includes(path.basename(p)) })
    for (const [arquivo, codigo] of Object.entries(trocas)) {
      // O arquivo dele continua existindo com outro nome: o que a troca não define vem do original.
      const original = arquivo.replace(/\.ts$/, '-original.ts')
      fs.renameSync(path.join(pasta, arquivo), path.join(pasta, original))
      fs.writeFileSync(path.join(pasta, arquivo), `export * from './${path.basename(original)}'\n${codigo}\n`)
    }
    return fazer(pasta)
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 3 })
  }
}

const SONDA = `
import * as antigo from './motor/antigo.ts'
import * as atual from './motor/atual.ts'
import { receber } from './site/receber.ts'
import { paginaDoAluno } from './site/pagina.ts'
import { turma } from './painel/turma.ts'
import { paraOlhar } from './painel/para-olhar.ts'
const roteiro = JSON.parse(process.argv[2])
const motores = { antigo, atual }
const saida = []
for (const passo of roteiro) {
  let texto = passo.texto ?? motores[passo.motor].montarEntrega(passo.medida)
  if (passo.juntar) texto = JSON.stringify({ ...JSON.parse(texto), ...passo.juntar })
  if (passo.tirar) texto = JSON.stringify(JSON.parse(texto, (chave, valor) => (chave === passo.tirar ? undefined : valor)))
  const antes = paraOlhar().length
  let resposta = null, caiu = null
  try { resposta = receber(texto) } catch (e) { caiu = String(e.message).split('\\n')[0] }
  const lista = paraOlhar()
  saida.push({ texto, resposta, caiu, separado: lista.length > antes ? lista.filter((s) => s.texto === texto).at(-1) ?? {} : null })
}
const alunos = roteiro.map((p) => p.medida?.aluno).filter(Boolean)
console.log('@@' + JSON.stringify({ saida, site: alunos.map((a) => paginaDoAluno(a)), painel: turma(), olhar: paraOlhar() }))
`

const ambiente = { env: { NODE_TEST_CONTEXT: undefined, NODE_NO_WARNINGS: '1' }, limite: 30_000 }
const primeiroErro = (r) => (r.erro.split('\n').find((l) => /Error/.test(l)) ?? r.erro.split('\n')[0] ?? '').trim()

function sonda(ctx, roteiro, trocas = {}) {
  return emCopia(ctx, trocas, (pasta) => {
    fs.writeFileSync(path.join(pasta, 'sonda-do-kit.ts'), SONDA)
    const r = ctx.node(['sonda-do-kit.ts', JSON.stringify(roteiro)], { cwd: pasta, ...ambiente })
    const linha = r.saida.split('\n').find((l) => l.startsWith('@@'))
    if (!linha) throw new Error(`os sistemas não rodaram: ${primeiroErro(r) || 'sem mensagem'}`)
    return JSON.parse(linha.slice(2))
  })
}

const medida = (aluno, testes, clareza, explicacao) => ({ aluno, aula: '2.2', testes, clareza, explicacao })
const doPainel = (s, aluno) => s.painel.find((l) => l?.aluno === aluno)

function comparar(s, i, aluno, nota, situacao) {
  const site = s.site[i]
  const painel = doPainel(s, aluno)
  for (const [onde, r] of [['site', site], ['painel', painel]]) {
    if (!r) return `${aluno} não aparece no ${onde}`
    if (Math.abs(Number(r.nota) - nota) > 0.051 || r.situacao !== situacao) return `${aluno} deveria estar com ${nota} ${situacao}, e o ${onde} mostra ${r.nota} ${r.situacao}`
  }
  return true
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

function vazias(texto, nomes) {
  const s = secoes(texto)
  return nomes.filter((n) => palavras(s[n.toLowerCase()] ?? '') < 5)
}

function linhasDaTabela(texto) {
  return texto.split('\n').filter((l) => l.trim().startsWith('|')).slice(2)
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
}

// ---------------------------------------------------------------- conferência

const REGRA_TROCADA = "export function calcularNota() { return 3.3 }\nexport function aprovado() { return true }"
const RECUSA_TUDO = "export function lerEntrega() { return { ok: false, motivo: 'troca do kit' } }"
const ACEITA_TUDO = "export function lerEntrega() { return { ok: true, entrega: {} } }"

export async function conferir(ctx) {
  const { item } = ctx
  const temRegra = ctx.existe('regras/nota.ts')
  const temContrato = ctx.existe('contratos/entrega.ts')

  await item('a regra da nota está escrita num lugar só', 'mude os pesos em regras/nota.ts: o site e o painel têm de acompanhar', () => {
    if (!temRegra) return 'falta regras/nota.ts, com calcularNota e aprovado'
    const s = sonda(ctx, [{ motor: 'antigo', medida: medida('ana', 9, 9, 9) }, { motor: 'atual', medida: medida('bia', 2, 2, 2) }], { 'regras/nota.ts': REGRA_TROCADA })
    for (const [i, aluno] of ['ana', 'bia'].entries()) {
      if (comparar(s, i, aluno, 3.3, 'aprovado') !== true) {
        const onde = [['site', s.site[i]], ['painel', doPainel(s, aluno)]].find(([, r]) => r?.nota !== 3.3 || r?.situacao !== 'aprovado')[0]
        return `troquei calcularNota e aprovado em regras/nota.ts, e o ${onde} não acompanhou: ainda há uma conta ou um limite escrito em outro lugar`
      }
    }
    return true
  })

  await item('o motor novo envia o que mediu, não o que concluiu', 'olhe o texto que motor/atual.ts monta', () => {
    const s = sonda(ctx, [{ motor: 'atual', medida: medida('ana', 9, 6, 4) }])
    const texto = s.saida[0].texto
    if (JSON.parse(texto).versao !== 2) return 'o evento do motor novo ainda não diz que é da versão 2 (campo versao)'
    if (!texto.includes('"explicacao"')) return 'o motor novo ainda não envia explicacao'
    return /"nota"/.test(texto) ? 'o motor novo ainda envia a nota pronta: quando a regra mudar, quem não atualizar vai mandar a conclusão velha' : true
  })

  await item('o critério novo vale no site e no painel', 'use os pesos do pedido da Ana: 5, 2 e 3', () => {
    const s = sonda(ctx, [{ motor: 'atual', medida: medida('ana', 9, 6, 4) }, { motor: 'atual', medida: medida('bia', 6, 8, 10) }])
    const a = comparar(s, 0, 'ana', 6.9, 'reprovado')
    return a === true ? comparar(s, 1, 'bia', 7.6, 'aprovado') : a
  })

  await item('quem não atualizou o motor continua com a regra de antes', 'o motor antigo não envia explicacao: isso não é zero, é ausência', () => {
    const lf = (t) => (t ?? '').replace(/\r\n/g, '\n')
    if (lf(ctx.ler('motor/antigo.ts')) !== lf(fs.readFileSync(path.join(ctx.origem, 'material', 'motor', 'antigo.ts'), 'utf8'))) {
      return 'motor/antigo.ts foi alterado, e na vida real você não teria como: ele está no computador dos alunos'
    }
    const s = sonda(ctx, [{ motor: 'antigo', medida: medida('ana', 8, 5, 9) }, { motor: 'antigo', medida: medida('bia', 6, 9, 8) }])
    const a = comparar(s, 0, 'ana', 7.1, 'aprovado')
    const b = comparar(s, 1, 'bia', 6.9, 'reprovado')
    if (a !== true || b !== true) return a !== true ? a : b
    return temContrato || 'a nota está certa, mas ainda não existe contratos/entrega.ts dizendo quais versões a porta aceita'
  })

  await item('um campo a mais não atrapalha', 'o contrato confere o que usa e ignora o resto', () => {
    if (!temContrato) return 'falta contratos/entrega.ts, com lerEntrega'
    const s = sonda(ctx, [
      { motor: 'antigo', medida: medida('ana', 8, 5, 9), juntar: { sistema: 'windows' } },
      { motor: 'atual', medida: medida('bia', 6, 8, 10), juntar: { duracao: 42, etiquetas: ['novo'] } },
    ])
    if (s.olhar.length) return `separou um evento bom só porque ele tinha um campo a mais: ${s.olhar[0].motivo}`
    const a = comparar(s, 0, 'ana', 7.1, 'aprovado')
    return a === true ? comparar(s, 1, 'bia', 7.6, 'aprovado') : a
  })

  await item('o que não foi entendido fica separado, com o texto original e o motivo', 'nada cai, nada some e nada vira uma nota inventada', () => {
    const antigo = (extra) => JSON.stringify({ tipo: 'entrega', aluno: 'caio', aula: '2.2', testes: 8, clareza: 7, nota: 7.7, ...extra })
    const casos = [
      ['um texto que não é JSON', { texto: '<html>504</html>' }],
      ['o texto null', { texto: 'null' }],
      ['uma lista', { texto: '[]' }],
      ['um critério escrito por extenso', { texto: antigo({ testes: 'oito' }) }],
      ['uma entrega sem aluno', { texto: antigo({ aluno: undefined }) }],
      ['um critério fora de 0 a 10', { texto: antigo({ clareza: 80 }) }],
      ['um tipo de evento desconhecido', { texto: antigo({ tipo: 'certificado' }) }],
      ['uma versão que ainda não existe', { motor: 'atual', medida: medida('caio', 8, 8, 8), juntar: { versao: 99 } }],
      ['uma entrega da versão 2 sem a explicacao', { motor: 'atual', medida: medida('caio', 8, 8, 8), tirar: 'explicacao' }],
    ]
    const s = sonda(ctx, [...casos.map(([, passo]) => passo), { motor: 'antigo', medida: medida('teo', 8, 5, 9) }])
    for (const [i, [nome]] of casos.entries()) {
      const r = s.saida[i]
      if (r.caiu) return `${nome} derrubou o recebimento: ${r.caiu}`
      if (!r.separado) return `${nome} entrou como se estivesse tudo certo`
      if (!r.separado.texto || palavras(String(r.separado.motivo ?? '')) < 1) return `${nome} foi separado sem o texto original ou sem o motivo`
      if (!(r.resposta?.status >= 200 && r.resposta.status < 300)) return `${nome} foi guardado, mas a resposta foi ${r.resposta?.status}: o motor vai achar que falhou e mandar de novo para sempre`
    }
    if (doPainel(s, 'caio')) return 'um evento que não foi entendido virou nota de um aluno'
    return doPainel(s, 'teo') ? true : 'depois de um evento estranho, o evento bom que veio em seguida se perdeu'
  })

  await item('a porta do site passa pelo contrato, e o teste do contrato pega quem o quebra', 'contratos/entrega.test.ts precisa de um exemplo que deve passar e de um que deve ser separado', () => {
    if (!temContrato) return 'falta contratos/entrega.ts, com lerEntrega'
    const s = sonda(ctx, [{ motor: 'antigo', medida: medida('ana', 8, 5, 9) }], { 'contratos/entrega.ts': RECUSA_TUDO })
    if (s.olhar.length !== 1) return 'troquei lerEntrega por uma que recusa tudo, e o site aceitou assim mesmo: a porta não usa o contrato'
    if (!ctx.existe('contratos/entrega.test.ts')) return 'falta contratos/entrega.test.ts'
    const testar = (trocas) => emCopia(ctx, trocas, (pasta) => ctx.node(['--test', '--test-reporter=tap', 'contratos/entrega.test.ts'], { cwd: pasta, ...ambiente }))
    const normal = testar({})
    if (normal.codigo !== 0) return 'o teste do contrato está falhando: node --test contratos/entrega.test.ts'
    if (testar({ 'contratos/entrega.ts': RECUSA_TUDO }).codigo === 0) return 'troquei o contrato por um que recusa tudo e o seu teste continuou verde: falta um exemplo de cada versão que deve passar'
    if (testar({ 'contratos/entrega.ts': ACEITA_TUDO }).codigo === 0) return 'troquei o contrato por um que aceita tudo e o seu teste continuou verde: falta um exemplo que deve ser separado'
    return true
  })

  await item('donos.md diz quem é dono, o que já é contrato e até quando', 'preencha as partes com as suas palavras', () => {
    const texto = ctx.ler('donos.md') ?? ''
    const faltam = vazias(texto, ['Previsão', 'Do que o outro lado já depende', 'O que não foi entendido', 'Decisão'])
    if (faltam.length) return `falta escrever: ${faltam.join(', ')}`
    const linhas = linhasDaTabela(texto)
    if (linhas.length < 3) return 'a tabela de donos precisa de pelo menos três dados, um deles do seu projeto'
    const ruim = linhas.find((l) => l.length < 4 || l.some((c) => !/\p{L}{2,}/u.test(c) || c.includes('___')))
    return ruim ? `na tabela de donos, há uma coluna vazia na linha "${ruim[0]}"` : true
  })

  await item('o contrato entrou no modelo', 'copie contratos/entrega.ts e o teste para modelo/src/contratos/', () => {
    const pasta = path.join(ctx.modelo, 'src', 'contratos')
    if (!fs.existsSync(ctx.modelo)) return 'falta a pasta modelo/, que nasce na aula 1.1: crie-a e siga'
    const arquivos = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter((a) => a.endsWith('.ts')) : []
    const testes = arquivos.filter((a) => a.endsWith('.test.ts'))
    if (arquivos.length === testes.length) return 'falta o contrato em modelo/src/contratos/'
    if (!testes.length) return 'falta o teste do contrato em modelo/src/contratos/'
    const r = ctx.node(['--test', '--test-reporter=tap', ...testes.map((t) => `src/contratos/${t}`)], { cwd: ctx.modelo, ...ambiente })
    return r.codigo === 0 || 'o teste do contrato falha dentro do modelo: rode node --test "src/contratos/*.test.ts" lá'
  })

  await item('guia/dados-e-contratos.md está escrito', 'uma página curta, com as partes pedidas no LEIA.md', () => {
    let texto = ''
    try { texto = fs.readFileSync(path.join(ctx.guia, 'dados-e-contratos.md'), 'utf8') } catch { return 'falta guia/dados-e-contratos.md' }
    const faltam = vazias(texto, ['Donos', 'Como se muda um contrato', 'O que não entendemos'])
    return faltam.length ? `falta escrever no guia: ${faltam.join(', ')}` : true
  })
}
