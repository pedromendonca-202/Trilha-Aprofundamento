import fs from 'node:fs'
import path from 'node:path'
import { examinar } from './raio-x.mjs'
import { campo, palavras, preenchido, secao, tabela } from './texto.mjs'

export const titulo = 'Anatomia de um repositório: o raio-x'

// O histórico da Farol. Cada linha é um commit: quem, quando, a mensagem e o que entrou. O utils nasce pequeno e cresce:
// `u` são as funções que chegam, e `c` os consertos (o texto que estava antes volta atrás até o commit dele).
const CONSERTOS = {
  charset: ['src/utils.js', '<meta charset="utf-8">', ''],
  menuTurma: ['src/utils.js', "    ['/turma', 'Turma'],\n", ''],
  menuCertificado: ['src/utils.js', "    ['/certificado', 'Certificado'],\n", ''],
  fuso: ['src/utils.js', "month: '2-digit', timeZone: 'America/Sao_Paulo'", "month: '2-digit'"],
  zero: ['src/utils.js', "  if (!total) return '0%'\n", ''],
  sete: ['src/utils.js', 'm >= 7', 'm >= 6'],
  arredonda: ['src/utils.js', 'Math.round((soma / notas.length) * 10) / 10', 'soma / notas.length'],
  semNota: ['src/utils.js', '  if (!notas.length) return 0\n', ''],
  tentativas: ['src/utils.js', 'tentativa <= 3', 'tentativa <= 1'],
  minutos: ['src/utils.js', 'Math.round(segundos / 60)', 'Math.floor(segundos / 60)'],
  aspas: ['src/utils.js', `.replace(/"/g, '&quot;')`, ''],
  cidadeVazia: ['src/utils.js', "'não informada'", "''"],
  colunaSituacao: ['src/paginas/turma.js', '<td>${situacao(a.notas)}</td>', ''],
  ultimaAula: ['src/paginas/curso.js', '<p>Última aula em ${dataCurta(p.ultima)}</p>', ''],
  codigoMaior: ['src/certificado/codigo.js', 'slice(0, 12)', 'slice(0, 8)'],
  textoData: ['src/certificado/texto.js', ' em ${data}.', '.'],
  avisoChave: ['src/certificado/validar.js', '// o codigo muda se a chave mudar. ja aconteceu uma vez\n', ''],
  terceiroAluno: ['src/dados/exemplo.js', "    { id: 'a3', nome: 'Aluno 3', cidade: 'pr-curitiba', notas: [9, 10, 8] },\n", ''],
}
const COMMITS = [
  ['ana', '01-12', 'começo do site', { a: ['README.md', 'package.json', '.gitignore', 'servidor.js', 'src/dados/exemplo.js'], u: ['escapar', 'molde', 'menu'] }],
  ['ana', '01-13', 'pagina inicial', { a: ['src/paginas/inicio.js'], u: ['porcentagem'] }],
  ['caio', '01-15', 'pagina do curso', { a: ['src/paginas/curso.js'], u: ['barra', 'dataCurta'] }],
  ['bia', '01-19', 'acentos quebrados', { c: ['charset'] }],
  ['caio', '01-21', 'npm', { a: ['package-lock.json'] }],
  ['ana', '01-26', 'pagina da aula', { a: ['src/paginas/aula.js'], u: ['duracao', 'montarEvento'] }],
  ['bia', '01-28', 'pnpm', { a: ['pnpm-lock.yaml'] }],
  ['caio', '02-02', 'ajustes', { c: ['zero'] }],
  ['ana', '02-05', 'turma', { a: ['src/paginas/turma.js', 'src/dados/cidades.js'], u: ['media', 'cidadeDe', 'situacao'], c: ['menuTurma'] }],
  ['bia', '02-06', 'versao nova do curso', { a: ['src/paginas-antigas/curso.js'], c: ['ultimaAula'] }],
  ['caio', '02-10', 'data errada depois das 21h', { c: ['fuso'] }],
  ['teo', '02-16', 'codigo do certificado', { a: ['src/certificado/codigo.js', 'src/certificado/texto.js'] }],
  ['ana', '02-18', 'pagina do certificado', { a: ['src/paginas/certificado.js'], u: ['hoje'], c: ['menuCertificado'] }],
  ['teo', '02-20', 'codigo maior, repetiu um', { c: ['codigoMaior'] }],
  ['bia', '02-24', 'media com muitas casas', { c: ['arredonda'] }],
  ['caio', '03-03', 'envia evento pro motor', { u: ['enviarEvento'] }],
  ['bia', '03-06', 'turma sem nota dava NaN', { c: ['semNota'] }],
  ['caio', '03-10', 'helpers', { a: ['src/helpers.js'] }],
  ['teo', '03-12', 'validar certificado', { a: ['src/certificado/validar.js'] }],
  ['ana', '03-17', 'situacao na turma', { c: ['colunaSituacao'] }],
  ['caio', '03-24', 'tenta 3x', { c: ['tentativas'] }],
  ['caio', '03-25', 'como subir', { a: ['misc/subir.txt'] }],
  ['teo', '04-02', 'data no certificado', { c: ['textoData'] }],
  ['bia', '04-08', 'cidade vazia', { c: ['cidadeVazia'] }],
  ['ana', '04-15', 'slug', { u: ['slug'] }],
  ['caio', '04-22', 'teste', { a: ['misc/teste2.js'] }],
  ['bia', '04-29', 'media agora eh 7', { c: ['sete'] }],
  ['teo', '05-06', 'aviso da chave', { c: ['avisoChave'] }],
  ['ana', '05-13', 'iniciais no avatar', { u: ['iniciais'] }],
  ['bia', '05-20', 'minutos', { c: ['minutos'] }],
  ['caio', '05-27', 'aluno novo no exemplo', { c: ['terceiroAluno'] }],
  ['ana', '06-03', 'plural', { u: ['plural'] }],
  ['bia', '06-10', 'aspas no titulo', { c: ['aspas'] }],
  ['caio', '06-19', 'primeiro nome', { u: ['primeiroNome'] }],
]

