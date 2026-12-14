// 1.3 Limpar os nomes, as regras repetidas e o código morto do painel da Farol.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { alcance, lerGrafo, preenchida, secao, semComentarios, tabela } from '../1.2/grafo.mjs'

export const titulo = 'Nomes, regra repetida e código morto'

// ---- O histórico: cada passo diz como desfazer a mudança dele ----

const ler = (pasta, arq) => fs.readFileSync(path.join(pasta, arq), 'utf8')
const trocarEm = (pasta, arq, ...pares) => {
  let codigo = ler(pasta, arq)
  for (const [de, para] of pares) {
    if (!codigo.includes(de)) throw new Error(`o material do laboratório mudou e não achei em ${arq}: ${de}`)
    codigo = codigo.replace(de, () => para)
  }
  fs.writeFileSync(path.join(pasta, arq), codigo)
}
const guardar = (pasta, ...arquivos) => {
  const antes = arquivos.map((a) => [a, ler(pasta, a)])
  for (const a of arquivos) fs.rmSync(path.join(pasta, a))
  return () => antes.forEach(([a, texto]) => { fs.mkdirSync(path.dirname(path.join(pasta, a)), { recursive: true }); fs.writeFileSync(path.join(pasta, a), texto) })
}
const CASO_RANKING = "    case 'ranking':\n      return rankingDaClasse(dados, a).join('\\n')\n"
const IMPORTA_TELA = "import { telaDoBoletim } from './tela.ts'\n"

export async function preparar(ctx) {
  ctx.copiar('painel', 'painel')
  ctx.copiar('LEIA.md', 'LEIA.md')
  ctx.copiar('LIMPEZA.md', 'LIMPEZA.md')
  ctx.escrever('painel/.gitignore', 'node_modules/\n*.novo\n')
  const p = path.join(ctx.destino, 'painel')
  const git = ctx.git('painel')
  git.iniciar()

  const testes = guardar(p, 'testes/painel.test.ts')
  const glossario = guardar(p, 'docs/glossario.md')
  const ranking = guardar(p, 'src/ranking.ts')
  const secretaria = guardar(p, 'src/secretaria.ts', 'scripts/fechar-mes.mjs')
  trocarEm(p, 'src/avisos.ts', ['hoje) > 7', 'hoje) > 14'])
  trocarEm(p, 'src/boletim.ts', ['percentual >= 80', 'percentual >= 75'])
  trocarEm(p, 'src/certificado.ts', ['percentual >= 80', 'percentual >= 75'])
  const commit = (autor, quando, mensagem) => git.commitar(mensagem, { autor, quando })

  commit('ana', '2026-09-21T10:00:00-03:00', 'Painel dividido por assunto')
  secretaria()
  commit('caio', '2026-09-30T18:20:00-03:00', 'Planilha de fechamento do mês, que a Bia roda à mão')
  ranking()
  trocarEm(p, 'src/painel.ts', [IMPORTA_TELA, `import { rankingDaClasse } from './ranking.ts'\n${IMPORTA_TELA}`], ['    default:\n', `${CASO_RANKING}    default:\n`])
  commit('teo', '2026-10-05T14:10:00-03:00', 'Ranking da turma, para a campanha de outubro')
  trocarEm(p, 'src/avisos.ts', ['hoje) > 14', 'hoje) > 7'])
  commit('teo', '2026-10-13T09:30:00-03:00', 'Lembrete sai depois de 7 dias')
  trocarEm(p, 'src/boletim.ts', ['percentual >= 75', 'percentual >= 80'])
  trocarEm(p, 'src/certificado.ts', ['percentual >= 75', 'percentual >= 80'])
  commit('ana', '2026-10-19T11:40:00-03:00', 'Aula conta como concluída com 80%, e não mais com 75%. Combinado com a Bia')
  trocarEm(p, 'src/painel.ts', [`import { rankingDaClasse } from './ranking.ts'\n`, ''], [CASO_RANKING, ''])
  commit('teo', '2026-11-02T10:00:00-03:00', 'A campanha acabou: tira o ranking do menu')
  testes()
  commit('caio', '2026-11-03T16:00:00-03:00', 'Testes do painel')
  git.ok('tag', 'inicio')
  glossario() // fica sem commit: é o aluno quem preenche e põe no repositório
}

