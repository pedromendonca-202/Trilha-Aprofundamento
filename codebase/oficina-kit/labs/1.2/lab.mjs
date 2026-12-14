// 1.2 Dividir o painel da Farol sem mudar o que ele faz.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { alcance, lerGrafo, preenchida, secao, tabela, volta } from './grafo.mjs'

export const titulo = 'Dividir um arquivo que faz tudo'

const PAINEL = 'src/painel.ts'

function trocar(codigo, pares) {
  for (const [de, para] of pares) {
    if (!codigo.includes(de)) throw new Error(`o material do laboratório mudou e não achei: ${de}`)
    codigo = codigo.replace(de, () => para)
  }
  return codigo
}

// ---- Os dois pedidos, escritos em cima do arquivo inteiro ----

const SITUACAO = "const situacao = media >= 7 && presenca >= 75 ? 'Aprovado' : 'Em andamento'"
export const comAna = (codigo) => trocar(codigo, [[SITUACAO, `const situacao =
      presenca < 75 || media < 5 ? 'Em andamento' : media < 7 ? 'Recuperação' : 'Aprovado'`]])

export const comBia = (codigo) => trocar(codigo, [
  ["const cor = situacao === 'Aprovado' ? 'verde' : 'cinza'", "const cor = situacao === 'Aprovado' ? 'azul' : 'cinza'"],
  ['const nota = media.toFixed(1)', "const nota = media.toFixed(1).replace('.', ',')"],
  ['.verde { color: #0a7a3d;', '.azul { color: #0b5fa5;'],
])

// ---- O histórico: do arquivo de hoje para trás ----

// Tira a seção com a faixa "// ---------- Nome ----------", até a próxima faixa.
function semSecao(codigo, nome) {
  const faixa = `// ---------- ${nome} ----------`
  const de = codigo.indexOf(faixa)
  const ate = codigo.indexOf('// ----------', de + faixa.length)
  if (de < 0 || ate < 0) throw new Error(`o material do laboratório mudou e não achei a seção ${nome}`)
  return codigo.slice(0, de) + codigo.slice(ate)
}
const semComando = (codigo, nome) => {
  const de = codigo.indexOf(`    case '${nome}':`)
  const ate = Math.min(...["\n    case '", '\n    default:'].map((m) => codigo.indexOf(m, de + 5)).filter((i) => i > 0)) + 1
  if (de < 0) throw new Error(`o material do laboratório mudou e não achei o comando ${nome}`)
  return codigo.slice(0, de) + codigo.slice(ate)
}

const PASSOS = [
  ['ana', '2026-03-02T10:00:00-03:00', 'Primeira versão do painel: a tela da turma'],
  ['bia', '2026-03-10T15:20:00-03:00', 'Planilha da turma para a secretaria', (c) => semComando(semSecao(c, 'Planilha'), 'csv')],
  ['caio', '2026-03-19T11:05:00-03:00', 'Registra os eventos que o motor manda', (c) => semComando(semSecao(c, 'Eventos do motor'), 'registrar')],
  ['bia', '2026-04-06T09:40:00-03:00', 'Certificado para quem foi aprovado', (c) => semComando(semSecao(c, 'Certificado'), 'certificado')],
  ['ana', '2026-04-22T16:30:00-03:00', 'Aprovação passa a pedir 75% de presença', (c) => trocar(c, [['media >= 7 && presenca >= 75', 'media >= 7']])],
  ['teo', '2026-05-05T10:15:00-03:00', 'Aviso por email para quem parou de estudar', (c) => semComando(semSecao(c, 'Avisos'), 'avisos')],
  ['bia', '2026-05-18T14:00:00-03:00', 'Tela da turma: cores da situação e versão para celular', (c) => trocar(c, [
    ['  .verde { color: #0a7a3d; font-weight: 600; }\n  .cinza { color: #6b6f7a; }\n', ''],
    ['  @media (max-width: 600px) {\n    main { padding: 16px; }\n    th, td { padding: 8px 6px; }\n  }\n', ''],
  ])],
  ['caio', '2026-06-03T17:45:00-03:00', 'Motor reenvia evento: a aula repetida não conta de novo', (c) => trocar(c, [
    [`    // O motor reenvia tudo quando a internet do aluno volta. Vale a primeira vez que a aula foi vista.
    if (dados.progresso.some((p) => p.matriculaId === matricula.id && p.aulaId === evento.aula)) {
      conta.repetidos++
      continue
    }
`, '']])],
  ['ana', '2026-06-20T10:10:00-03:00', 'Atividade não entregue conta como zero na nota', (c) => trocar(c, [
    ['soma += (entregue?.valor ?? 0) * atividade.peso', 'if (!entregue) continue\n      soma += entregue.valor * atividade.peso']])],
  ['teo', '2026-07-02T09:00:00-03:00', 'Aviso não se repete na mesma semana', (c) => trocar(c, [
    [`    const avisadoHa = dados.avisos.filter((a) => a.matriculaId === matricula.id).map((a) => diasEntre(a.dia, hoje))
    if (avisadoHa.some((dias) => dias < 7)) continue
`, '']])],
  ['bia', '2026-08-11T13:25:00-03:00', 'Tela da turma: versão para imprimir', (c) => trocar(c, [
    ['  @media print {\n    header, footer { display: none; }\n    body { background: #fff; }\n  }\n', '']])],
]