const PERGUNTAS = [
  'O que é isto e para quem?',
  'Como rodo e como sei que não quebrei nada?',
  'Onde eu mudaria uma regra?',
  'O que a máquina confere sozinha?',
  'Por que é assim?',
]

export function preparar(ctx) {
  const material = path.join(ctx.origem, 'farol-site')
  const final = new Map()
  const juntar = (rel = '') => {
    for (const d of fs.readdirSync(path.join(material, rel), { withFileTypes: true })) {
      const sub = rel ? `${rel}/${d.name}` : d.name
      if (d.isDirectory()) juntar(sub)
      else final.set(sub === 'gitignore' ? '.gitignore' : sub, fs.readFileSync(path.join(material, sub), 'utf8').replace(/\r\n/g, '\n'))
    }
  }
  juntar()
  const [cabeca, ...blocos] = final.get('src/utils.js').split(/\n(?=export )/)
  const nomeDe = (b) => /function (\w+)/.exec(b)[1]

  ctx.escrever('farol-site/.gitignore', final.get('.gitignore'))
  const git = ctx.git('farol-site')
  git.iniciar()
  const arquivos = new Set()
  const funcoes = new Set()
  const feitos = new Set()
  for (const [autor, dia, mensagem, { a = [], u = [], c = [] }] of COMMITS) {
    for (const x of a) arquivos.add(x)
    for (const x of u) funcoes.add(x)
    for (const x of c) feitos.add(x)
    const escrever = (arq, texto) => {
      for (const [id, [de, novo, velho]] of Object.entries(CONSERTOS)) if (de === arq && !feitos.has(id)) texto = texto.replace(novo, () => velho)
      ctx.escrever(`farol-site/${arq}`, texto)
    }
    for (const arq of arquivos) escrever(arq, final.get(arq))
    const usaCidades = funcoes.has('cidadeDe')
    escrever('src/utils.js', [...(usaCidades ? [cabeca] : []), ...blocos.filter((b) => funcoes.has(nomeDe(b)))].join('\n').trimEnd() + '\n')
    git.commitar(mensagem, { autor, quando: `2026-${dia}T15:00:00-03:00` })
  }
  ctx.copiar('raio-x.mjs', 'raio-x.mjs')
  ctx.copiar('LEIA.md', 'LEIA.md')
  ctx.copiar('relatorio.md', 'relatorio.md')
}