// ---- Conferência ----

const FOLHA = {
  alunos: [['a1', 'Noé Vaz'], ['a2', 'Ígor Vale'], ['a3', 'Bruna Sá'], ['a4', 'Cléo Dias'], ['a5', 'Zeca Luz']].map(([id, nome]) => ({ id, nome, email: `${id}@exemplo.test` })),
  cursos: [{ id: 'c1', titulo: 'Som e Voz', horas: 8, aulas: ['l1', 'l2', 'l3'].map((id) => ({ id, titulo: `Capítulo ${id}` })), atividades: [{ id: 't1', titulo: 'A', publicada_em: '2026-02-12' }, { id: 't2', titulo: 'B', publicada_em: '2026-02-16' }] }],
  turmas: [{ id: 'T1', nome: 'Manhã', curso_id: 'c1', inicio: '2026-02-01' }, { id: 'T2', nome: 'Vazia', curso_id: 'c1', inicio: '2026-02-01' }],
  matriculas: ['a1', 'a2', 'a3', 'a4'].map((aluno_id, i) => ({ id: `m${i + 1}`, aluno_id, turma_id: 'T1' })),
  // Percentuais em volta de 75, 80 e 90; última visita a 3, 4, 7, 8 dias do dia da conferência (2026-02-20).
  progresso: [
    ['m1', 'l1', 95, '2026-02-05'], ['m1', 'l2', 90, '2026-02-06'], ['m1', 'l3', 100, '2026-02-12'],
    ['m2', 'l1', 80, '2026-02-05'], ['m2', 'l2', 89, '2026-02-06'], ['m2', 'l3', 91, '2026-02-12'],
    ['m3', 'l1', 100, '2026-02-05'], ['m3', 'l2', 79, '2026-02-06'], ['m3', 'l3', 75, '2026-02-12'],
    ['m4', 'l1', 74, '2026-02-16'],
  ].map(([matricula_id, aula_id, percentual, vista_em]) => ({ matricula_id, aula_id, percentual, vista_em })),
  entregas: [['m1', 't1'], ['m1', 't2'], ['m2', 't1'], ['m2', 't2'], ['m3', 't1']].map(([matricula_id, atividade_id]) => ({ matricula_id, atividade_id, entregue_em: '2026-02-17' })),
}
const EVENTOS = [
  { user_id: 'a4', class_id: 'T1', lesson_id: 'l1', percent: 85, sent_at: '2026-02-18T10:00:00Z' },
  { user_id: 'a4', class_id: 'T1', lesson_id: 'l1', percent: 30, sent_at: '2026-02-17T10:00:00Z' },
  { user_id: 'a4', class_id: 'T1', lesson_id: 'l2', percent: 12, sent_at: '2026-02-19T10:00:00Z' },
  { user_id: 'a9', class_id: 'T1', lesson_id: 'l2', percent: 12, sent_at: '2026-02-19T10:00:00Z' },
]
const COMANDOS = {
  'boletim T1': ['src/painel.ts', 'boletim', 'T1', '2026-02-20'],
  'boletim T2': ['src/painel.ts', 'boletim', 'T2', '2026-02-20'],
  'avisos T1 (dia 17)': ['src/painel.ts', 'avisos', 'T1', '2026-02-17'],
  'avisos T1 (dia 20)': ['src/painel.ts', 'avisos', 'T1', '2026-02-20'],
  'certificado a1': ['src/painel.ts', 'certificado', 'a1', 'T1'],
  'certificado a2': ['src/painel.ts', 'certificado', 'a2', 'T1'],
  'certificado a3': ['src/painel.ts', 'certificado', 'a3', 'T1'],
  'registrar eventos.json': ['src/painel.ts', 'registrar', 'eventos.json'],
  'scripts/fechar-mes.mjs': ['scripts/fechar-mes.mjs', 'T1', '2026-02-20'],
}