export async function preparar(ctx) {
  ctx.copiar('painel', 'painel')
  ctx.copiar('LEIA.md', 'LEIA.md')
  ctx.copiar('DIVISAO.md', 'DIVISAO.md')
  ctx.escrever('painel/.gitignore', 'node_modules/\n*.novo\n')
  const final = ctx.ler(`painel/${PAINEL}`)
  const versoes = [final]
  for (const [, , , desfazer] of [...PASSOS].reverse()) if (desfazer) versoes.unshift(desfazer(versoes[0]))

  const git = ctx.git('painel')
  git.iniciar()
  fs.renameSync(path.join(ctx.destino, 'painel/testes'), path.join(ctx.destino, 'testes-depois'))
  PASSOS.forEach(([autor, quando, mensagem], i) => {
    ctx.escrever(`painel/${PAINEL}`, versoes[i])
    git.commitar(mensagem, { autor, quando })
  })
  fs.renameSync(path.join(ctx.destino, 'testes-depois'), path.join(ctx.destino, 'painel/testes'))
  git.commitar('Testes: o que cada comando mostra', { autor: 'caio', quando: '2026-08-25T11:00:00-03:00' })
  git.ok('tag', 'inicio')
  const pedido = (ramo, autor, quando, mensagem, mudar) => {
    git.ok('switch', '-q', '-c', ramo, 'inicio')
    ctx.escrever(`painel/${PAINEL}`, mudar(final))
    git.commitar(mensagem, { autor, quando })
  }
  pedido('ana', 'ana', '2026-09-14T10:00:00-03:00', 'Situação nova: Recuperação', comAna)
  pedido('bia', 'bia', '2026-09-14T10:30:00-03:00', 'Tela da turma: aprovado em azul e nota com vírgula', comBia)
  git.ok('switch', '-q', 'main')
}

// ---- Conferência ----