// Uma prova é um caminho que existe na pasta olhada, ou "falta: o que falta".
function conferirTabela(corpo, pasta, comCaminho) {
  const linhas = tabela(corpo)
  const caminhos = new Set()
  for (const [i, p] of PERGUNTAS.entries()) {
    const l = linhas.find((c) => c[0]?.startsWith(`${i + 1}`))
    if (!l) return `a linha da pergunta ${i + 1} ("${p}") sumiu da tabela`
    const [, resposta, prova] = l
    if (!preenchido(resposta, 3)) return `pergunta ${i + 1} ("${p}"): responda em uma frase`
    if (/^falta\b/i.test(prova ?? '')) {
      if (!preenchido(prova.replace(/^falta\b/i, ''))) return `pergunta ${i + 1}: diga o que falta, como em "falta: CI"`
      continue
    }
    const partes = (prova ?? '').split(/[`,;]|\se\s/).map((x) => x.trim()).filter(Boolean)
    if (!partes.length) return `pergunta ${i + 1}: falta a prova (um arquivo ou pasta de lá, ou "falta: ...")`
    const dentro = (x) => path.relative(pasta, path.join(pasta, x))
    const largo = partes.find((x) => !dentro(x) || dentro(x).startsWith('..'))
    if (largo) return `pergunta ${i + 1}: "${largo}" é o projeto inteiro, e não uma prova. Aponte o arquivo ou a pasta que mostra a resposta`
    const ruim = partes.find((x) => !fs.existsSync(path.join(pasta, x)))
    if (ruim) return `pergunta ${i + 1}: não achei "${ruim}" em ${pasta}. A prova é só o caminho, a partir da raiz do projeto`
    for (const x of partes) caminhos.add(dentro(x))
  }
  return caminhos.size >= comCaminho || (comCaminho === 1
    ? 'nenhuma resposta tem um arquivo para mostrar. Mesmo num projeto com tudo por fazer, alguma coisa você viu em algum lugar'
    : `as provas apontam para ${caminhos.size} lugar(es) diferente(s): num projeto cuidado, pelo menos ${comCaminho} respostas têm um arquivo próprio para mostrar. Olhe de novo`)
}

const limpa = (p) => p.replace(/[./]+$/, '')

export async function conferir(ctx) {
  const { item, guia, modelo } = ctx
  const rel = ctx.ler('relatorio.md') ?? ''
  const farol = path.join(ctx.destino, 'farol-site')

  await item('previsão escrita antes de rodar', 'preencha as duas linhas de "Previsão" no relatorio.md; errar aí é de graça', () => ['Na Farol', 'No meu projeto'].every((r) => preenchido(campo(secao(rel, 'previsao'), r), 2)))

  await item('Farol: o que o raio-x mostrou', 'preencha a seção "O que o raio-x mostrou na Farol" do relatorio.md', () => {
    const s = secao(rel, 'o que o raio-x mostrou')
    const r = examinar(farol)
    const diz = (rotulo, certo) => palavras((campo(s, rotulo) ?? '').replaceAll('\\', '/')).some((p) => limpa(p) === certo)
    const rotulos = ['Olhar primeiro', 'Grande e pode ficar', 'Só uma pessoa conhece', 'Variáveis sem explicação']
    const vazio = rotulos.find((x) => !preenchido(campo(s, x)))
    if (vazio) return `falta preencher "${vazio}"`
    if (!diz('Olhar primeiro', r.mudam[0].arq)) return '"Olhar primeiro": tamanho sozinho não é problema. Cruze as duas listas: qual arquivo quase todo mundo precisa abrir, quase toda semana?'
    if (!diz('Grande e pode ficar', r.maiores[0].arq)) return '"Grande e pode ficar": procure um arquivo comprido que quase nunca muda'
    if (!diz('Só uma pessoa conhece', r.deUmaPessoa[0].pasta)) return '"Só uma pessoa conhece": o raio-x tem um bloco só para isso; copie a pasta inteira'
    const nomes = palavras(campo(s, 'Variáveis sem explicação')).map(limpa)
    const esquecida = r.variaveis.filter((v) => !nomes.includes(v.nome)).length
    return esquecida === 0 || `"Variáveis sem explicação": ${esquecida === 1 ? 'falta uma' : `faltam ${esquecida}`}; estão no fim da saída do raio-x`
  })

  for (const [nome, tituloSecao, padrao, comCaminho] of [['Farol', 'farol: as cinco', 'farol-site', 1], ['projeto aberto', 'projeto aberto', null, 3], ['meu projeto', 'meu projeto: as cinco', null, 1]]) {
    await item(`${nome}: cinco respostas com prova`, 'preencha a tabela no relatorio.md', () => {
      const s = secao(rel, tituloSecao)
      if (s === null) return `a seção "${tituloSecao}" sumiu do relatorio.md`
      const dita = (campo(s, 'Pasta') ?? '').replace(/[`"]/g, '').trim() || padrao
      if (!dita) return 'diga em "Pasta" onde está o projeto (o caminho inteiro, ou a partir de labs/1.1)'
      const pasta = path.resolve(ctx.destino, dita)
      if (!fs.existsSync(pasta)) return `não achei a pasta ${pasta}`
      if (nome === 'projeto aberto' && pasta === farol) return 'aqui é um projeto aberto de verdade, e não a Farol: clone um, como no passo 3 do LEIA.md'
      return conferirTabela(s, pasta, comCaminho)
    })
  }

  await item('a nota do meu projeto, com motivo', 'dê de 0 a 5 em cada uma das três propriedades e diga por quê, na mesma linha', () => {
    const s = secao(rel, 'a nota')
    for (const r of ['Sem defeito', 'Fácil de entender', 'Pronto para mudar']) {
      const v = campo(s, r) ?? ''
      if (!/^[0-5]\b/.test(v)) return `"${r}": comece pelo número, de 0 a 5`
      if (!preenchido(v.replace(/^[0-5]/, ''), 5)) return `"${r}": o número sozinho não diz nada; escreva o que você viu que sustenta a nota`
    }
    return true
  })
  await item('a decisão: o que arrumar, o que não copiar', 'preencha a seção "A decisão"', () => {
    const s = secao(rel, 'a decisao')
    const vazio = ['Primeira lacuna', 'Segunda', 'Terceira', 'Não vou copiar agora', 'Mudo de ideia se'].find((r) => !preenchido(campo(s, r), 4))
    return !vazio || `"${vazio}": escreva uma frase com o motivo`
  })

  await item('modelo: repositório próprio, com os três arquivos commitados', 'crie a pasta modelo/ com git init, README.md, package.json e .gitignore, e faça o primeiro commit', async () => {
    if (!fs.existsSync(path.join(modelo, '.git'))) return 'rode `git init -b main` dentro de modelo/: sem um .git próprio, o Git usa o repositório da pasta de cima'
    const { gitEm } = await import('../../kit.mjs')
    const git = gitEm(modelo)
    const naMain = git.tentar('ls-tree', '-r', '--name-only', 'HEAD').saida.split('\n')
    const faltam = ['README.md', 'package.json', '.gitignore'].filter((a) => !naMain.includes(a))
    if (faltam.length) return `não está em nenhum commit: ${faltam.join(', ')}`
    let pacote
    try { pacote = JSON.parse(fs.readFileSync(path.join(modelo, 'package.json'), 'utf8')) } catch { return 'o package.json não é um JSON válido' }
    if (!pacote.name || pacote.private !== true) return 'o package.json precisa de "name" e de "private": true, que impede publicar por engano'
    const ignora = (a) => git.tentar('check-ignore', '-q', '--no-index', a).codigo === 0
    if (!ignora('node_modules/x/index.js')) return 'o .gitignore deixa node_modules entrar no repositório'
    if (!ignora('.env')) return 'o .gitignore deixa o .env entrar no repositório'
    if (ignora('.env.example')) return 'o .gitignore também esconde o .env.example, que é o que explica as variáveis: ele precisa entrar'
    const readme = fs.readFileSync(path.join(modelo, 'README.md'), 'utf8')
    return /^#\s+\S/m.test(readme) && preenchido(readme.replace(/^#.*$/m, ''), 10) ? true : 'o README.md precisa dizer, em uma ou duas frases, o que é isto e para quem'
  })
  await item('guia: checklist.md', 'escreva guia/checklist.md: as perguntas que você faz a um repositório, e onde olha a resposta', () => {
    let md
    try { md = fs.readFileSync(path.join(guia, 'checklist.md'), 'utf8') } catch { return 'falta o arquivo guia/checklist.md' }
    const itens = md.split('\n').filter((l) => /^\s*([-*]|\d+\.|\|)/.test(l) && l.includes('?') && preenchido(l.slice(l.indexOf('?') + 1)))
    return itens.length >= PERGUNTAS.length || `achei ${itens.length} pergunta(s) com onde olhar; a aula usou cinco. Escreva cada uma em uma linha: "- pergunta? onde eu olho"`
  })
}