// Os três conceitos que têm mais de um nome no material. O banco (dados/farol.json) já usa o primeiro de cada lista.
const CONCEITOS = { aluno: ['aluno', 'estudante', 'usuario'], turma: ['turma', 'classe'], aula: ['aula', 'licao'] }
const DE_FORA = ['user', 'lesson']

const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '')
const singular = (p) => p.replace(/oes$/, 'ao').replace(/s$/, '')
// "licoesConcluidas", "LinhaDoBoletim" e "aluno_id" viram palavras soltas, minúsculas, no singular e sem acento.
const palavras = (texto) => semAcento(texto).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(singular)
// A coluna "Não usar" de uma linha do glossário, um nome por vez: "lição que falta" são três palavras seguidas, e não
// três nomes proibidos. O que vier entre parênteses é explicação.
const evitar = (linha) => (linha[3] ?? '').replace(/\([^)]*\)/g, ' ').split(/[,;/`]|\s(?:e|ou)\s/).map(palavras).filter((n) => n.length)
// Os nomes que o glossário proíbe e que aparecem entre estas palavras, seguidas e na ordem.
const proibidoEm = (linha, tem) => evitar(linha)
  .filter((n) => (n.length === 1 ? n[0].length > 2 && !palavras(`${linha[0]} ${linha[2]}`).includes(n[0]) : n.join(' ') !== palavras(linha[2]).join(' ')))
  .find((n) => tem.some((_, i) => n.every((p, j) => tem[i + j] === p)))?.join(' ')
// Trocar "Estudante" por "Aluno" na tela é o que a aula pede, então a comparação não distingue os dois.
const mesmoNome = (texto) => Object.entries(CONCEITOS).reduce((t, [para, nomes]) => nomes.reduce((x, n) => x.replaceAll(n, para), t), semAcento(texto).toLowerCase().replaceAll('licoes', 'licao').replace(/\b(alunos|estudantes|usuarios|turmas|classes|aulas)\b/g, (p) => p.slice(0, -1)))

function fotografar(ctx, pasta, quais = Object.keys(COMANDOS)) {
  const dados = path.join(pasta, 'dados-da-conferencia.json')
  fs.writeFileSync(path.join(pasta, 'eventos.json'), JSON.stringify(EVENTOS))
  return Object.fromEntries(quais.map((nome) => {
    fs.writeFileSync(dados, JSON.stringify(FOLHA))
    const r = ctx.node(COMANDOS[nome], { cwd: pasta, env: { FAROL_DADOS: dados, NODE_NO_WARNINGS: '1' } })
    const mostrou = (r.saida + r.erro).replaceAll('\r', '').trim()
    return [nome, { mostrou, compara: JSON.stringify([mesmoNome(mostrou), r.codigo, JSON.parse(fs.readFileSync(dados, 'utf8'))]) }]
  }))
}
const primeiraDiferenca = (certo, achado) => {
  const nome = Object.keys(certo).find((n) => certo[n].compara !== achado[n].compara)
  if (!nome) return null
  const [a, b] = [certo[nome].mostrou.split('\n'), achado[nome].mostrou.split('\n')]
  const erro = b.find((l) => /Error\b/.test(l))
  const i = a.findIndex((l, n) => mesmoNome(l) !== mesmoNome(b[n] ?? ''))
  return { nome, linha: (erro ?? b[Math.max(i, 0)] ?? '(nada)').trim().slice(0, 160) }
}

export async function conferir(ctx) {
  const git = ctx.git('painel')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'codebase-1-3-'))
  try {
    const extrair = (ref, nome, ...mudancas) => {
      const p = path.join(tmp, nome)
      for (const arq of git.ok('ls-tree', '-r', '--name-only', '-z', ref).split('\0').filter((a) => a && !a.startsWith('dados/'))) {
        fs.mkdirSync(path.dirname(path.join(p, arq)), { recursive: true })
        fs.writeFileSync(path.join(p, arq), git.tentar('show', `${ref}:${arq}`).saida)
      }
      for (const m of mudancas) trocarEm(p, ...m)
      return p
    }
    const CORRIGE = ['src/avisos.ts', ['percentual >= 75', 'percentual >= 80']]
    const certo = fotografar(ctx, extrair('inicio', 'certo', CORRIGE))
    const main = extrair('main', 'main')
    const limpeza = ctx.ler('LIMPEZA.md')
    const glossario = git.tentar('show', 'main:docs/glossario.md').saida
    const grafo = lerGrafo(main, 'src', 'scripts')
    const doSrc = Object.keys(grafo).filter((a) => a.startsWith('src/'))
    const intocada = git.ok('rev-parse', 'main') === git.ok('rev-parse', 'inicio')
    const INTOCADA = 'A main ainda está como você recebeu.'
    const fronteira = secao(glossario, 'Fronteira')?.match(/traduzidos em:[ \t]*`?([^\s`]+)/i)?.[1]?.replace(/^\.\//, '')

    await ctx.item('Você previu antes de mexer', 'Responda às três perguntas em "Minha previsão", no LIMPEZA.md.', () => preenchida(secao(limpeza, 'Minha previsão')))

    await ctx.item('Os avisos passaram a concordar com o boletim', '', () => {
      if (git.tentar('status', '--porcelain', '--', 'src', 'scripts').saida.trim()) return 'Há mudança sem commit em src/ ou scripts/. A conferência olha o que está commitado.'
      const d = primeiraDiferenca({ 'avisos T1 (dia 20)': certo['avisos T1 (dia 20)'] }, fotografar(ctx, main, ['avisos T1 (dia 20)']))
      return d ? `Ainda há aluno com aula pela metade no boletim e nenhuma aula pendente nos avisos, ou o contrário. Qual número vale? O histórico conta quem mudou, quando e com quem combinou: git log -S "80" -- src` : true
    })

    await ctx.item('Fora isso, o painel faz o que fazia', '', () => {
      if (intocada) return INTOCADA
      const semAvisos = Object.fromEntries(Object.entries(certo).filter(([n]) => !n.startsWith('avisos')))
      const d = primeiraDiferenca(semAvisos, fotografar(ctx, main, Object.keys(semAvisos)))
      if (!d) return true
      if (d.nome.startsWith('scripts/')) return `O fechamento do mês, que a Bia roda à mão, parou de funcionar: ${d.linha}. Nem tudo que está em uso é chamado de dentro de src/.`
      return `"${d.nome}" mudou de resultado. Aparece agora: ${d.linha}`
    })

    await ctx.item('O glossário está no repositório e preenchido', '', () => {
      if (!glossario) return 'Preencha painel/docs/glossario.md e faça o commit na main.'
      const linhas = tabela(glossario).filter((l) => l.some(Boolean))
      if (linhas.length < Object.keys(CONCEITOS).length) return `O painel chama pelo menos ${Object.keys(CONCEITOS).length} coisas por mais de um nome, e o glossário tem ${linhas.length} linha(s) preenchida(s).`
      const ruim = linhas.find((l) => l.length < 4 || l.slice(0, 4).some((c) => !c) || l[1].split(/\s+/).length < 4)
      if (ruim) return `A linha de "${ruim[0] || '(sem termo)'}" está incompleta: termo, o que é em uma frase, o nome no código e o que não usar.`
      if (!fronteira) return 'Na seção "Fronteira", diga em que arquivo os nomes do motor viram os nossos.'
      return grafo[fronteira] ? true : `A fronteira aponta para ${fronteira}, que não existe na main.`
    })

    await ctx.item('Cada coisa tem um nome só, do código à tela', '', () => {
      if (intocada) return INTOCADA
      const linhas = tabela(glossario)
      const textos = Object.fromEntries(Object.keys(grafo).map((a) => [a, palavras(`${a} ${semComentarios(grafo[a].codigo)}`)]))
      const usadas = {}
      for (const a of Object.keys(grafo)) for (const p of textos[a]) (usadas[p] ??= new Set()).add(a)
      for (const nomes of Object.values(CONCEITOS)) {
        const ficaram = nomes.filter((n) => usadas[n])
        if (ficaram.length > 1) {
          const raro = ficaram.sort((x, y) => usadas[x].size - usadas[y].size)[0]
          return `O mesmo conceito ainda aparece como ${ficaram.join(' e ')}. Um dos lugares: ${[...usadas[raro]][0]}.`
        }
        const linha = linhas.find((l) => palavras(l[2] ?? '').includes(ficaram[0]))
        if (!linha) return `O código diz "${ficaram[0]}", e nenhuma linha do glossário tem esse nome em "No código".`
        const proibidos = evitar(linha).flat()
        const esquecido = nomes.find((n) => n !== ficaram[0] && !proibidos.includes(n))
        if (esquecido) return `A linha de "${linha[0]}" não diz que "${esquecido}" saiu de uso. Sem isso, ele volta.`
      }
      for (const l of linhas) for (const a of Object.keys(textos)) {
        const proibido = a !== fronteira && proibidoEm(l, textos[a])
        if (proibido) return `O glossário manda não usar "${proibido}", e ele está em ${a}.`
      }
      const vazou = DE_FORA.map((p) => [p, [...(usadas[p] ?? [])].find((a) => a !== fronteira)]).find(([, a]) => a)
      return vazou ? `"${vazou[0]}" é nome do motor e aparece em ${vazou[1]}, fora da fronteira.` : true
    })

    await ctx.item('Nada morto ficou para trás', '', () => {
      if (intocada) return INTOCADA
      const vivos = new Set(['src/painel.ts', ...Object.keys(grafo).filter((a) => a.startsWith('scripts/'))].flatMap((a) => [...alcance(grafo, a)]))
      for (const a of Object.keys(grafo)) for (const i of grafo[a].importa) if (vivos.has(a)) vivos.add(i.alvo)
      const solto = doSrc.find((a) => !vivos.has(a))
      if (solto) return `Ninguém chega a ${solto} a partir do painel nem dos scripts.`
      const codigo = Object.fromEntries(Object.keys(grafo).map((a) => [a, semComentarios(grafo[a].codigo)]))
      const tudo = Object.values(codigo).join('\n')
      for (const a of doSrc) for (const [, nome] of codigo[a].matchAll(/(?:^|\n)\s*(?:export\s+)?(?:async\s+)?(?:function|const)\s+(\w+)/g)) {
        if ((tudo.match(new RegExp(`\\b${nome}\\b`, 'g')) ?? []).length < 2) return `${nome}, em ${a}, é definido e nunca usado.`
      }
      const comentado = doSrc.find((a) => /^\s*\/\/\s*(const |let |if \(|for \(|return |export |import |function )/m.test(grafo[a].codigo))
      return comentado ? `Há código antigo em comentário em ${comentado}. O Git guarda a versão velha.` : true
    })

    const ANTES = 'Crie o ramo a partir da main limpa e faça o pedido nele, com commit. O pedido está no LEIA.md.'
    const pedido = (ramo, mudancas, porque) => () => {
      if (git.tentar('rev-parse', '-q', '--verify', `refs/heads/${ramo}`).codigo !== 0 || git.ok('merge-base', 'main', ramo) === git.ok('rev-parse', 'inicio')) return false
      const d = primeiraDiferenca(fotografar(ctx, extrair('inicio', `certo-${ramo}`, CORRIGE, ...mudancas)), fotografar(ctx, extrair(ramo, ramo)))
      if (d) return `"${d.nome}" não dá o resultado do pedido. Aparece: ${d.linha}. ${porque}`
      const mexidos = git.ok('diff', '--name-only', `main...${ramo}`, '--', 'src', 'scripts').split('\n').filter(Boolean)
      return mexidos.length === 1 || `O pedido funciona, e custou mexer em ${mexidos.length} arquivos: ${mexidos.join(', ')}. Uma regra, um lugar: volte à main e junte o que faltou.`
    }
    await ctx.item('Aula concluída com 90%: muda em um arquivo só', ANTES, pedido('pedido-concluida', [
      ['src/boletim.ts', ['percentual >= 80', 'percentual >= 90']], ['src/certificado.ts', ['percentual >= 80', 'percentual >= 90']], ['src/avisos.ts', ['percentual >= 80', 'percentual >= 90']],
    ], 'O boletim, os avisos e o certificado têm de dizer a mesma coisa.'))
    await ctx.item('Lembrete com 3 dias: muda um arquivo e não mexe no prazo', ANTES, pedido('pedido-lembrete', [
      ['src/avisos.ts', ['hoje) > 7', 'hoje) > 3']],
    ], 'O prazo de entrega continua em 7 dias. Os dois números eram iguais por acaso?'))

    await ctx.item('As decisões estão escritas', '', () => {
      const linhas = tabela(secao(limpeza, 'Repetições')).filter((l) => l.some(Boolean))
      const completa = (l) => l.length >= 4 && l.slice(0, 4).every(Boolean) && l[3].split(/\s+/).length >= 4
      if (!linhas.some((l) => completa(l) && /^sim/i.test(l[2])) || !linhas.some((l) => completa(l) && /^n[ãa]o/i.test(l[2]))) return 'Em "Repetições", registre pelo menos uma que muda pelo mesmo motivo (sim) e uma que não (não), com o que você fez e por quê.'
      const falta = ['Código morto', 'O que deixei para depois'].find((s) => !preenchida(secao(limpeza, s)))
      return falta ? `No LIMPEZA.md, a seção "${falta}" está vazia.` : true
    })

    const guia = path.join(ctx.guia, 'nomes.md')
    const doGuia = fs.existsSync(guia) ? fs.readFileSync(guia, 'utf8') : null
    const termos = tabela(secao(doGuia, 'Glossário')).filter((l) => l.length >= 4 && l.slice(0, 4).every(Boolean))
    await ctx.item('O guia tem a página nomes.md', 'Escreva guia/nomes.md com as três seções que o LEIA.md lista.', () => {
      if (!doGuia) return false
      if (termos.length < 3) return `O glossário do guia tem ${termos.length} termo(s) completo(s). Comece com os três que mais confundem no seu projeto.`
      const falta = ['Repetição', 'Comentário e código morto'].find((s) => !preenchida(secao(doGuia, s)))
      return falta ? `Em guia/nomes.md, a seção "${falta}" não existe ou está vazia.` : true
    })
    await ctx.item('O código do modelo usa os nomes do guia', '', () => {
      const g = lerGrafo(ctx.modelo)
      if (!Object.keys(g).length) return 'Ainda não há código em modelo/src. Leve para lá a regra de aula concluída e quem a usa, com os nomes do seu glossário.'
      if (!termos.length) return 'Preencha antes o glossário de guia/nomes.md: é ele que diz quais nomes valem.'
      for (const [a, no] of Object.entries(g)) {
        const tem = palavras(`${a} ${semComentarios(no.codigo)}`)
        for (const l of termos) {
          const proibido = proibidoEm(l, tem)
          if (proibido) return `modelo/${a} usa "${proibido}", e o guia manda dizer "${l[2].replaceAll('`', '')}".`
        }
      }
      return termos.some((l) => palavras(l[2]).some((p) => Object.values(g).some((no) => palavras(semComentarios(no.codigo)).includes(p)))) || 'Nenhum nome do glossário aparece no código do modelo. O exemplo do modelo é da Farol: se o seu projeto é de outro assunto, acrescente ao glossário as palavras que esse código usa.'
    })
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}