// Dados que não estão no laboratório: médias na beirada, curso sem atividade, nome com aspas e &, aula repetida.
const FOLHA = {
  alunos: [['a1', 'Noé & Filhos "ME"'], ['a2', 'Ígor Vale'], ['a3', 'Bruna Sá'], ['a4', 'Cléo Dias'], ['a5', 'Ana <b>'], ['a6', 'Zeca Luz'], ['a7', 'Otto Nery']]
    .map(([id, nome]) => ({ id, nome, email: `${id}@exemplo.test` })),
  cursos: [
    { id: 'c1', titulo: 'Som & Voz', horas: 8, aulas: ['l1', 'l2', 'l3', 'l4'].map((id) => ({ id, titulo: `Aula ${id}` })), atividades: [{ id: 't1', titulo: 'A', peso: 1 }, { id: 't2', titulo: 'B', peso: 3 }] },
    { id: 'c2', titulo: 'Só leitura', horas: 2, aulas: [{ id: 'l9', titulo: 'Única' }], atividades: [] },
  ],
  turmas: [{ id: 'T1', nome: 'Manhã <1>', cursoId: 'c1', inicio: '2026-02-01' }, { id: 'T2', nome: 'Vazia', cursoId: 'c1', inicio: '2026-02-01' }, { id: 'T3', nome: 'Leitura', cursoId: 'c2', inicio: '2026-03-01' }],
  matriculas: [...['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((alunoId, i) => ({ id: `m${i + 1}`, alunoId, turmaId: 'T1' })), { id: 'm7', alunoId: 'a7', turmaId: 'T3' }],
  progresso: [
    ...['m1', 'm2', 'm3'].flatMap((matriculaId) => ['l1', 'l2', 'l4'].map((aulaId, i) => ({ matriculaId, aulaId, vistaEm: `2026-02-0${i + 2}` }))),
    { matriculaId: 'm3', aulaId: 'l4', vistaEm: '2026-02-19' },
    ...['l1', 'l2', 'l3', 'l4'].map((aulaId) => ({ matriculaId: 'm4', aulaId, vistaEm: '2026-02-05' })),
    { matriculaId: 'm5', aulaId: 'l2', vistaEm: '2026-02-13' },
    { matriculaId: 'm7', aulaId: 'l9', vistaEm: '2026-03-02' },
  ],
  notas: [['m1', 7, 7], ['m2', 7.1, 6.91], ['m3', 5, 5], ['m4', 4.9, 5], ['m5', 10, 10], ['m6', 9, 9]]
    .flatMap(([matriculaId, t1, t2]) => [{ matriculaId, atividadeId: 't1', valor: t1 }, { matriculaId, atividadeId: 't2', valor: t2 }]),
  avisos: [{ matriculaId: 'm2', dia: '2026-02-15' }, { matriculaId: 'm1', dia: '2026-02-12' }],
}
const EVENTOS = [
  { tipo: 'aula_vista', aluno: 'a5', turma: 'T1', aula: 'l3', quando: '2026-02-20T10:00:00Z' },
  { tipo: 'aula_vista', aluno: 'a5', turma: 'T1', aula: 'l3', quando: '2026-02-21T10:00:00Z' },
  { tipo: 'aula_vista', aluno: 'a5', turma: 'T1', aula: 'l2', quando: '2026-02-21T10:00:00Z' },
  { tipo: 'pulou', aluno: 'a5', turma: 'T1', aula: 'l1', quando: '2026-02-21T10:00:00Z' },
  { tipo: 'aula_vista', aluno: 'a9', turma: 'T1', aula: 'l1', quando: '2026-02-21T10:00:00Z' },
]
const COMANDOS = {
  'tela T1': ['tela', 'T1'], 'tela T2': ['tela', 'T2'], 'tela T3': ['tela', 'T3'], 'csv T1': ['csv', 'T1'],
  'certificado a1 T1': ['certificado', 'a1', 'T1'], 'certificado a2 T1': ['certificado', 'a2', 'T1'], 'certificado a3 T1': ['certificado', 'a3', 'T1'], 'certificado a7 T1': ['certificado', 'a7', 'T1'],
  'avisos T1 2026-02-20': ['avisos', 'T1', '2026-02-20'], 'registrar eventos.json': ['registrar', 'eventos.json'], 'nada': [],
}

// Roda todos os comandos numa pasta e devolve o que cada um mostrou e como ficou o arquivo de dados.
function fotografar(ctx, pasta, quais = Object.keys(COMANDOS)) {
  const dados = path.join(pasta, 'dados-da-conferencia.json')
  fs.writeFileSync(path.join(pasta, 'eventos.json'), JSON.stringify(EVENTOS))
  return Object.fromEntries(quais.map((nome) => {
    fs.writeFileSync(dados, JSON.stringify(FOLHA))
    const r = ctx.node([path.join(pasta, PAINEL), ...COMANDOS[nome]], { cwd: pasta, env: { FAROL_DADOS: dados, NODE_NO_WARNINGS: '1' } })
    return [nome, { mostrou: (r.saida + r.erro).replaceAll('\r', '').trim(), codigo: r.codigo, dados: JSON.stringify(JSON.parse(fs.readFileSync(dados, 'utf8'))) }]
  }))
}
const diferente = (de, para) => Object.keys(de).find((n) => JSON.stringify(de[n]) !== JSON.stringify(para[n]))
const mostrar = (texto) => (texto.split('\n').find((l) => /Error|erro/i.test(l)) ?? texto.split('\n')[0] ?? '').slice(0, 160)

export async function conferir(ctx) {
  const git = ctx.git('painel')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'codebase-1-2-'))
  try {
    const pastaCom = (nome, codigo) => {
      const p = path.join(tmp, nome)
      fs.mkdirSync(path.join(p, 'src'), { recursive: true })
      fs.writeFileSync(path.join(p, 'package.json'), '{"type":"module"}')
      if (codigo) fs.writeFileSync(path.join(p, PAINEL), codigo)
      return p
    }
    // Copia um ramo (ou uma árvore do Git) para uma pasta nossa, sem mexer na do aluno.
    const extrair = (ref, nome) => {
      const p = path.join(tmp, nome)
      for (const arq of git.ok('ls-tree', '-r', '--name-only', '-z', ref).split('\0').filter((a) => a && !a.startsWith('testes/'))) {
        fs.mkdirSync(path.dirname(path.join(p, arq)), { recursive: true })
        fs.writeFileSync(path.join(p, arq), git.tentar('show', `${ref}:${arq}`).saida)
      }
      return p
    }
    const original = git.tentar('show', `inicio:${PAINEL}`).saida
    const base = fotografar(ctx, pastaCom('original', original))
    const main = extrair('main', 'main')
    const grafo = lerGrafo(main)
    const divisao = ctx.ler('DIVISAO.md')
    const mapa = tabela(secao(divisao, 'Mapa')).map(([lugar = '', assunto = '', importa = '']) => ({
      lugar: lugar.replaceAll('`', '').replace(/^\.\//, '').replace(/\/\*?\*?$/, ''),
      assunto,
      importa: importa.replaceAll('`', '').split(/,| e /).map((s) => s.trim().replace(/^\.\//, '').replace(/\/\*?\*?$/, '')).filter(Boolean),
    })).filter((l) => l.lugar)
    const dono = (arquivo) => mapa.filter((l) => arquivo === l.lugar || arquivo.startsWith(`${l.lugar}/`)).sort((a, b) => b.lugar.length - a.lugar.length)[0]
    const moraEm = (oQue) => {
      const achou = (secao(divisao, 'Mapa') ?? '').match(new RegExp(`${oQue} mora em:[ \\t]*\`?([^\\s\`]+)`, 'i'))
      return achou?.[1].replace(/^\.\//, '')
    }
    const regra = moraEm('A regra da nota')
    const tela = moraEm('A tela da turma')

    await ctx.item('Você previu antes de mexer', 'Responda às três perguntas em "Minha previsão", no DIVISAO.md. Errar a previsão não reprova; não ter previsto, sim.', () => preenchida(secao(divisao, 'Minha previsão')))

    await ctx.item('Na main, o painel faz exatamente o que fazia', '', () => {
      if (git.tentar('status', '--porcelain', '--', 'src').saida.trim()) return 'Há mudança em src/ sem commit. A conferência olha o que está commitado: faça o commit e rode de novo.'
      if (git.ok('rev-parse', 'main') === git.ok('rev-parse', 'inicio')) return 'A main ainda está como você recebeu. Divida o painel nela, em commits pequenos.'
      const nome = diferente(base, fotografar(ctx, main))
      if (nome) return `"${nome}" mudou de resultado. Com dados que você não viu, aparece agora: ${mostrar(fotografar(ctx, main, [nome])[nome].mostrou)}. Dividir é mover: melhoria e pedido novo ficam em outro commit, fora da main deste laboratório.`
      // Os testes do projeto apontam para uma cópia dos dados; aqui é o caminho de verdade, que muda quando o arquivo muda de pasta.
      const r = ctx.node([path.join(main, PAINEL), 'tela', 'T1'], { cwd: main, env: { FAROL_DADOS: '', NODE_NO_WARNINGS: '1' } })
      return r.codigo === 0 || `Com os dados de verdade, o painel parou: ${r.erro.trim().split('\n')[0]}. Os testes não viram, porque usam uma cópia. O que mudou de lugar junto com o código?`
    })

    await ctx.item('Todo arquivo de src tem lugar no mapa', 'Preencha a tabela em "Mapa", no DIVISAO.md.', () => {
      if (!mapa.length) return false
      const sobra = mapa.find((l) => !Object.keys(grafo).some((a) => a === l.lugar || a.startsWith(`${l.lugar}/`)))
      if (sobra) return `O mapa fala de ${sobra.lugar}, e isso não existe na main.`
      const vazio = mapa.find((l) => !/\p{L}{3,}.*\s.*\p{L}{3,}/u.test(l.assunto) || !l.importa.length)
      if (vazio) return `A linha de ${vazio.lugar} está incompleta: diga o assunto em uma frase e de onde ela pode importar (escreva "nada" se for nada).`
      const orfao = Object.keys(grafo).find((a) => !dono(a))
      return orfao ? `${orfao} não está em nenhuma linha do mapa. Alguém que chega não saberia o que mora ali.` : true
    })

    await ctx.item('Os imports obedecem ao mapa, sem volta', 'Preencha o mapa antes.', () => {
      if (!mapa.length) return false
      if (Object.keys(grafo).length < 2) return 'A main ainda tem um arquivo só: não há quem importe quem.'
      for (const [arquivo, no] of Object.entries(grafo)) {
        if (no.quebrados.length) return `${arquivo} importa ${no.quebrados[0]}, que não existe.`
        for (const { alvo } of no.importa) {
          const [de, para] = [dono(arquivo), dono(alvo)]
          if (!de || !para || de === para) continue
          if (!de.importa.some((p) => p === para.lugar || para.lugar.startsWith(`${p}/`))) return `${arquivo} importa ${alvo}, e o seu mapa não deixa ${de.lugar} importar de ${para.lugar}. Ou o código está errado, ou o mapa está.`
        }
      }
      const setas = Object.fromEntries(mapa.map((l) => [l.lugar, mapa.filter((o) => o !== l && l.importa.some((p) => p === o.lugar || o.lugar.startsWith(`${p}/`))).map((o) => o.lugar)]))
      const ciclo = volta(setas)
      return ciclo ? `O mapa dá uma volta: ${ciclo.join(' -> ')}. Com volta, nenhum dos dois muda sem o outro.` : true
    })

    await ctx.item('A regra da nota roda sem arquivo e sem tela', '', () => {
      if (!regra || !tela) return 'Complete, no "Mapa", as linhas "A regra da nota mora em:" e "A tela da turma mora em:", com o caminho do arquivo.'
      if (!grafo[regra]) return `O DIVISAO.md diz que a regra mora em ${regra}, e esse arquivo não existe na main.`
      if (!grafo[tela]) return `O DIVISAO.md diz que a tela mora em ${tela}, e esse arquivo não existe na main.`
      if (dono(regra) && dono(regra) === dono(tela)) return 'No mapa, a regra e a tela estão na mesma linha, então nada diz qual pode importar qual. Dê uma linha para cada uma.'
      for (const a of alcance(grafo, regra)) {
        if (grafo[a].externos.some((e) => /^(node:)?fs/.test(e))) return `Para usar a regra, o computador precisa carregar ${a}, que lê arquivo. Quem chama a regra é que deve entregar os dados prontos.`
        if (/console\.|process\.|<(td|tr|table|html|p)\b/.test(grafo[a].codigo)) return `Para usar a regra, o computador carrega ${a}, que cuida de tela ou de terminal. A tela depende da regra; a regra não sabe que existe tela.`
      }
      return true
    })

    // Os pedidos, refeitos na estrutura nova.
    const corpo = (html) => html.match(/<tbody>[\s\S]*<\/tbody>/)?.[0] ?? ''
    const ANTES = 'Crie o ramo a partir da main dividida e faça o pedido nele, com commit. O pedido está no LEIA.md.'
    const temRamo = (ramo) => git.tentar('rev-parse', '-q', '--verify', `refs/heads/${ramo}`).codigo === 0
    const mexidos = (ramo) => git.ok('diff', '--name-only', `main...${ramo}`, '--', 'src').split('\n').filter(Boolean)
    const nasceuDaDivisao = (ramo) => git.ok('merge-base', 'main', ramo) !== git.ok('rev-parse', 'inicio')
    const fotoAna = fotografar(ctx, pastaCom('com-ana', comAna(original)))
    const fotoBia = fotografar(ctx, pastaCom('com-bia', comBia(original)), ['tela T1'])
    const fotoDois = fotografar(ctx, pastaCom('com-os-dois', comBia(comAna(original))), ['tela T1'])
    // A tela é conferida pelo corpo da tabela: o resto da página o aluno pode ter escrito de outro jeito.
    const certo = (foto, semTela, comTela) => {
      const nome = Object.keys(semTela).filter((n) => n !== 'tela T1' && n !== 'tela T3').find((n) => JSON.stringify(foto[n]) !== JSON.stringify(semTela[n]))
      if (nome) return `"${nome}" não dá o resultado esperado. Aparece: ${mostrar(foto[nome].mostrou)}`
      if (corpo(foto['tela T1'].mostrou) !== corpo(comTela['tela T1'].mostrou)) return 'A tabela da tela não ficou como o pedido. Releia o pedido no LEIA.md e compare linha por linha.'
      return true
    }

    await ctx.item('O pedido da Ana (Recuperação) foi feito no lugar da regra', ANTES, () => {
      if (!temRamo('pedido-ana') || !nasceuDaDivisao('pedido-ana')) return false
      const r = certo(fotografar(ctx, extrair('pedido-ana', 'pedido-ana')), fotoAna, fotoAna)
      if (r !== true) return r
      return mexidos('pedido-ana').includes(regra) || `O pedido funciona, mas não passou por ${regra ?? 'nenhum arquivo declarado'}, que o seu mapa diz ser o lugar da regra. Mexeu em: ${mexidos('pedido-ana').join(', ')}.`
    })

    await ctx.item('O pedido da Bia (azul e vírgula) ficou só na tela', ANTES, () => {
      if (!temRamo('pedido-bia') || !nasceuDaDivisao('pedido-bia')) return false
      const pasta = extrair('pedido-bia', 'pedido-bia')
      const foto = fotografar(ctx, pasta)
      const semVazia = { ...base, 'tela T2': foto['tela T2'] }
      const r = certo(foto, semVazia, fotoBia)
      if (r !== true) return `${r} A secretaria abre a planilha com ponto, e o certificado continua saindo para quem foi aprovado.`
      if (!foto['tela T1'].mostrou.includes('.azul')) return 'A linha usa a classe azul, e o estilo da página não tem .azul.'
      return !mexidos('pedido-bia').includes(regra) || `Para trocar cor e vírgula você precisou mexer em ${regra}. Se a aparência passa pela regra, as duas ainda moram juntas.`
    })

    await ctx.item('Os dois pedidos se juntam sem conflito', ANTES, () => {
      if (!temRamo('pedido-ana') || !temRamo('pedido-bia')) return false
      const r = git.tentar('merge-tree', '--write-tree', '--name-only', 'pedido-ana', 'pedido-bia')
      const [arvore, ...nomes] = r.saida.split('\n')
      if (r.codigo !== 0) return nomes[0] ? `Os dois ramos disputam ${nomes[0]}. Que assunto ficou dividido pela metade?` : `O Git não conseguiu simular a junção: ${r.erro.trim().split('\n')[0]}`
      const foto = fotografar(ctx, extrair(arvore, 'os-dois'))
      const juntos = certo(foto, { ...fotoAna, 'tela T2': foto['tela T2'] }, fotoDois)
      return juntos === true || `Juntou sem conflito, e o resultado não faz os dois pedidos. ${juntos}`
    })

    await ctx.item('A decisão está escrita', 'No DIVISAO.md, faltam "O que deixei junto, e por quê" e "O sinal que me faria dividir de novo".', () =>
      preenchida(secao(divisao, 'O que deixei junto')) && preenchida(secao(divisao, 'O sinal')))

    await ctx.item('O repositório-modelo tem src por assunto', '', () => {
      if (!fs.existsSync(ctx.modelo)) return 'Ainda não existe modelo/ na oficina (ela nasce na 1.1). Crie a pasta com um Git próprio e leve para modelo/src o que o LEIA.md pede.'
      const g = lerGrafo(ctx.modelo)
      const pastas = new Set(Object.keys(g).map((a) => a.split('/')).filter((p) => p.length > 2).map((p) => p[1]))
      if (pastas.size < 2) return 'Em modelo/src ainda não há pelo menos dois assuntos, cada um na sua pasta. Leve a regra da nota e quem a usa.'
      const quebrado = Object.entries(g).find(([, no]) => no.quebrados.length)
      if (quebrado) return `${quebrado[0]}, no modelo, importa ${quebrado[1].quebrados[0]}, que você não levou.`
      const ciclo = volta(Object.fromEntries(Object.entries(g).map(([a, no]) => [a, no.importa.map((i) => i.alvo)])))
      return ciclo ? `No modelo, os imports dão uma volta: ${ciclo.join(' -> ')}.` : true
    })

    await ctx.item('O guia tem a página pastas.md', 'Escreva guia/pastas.md com as três seções que o LEIA.md lista.', () => {
      const arq = path.join(ctx.guia, 'pastas.md')
      if (!fs.existsSync(arq)) return false
      const texto = fs.readFileSync(arq, 'utf8')
      const falta = ['Onde mora cada coisa', 'Quem importa quem', 'Quando dividir'].find((s) => !preenchida(secao(texto, s)))
      return falta ? `Em guia/pastas.md, a seção "${falta}" não existe ou está vazia.` : true
    })
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}
