import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Parar, portaAberta } from '../../kit.mjs'

export const titulo = 'Sistema herdado: avaliar e sanear'

const MATERIAL = path.join(import.meta.dirname, 'material')
const ORIGINAL = path.join(MATERIAL, 'prontinho')

// ---------------------------------------------------------------- o histórico do sistema herdado

// Do commit mais novo para o mais velho: como cada arquivo era antes dele. null: ainda não existia. [novo, antigo]: a troca.
const COMMITS = [
  ['caio', '2026-11-24', 'Versão 1.4.0', { 'package.json': [['"1.4.0"', '"1.3.0"']] }],
  ['caio', '2026-11-10', 'README para quem for assumir', { 'README.md': () => '# Prontinho\n\nAgenda para clínicas.\n' }],
  ['teo', '2026-10-27', 'Aviso de segunda não vale para o Espaço Movimento', { 'src/lembretes.mjs': [["=== 'segunda' && clinica !== 3)", "=== 'segunda')"]] }],
  ['bia', '2026-10-13', 'Segunda-feira: pedir para avisar até sábado', {
    'src/lembretes.mjs': [["    if (s(l.inicio) === 'segunda') t = t + TEXTOS.segunda\n", '']],
    'src/textos.mjs': [["  segunda: ' Se precisar desmarcar, avise até sábado.',\n", '']],
  }],
  ['teo', '2026-09-29', 'Retorno do Espaço Movimento usa o texto de retorno', { 'src/lembretes.mjs': [["      if (l.tipo !== 'retorno') t = TEXTOS.curto\n", '      t = TEXTOS.curto\n']] }],
  ['caio', '2026-09-15', 'Texto próprio para retorno', {
    'src/lembretes.mjs': [["    if (l.tipo === 'retorno') t = TEXTOS.retorno\n", '']],
    'src/textos.mjs': [["  retorno: 'Oi, {nome}! Seu retorno com {profissional} é {dia} às {hora}. Responda SIM para confirmar.',\n", '']],
  }],
  ['bia', '2026-09-01', 'Paciente que pediu para não receber lembrete', {
    'src/lembretes.mjs': [['    if (l.sem_lembrete) continue\n', ''], [', p.sem_lembrete\n', '\n']],
    'banco/005_sem_lembrete.sql': null,
  }],
  ['teo', '2026-08-18', 'Telefone incompleto derrubava o envio de todos', { 'src/lembretes.mjs': [['    if (tel.length < 12) continue\n', '']] }],
  ['teo', '2026-08-04', 'Telefone sem o 55 não chegava', { 'src/lembretes.mjs': [["    if (tel.length === 10 || tel.length === 11) tel = '55' + tel\n", ''], ['    let tel =', '    const tel =']] }],
  ['bia', '2026-07-21', 'Aviso de jejum também na Vila Nova', { 'src/lembretes.mjs': [["      t = TEXTOS.formal\n      if (l.tipo === 'exame') t = t + TEXTOS.jejum\n", '      t = TEXTOS.formal\n']] }],
  ['caio', '2026-07-07', 'Compra de créditos pelo provedor de pagamento', {
    'src/pagamentos.mjs': null,
    'banco/004_pagamentos.sql': null,
    'src/creditos.mjs': [["\nexport async function somarCreditos(banco, clinica, quantos) {\n  const saldo = await lerSaldo(banco, clinica)\n  await banco.query('update creditos set saldo = $2 where clinica_id = $1', [clinica, saldo + quantos])\n}\n", '']],
    'app.mjs': [["import { receberPagamento } from './src/pagamentos.mjs'\n", ''], ["  if (rota === 'POST /webhooks/pagamento') return receberPagamento(corpo, req.headers['x-assinatura'])\n\n", '']],
  }],
  ['bia', '2026-06-23', 'Avisar do jejum quando for exame', {
    'src/lembretes.mjs': [["    } else {\n      if (l.tipo === 'exame') t = t + TEXTOS.jejum\n    }\n", '    }\n'], ['c.profissional, c.tipo, p.nome', 'c.profissional, p.nome']],
    'src/textos.mjs': [["  jejum: ' Venha em jejum de 8 horas.',\n", '']],
  }],
  ['teo', '2026-06-09', 'Espaço Movimento: onde estacionar', {
    'src/lembretes.mjs': [['      t = t + TEXTOS.estacionamento\n', '']],
    'src/textos.mjs': [["  estacionamento: ' O estacionamento fica na rua de trás.',\n", '']],
  }],
  ['teo', '2026-05-26', 'Espaço Movimento pediu um texto curto', {
    'src/lembretes.mjs': [['    } else if (clinica === 3) {\n      t = TEXTOS.curto\n    }\n', '    }\n']],
    'src/textos.mjs': [["  curto: '{nome}, consulta {dia} às {hora}. Confirma?',\n", '']],
  }],
  ['bia', '2026-05-05', 'Vila Nova quer o nome completo', { 'src/lembretes.mjs': [["    let nome = l.nome.split(' ')[0]\n    if (clinica === 2) nome = l.nome\n", "    const nome = l.nome.split(' ')[0]\n"]] }],
  ['bia', '2026-04-22', 'Texto formal para a Vila Nova', {
    'src/lembretes.mjs': [['    if (clinica === 2) {\n      t = TEXTOS.formal\n    }\n', '']],
    'src/textos.mjs': [["  formal: 'Prezado(a) {nome}, confirmamos sua consulta {dia}, às {hora}, com {profissional}.',\n", '']],
  }],
  ['caio', '2026-04-07', 'Resumo da consulta com IA e créditos', {
    'src/resumo.mjs': null,
    'src/creditos.mjs': null,
    'banco/003_creditos.sql': null,
    'app.mjs': [
      ["import { verSaldo } from './src/creditos.mjs'\n", ''], ["import { criarResumo, verResumo } from './src/resumo.mjs'\n", ''],
      ["  if (rota === 'GET /creditos') return verSaldo(clinica)\n", ''], ["  if (rota === 'POST /resumos') return criarResumo(clinica, JSON.parse(corpo).consulta_id)\n", ''],
      ["  if (req.method === 'GET' && url.pathname.startsWith('/resumos/')) return verResumo(clinica, Number(url.pathname.split('/')[2]))\n", ''],
    ],
  }],
  ['caio', '2026-03-24', 'Cadastro de pacientes, painel e lembrete por WhatsApp', {
    'banco/002_pacientes.sql': null, 'src/lembretes.mjs': null, 'src/textos.mjs': null, 'src/datas.mjs': null, 'painel/index.html': null, 'painel/painel.js': null,
    'src/agenda.mjs': [
      ['c.profissional, p.nome as paciente\n         from consultas c join pacientes p on p.id = c.paciente_id\n', 'c.profissional, c.paciente_id\n         from consultas c\n'],
      ["       select $1, p.id, $3, $4, $4::timestamptz + interval '30 minutes' from pacientes p where p.id = $2 and p.clinica_id = $1\n", "       values ($1, $2, $3, $4, $4::timestamptz + interval '30 minutes')\n"],
      ["    if (!rows.length) throw Object.assign(new Error('paciente não encontrado'), { status: 404 })\n", ''],
    ],
    'app.mjs': [["import { lembretesDoDia } from './src/lembretes.mjs'\n", ''], ["  if (rota === 'GET /lembretes') return lembretesDoDia(clinica, url.searchParams.get('dia'))\n", ''], [/const TELAS = .*\n/.source, 'const TELAS = {}\n', true]],
  }],
  ['caio', '2026-03-20', 'Backup do banco', { 'backups/prontinho-2026-03-20.sql': null }],
  ['caio', '2026-03-17', 'Tira o .env do repositório', { '.env': () => 'BANCO_URL=postgres://localhost/prontinho\nCHAVE_DO_MODELO=chave-de-mentira-do-laboratorio-8-5\n', '.gitignore': [['.env\n', '']] }],
  ['caio', '2026-03-10', 'Chave do modelo', { '.env': null }],
  ['caio', '2026-03-03', 'Primeira versão: agenda', null],
]

const listar = (pasta, sub = '') => fs.readdirSync(path.join(pasta, sub), { withFileTypes: true })
  .flatMap((d) => (d.isDirectory() ? listar(pasta, path.posix.join(sub, d.name)) : [path.posix.join(sub, d.name)]))
const lerLf = (arq) => fs.readFileSync(arq, 'utf8').replaceAll('\r\n', '\n')

function historico() {
  // No kit o arquivo se chama gitignore, para não valer aqui dentro.
  let atual = Object.fromEntries(listar(ORIGINAL).map((a) => [a === 'gitignore' ? '.gitignore' : a, lerLf(path.join(ORIGINAL, a))]))
  const versoes = []
  for (const [autor, dia, mensagem, mudancas] of COMMITS) {
    versoes.unshift({ autor, dia, mensagem, arquivos: atual })
    const antes = { ...atual }
    for (const [arq, m] of Object.entries(mudancas ?? {})) {
      if (m === null) { delete antes[arq]; continue }
      if (typeof m === 'function') { antes[arq] = m(); continue }
      for (const [novo, antigo, padrao] of m) {
        const depois = padrao ? antes[arq].replace(new RegExp(novo), antigo) : antes[arq].replace(novo, antigo)
        if (depois === antes[arq]) throw new Error(`histórico do 8.5: não achei em ${arq} o trecho de "${mensagem}"`)
        antes[arq] = depois
      }
    }
    atual = antes
  }
  return versoes
}

export function preparar(ctx) {
  ctx.copiar('material/LEIA.md', 'LEIA.md')
  ctx.copiar('material/ferramentas', 'ferramentas')
  fs.mkdirSync(path.join(ctx.destino, 'prontinho'), { recursive: true })
  const git = ctx.git('prontinho')
  git.iniciar()
  let antes = {}
  for (const v of historico()) {
    for (const arq of Object.keys(antes)) if (!(arq in v.arquivos)) fs.rmSync(path.join(ctx.destino, 'prontinho', arq))
    for (const [arq, texto] of Object.entries(v.arquivos)) if (antes[arq] !== texto) ctx.escrever(`prontinho/${arq}`, texto)
    git.commitar(v.mensagem, { autor: v.autor, quando: `${v.dia}T10:00:00-03:00` })
    antes = v.arquivos
  }
  git.ok('tag', 'inicio')
  const modelo = fs.readFileSync(path.join(MATERIAL, 'herdado.md'), 'utf8')
  const relatorio = path.join(ctx.caderno, 'casos', 'herdado.md')
  fs.mkdirSync(path.dirname(relatorio), { recursive: true })
  if (!fs.existsSync(relatorio)) fs.writeFileSync(relatorio, modelo)
}

// ---------------------------------------------------------------- a conferência

const PILARES = ['segurança', 'confiabilidade', 'custo', 'desempenho', 'operação']
const semAcento = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const palavras = (t) => (t.replace(/<[^>]*>/g, ' ').match(/[\p{L}\p{N}]{2,}/gu) ?? []).length

function lerRelatorio(arquivo) {
  let texto
  try { texto = lerLf(arquivo) } catch { return null }
  texto = texto.replace(/<!--[\s\S]*?-->/g, '')
  const secoes = {}
  let atual = null
  for (const linha of texto.split('\n')) {
    const t = /^(#{2,3})\s+(.+?)\s*$/.exec(linha)
    if (t) secoes[atual = semAcento(t[2])] = ''
    else if (atual) secoes[atual] += `${linha}\n`
  }
  const linhas = (secoes.riscos ?? '').split('\n').filter((l) => l.trim().startsWith('|')).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
    .filter((c) => !/^:?-+:?$/.test(c[0]) && semAcento(c[0]) !== 'risco')
    .map(([risco = '', onde = '', pilar = '', severidade = '', esforco = '', prazo = '', situacao = '']) => ({ risco, onde, pilar, severidade, esforco, prazo, situacao }))
    .filter((l) => palavras(Object.values(l).join(' ')) > 0)
  return { secoes, linhas }
}

function defeitoDaLinha(l) {
  const falta = []
  if (palavras(l.risco) < 4) falta.push('diga em uma frase o que pode acontecer e com quem')
  if (!l.onde || /<|>/.test(l.onde)) falta.push('falta onde está (arquivo ou tabela)')
  if (!PILARES.some((p) => semAcento(l.pilar).includes(semAcento(p)))) falta.push(`o pilar é um destes: ${PILARES.join(', ')}`)
  if (!/^(alta|media|baixa)$/.test(semAcento(l.severidade))) falta.push('severidade: alta, média ou baixa')
  if (!/^[pmg]$/i.test(l.esforco)) falta.push('esforço: P, M ou G')
  if (!/^(30|60|90|nao mexer)$/.test(semAcento(l.prazo))) falta.push('prazo: 30, 60, 90 ou não mexer')
  if (!/^(plano|feito)$/.test(semAcento(l.situacao))) falta.push('situação: plano ou feito')
  return falta[0]
}

// O primeiro arquivo citado na linha diz qual prova o conserto tem de aguentar.
const PROVAS = [
  ['vizinhos', /pacientes|painel/i], ['corrida', /creditos\.mjs|\bcreditos\b/i], ['repetido', /pagamentos/i], ['demora', /resumo/i], ['conexoes', /banco\.mjs/i],
]

export async function conferir(ctx) {
  const { item } = ctx
  for (const porta of [4850, 4851, 4852, 4859]) if (await portaAberta(porta)) throw new Parar(`a porta ${porta} está em uso. Feche o Prontinho que ficou aberto (Ctrl+C na janela do subir.mjs) e rode de novo`)
  const repo = path.join(ctx.destino, 'prontinho')
  const { subirTudo } = await import('./material/ferramentas/ambiente.mjs')
  const sondas = await import('./material/ferramentas/sondas.mjs')
  const { iniciarPostgres } = await ctx.apoio('postgres')
  const { iniciarLlmFalso } = await ctx.apoio('llm-falso')
  const relatorio = path.join(ctx.caderno, 'casos', 'herdado.md')
  const r = lerRelatorio(relatorio)
  const mapeada = Boolean(r) && r.linhas.filter((l) => !defeitoDaLinha(l)).length >= 5
  const feitas = new Set((r?.linhas ?? []).filter((l) => semAcento(l.situacao) === 'feito').flatMap((l) => {
    const [p] = PROVAS.map(([nome, onde]) => [nome, l.onde.search(onde)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])
    return p ? [p[0]] : []
  }))

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'herdado-8-5-'))
  const montar = (pasta) => subirTudo({ repo: pasta, originais: path.join(ORIGINAL, 'banco'), pasta: path.join(tmp, 'pg'), iniciarPostgres, iniciarLlmFalso })
  let amb = null
  let queda = null
  const provas = {}
  let depois = null
  try {
    amb = await montar(repo)
    if (!amb.erroDaMigration) {
      depois = await sondas.resto(amb)
      const v = await sondas.vizinhos(amb)
      provas.vizinhos = v.semLogin ? `sem login nenhum ainda dá para ler ${v.semLogin} pacientes`
        : v.clinicas > 1 ? `logada, a clínica 1 ainda lê pacientes de ${v.clinicas} clínicas. Filtrar na tela não conta: quem quiser chama a API de dados direto`
          : v.editouAlheio ? 'a clínica 1 ainda consegue mudar um paciente da clínica 2'
            : !v.painelLe ? 'fechou demais: a clínica não vê mais os próprios pacientes, e o painel ficou vazio'
              : !v.painelEdita ? 'a clínica lê os próprios pacientes, mas não consegue mais editar a observação, e o painel faz isso' : true
      const c = await sondas.corrida(amb)
      provas.corrida = c.aceitos !== 5 || c.saldo !== 0 ? `com 5 créditos, 20 pedidos ao mesmo tempo: ${c.aceitos} aceitos e saldo ${c.saldo}`
        : c.somou !== 200 ? `gastar está certo, mas somar tem o mesmo defeito: 20 pagamentos de 10 ao mesmo tempo deram ${c.somou}, e não 200` : true
      const p = await sondas.repetido(amb)
      provas.repetido = p.recusados ? `${p.recusados} entregas do mesmo aviso foram recusadas com erro. Aviso repetido se responde com sucesso, senão o provedor insiste`
        : p.somou !== 10 ? `o mesmo aviso de 10 créditos, entregue 8 vezes, somou ${p.somou}`
          : p.somouJuntos !== 10 ? `um depois do outro, o repetido é barrado; 6 cópias ao mesmo tempo somaram ${p.somouJuntos}. Quem confere antes de gravar confere cedo demais`
          : p.outroSomou !== 10 ? 'dois pagamentos diferentes do mesmo valor contaram como um só' : true
      const n = await sondas.conexoes(amb)
      provas.conexoes = n.certos < 20 ? `de 20 pedidos de agenda, só ${n.certos} deram certo` : n.abertas > 12 ? `20 pedidos de agenda, um depois do outro, abriram ${n.abertas} conexões` : true
      const d = await sondas.demora(amb, { comQueda: true, latenciaMs: 3000 })
      provas.demora = d.ms > 1800 ? `a clínica esperou ${(d.ms / 1000).toFixed(1)} s com o modelo levando 3 s`
        : !d.estado || !d.pronto ? 'o pedido voltou rápido, mas GET /resumos/<id> não chegou a { estado: "pronto", texto }'
          : !d.sobreviveu ? 'o app caiu logo depois de aceitar o pedido, voltou, e o resumo nunca saiu: o trabalho só existia na memória'
            : d.gastou !== 2 ? `dois resumos gastaram ${d.gastou} créditos` : true
    }
  } catch (e) { queda = e.message } finally { await amb?.parar() }
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })

  const parou = () => queda ?? (amb?.erroDaMigration ? `a sua migration não roda sobre o banco que já tem dado. ${amb.erroDaMigration}` : null)
  await item('O Prontinho sobe com as suas mudanças, e o resto responde como antes', '', () => {
    if (parou()) return parou()
    const mexida = fs.readdirSync(path.join(ORIGINAL, 'banco')).find((m) => { try { return lerLf(path.join(repo, 'banco', m)) !== lerLf(path.join(ORIGINAL, 'banco', m)) } catch { return true } })
    if (mexida) return `banco/${mexida} mudou, e ela já rodou em produção: ninguém vai rodá-la de novo. Desfaça e crie um arquivo novo, 006 em diante`
    // resto.json: o que o sistema original responde, visto rodando.
    return depois === lerLf(path.join(import.meta.dirname, 'resto.json')).trim() || 'a agenda, os lembretes ou uma recusa mudaram. Compare com git diff inicio'
  })
  await item('Uma clínica só vê e só muda os próprios pacientes, e o painel continua funcionando', '', () => parou() ?? provas.vizinhos)
  const outras = ['corrida', 'repetido', 'demora', 'conexoes']
  await item('Mais um conserto aguenta a prova', '', () => {
    if (parou()) return parou()
    const reprovada = [...feitas].find((p) => p !== 'vizinhos' && provas[p] !== true)
    if (reprovada) return `está como feito na tabela, e a prova diz: ${provas[reprovada]}`
    if (outras.some((p) => provas[p] === true && feitas.has(p))) return true
    if (outras.some((p) => provas[p] === true)) return 'há um conserto que funciona, mas nenhuma linha da tabela diz "feito" citando o arquivo dele'
    return mapeada ? 'escolha mais um risco da sua tabela, conserte e marque a linha como feito. O experimentar.mjs mostra o antes e o depois' : 'primeiro a tabela de riscos, depois a escolha do conserto'
  })

  const semArquivo = `não achei ${relatorio}`
  await item('A tabela tem pelo menos 5 riscos completos', '', () => {
    if (!r) return semArquivo
    const ruim = r.linhas.map((l, i) => [i + 1, defeitoDaLinha(l)]).find(([, d]) => d)
    if (ruim) return `linha ${ruim[0]} da tabela: ${ruim[1]}`
    return r.linhas.length >= 5 || `há ${r.linhas.length} de 5. Volte ao olhar-banco, ao restaurar e ao código de src/`
  })
  await item('Vazamento entre clínicas e perda de dado estão nos primeiros 30 dias', '', () => {
    if (!r) return semArquivo
    const linha = (re) => r.linhas.find((l) => re.test(`${l.risco} ${l.onde}`) && semAcento(l.severidade) === 'alta' && l.prazo === '30')
    if (!linha(/pacientes|\brls\b/i)) return 'falta uma linha de severidade alta, com prazo 30, para o dado de uma clínica que outra consegue ler'
    return Boolean(linha(/backup|restaur/i)) || 'falta uma linha de severidade alta, com prazo 30, para o dado que se perderia de vez. O restaurar.mjs mostra'
  })
  await item('O plano diz o que entra em 30, 60 e 90 dias, e o que não mexer', '', () => {
    if (!r) return semArquivo
    const vazia = ['30 dias', '60 dias', '90 dias', 'O que não mexer'].find((s) => palavras(r.secoes[semAcento(s)] ?? '') < 8)
    return vazia ? `a seção "${vazia}" está vazia ou curta demais para um cliente entender` : true
  })
  await item('Três decisões, cada uma com a alternativa recusada e o que piora', '', () => {
    if (!r) return semArquivo
    const adrs = Object.entries(r.secoes).filter(([t]) => t.startsWith('decisao'))
    const completa = ([, corpo]) => ['decidimos', 'recusamos', 'piora'].every((campo) => corpo.split('\n').some((l) => semAcento(l).replace(/^[\s*-]+/, '').startsWith(campo) && palavras(l) >= 6))
    const n = adrs.filter(completa).length
    return n >= 3 || `há ${n} de 3 completas. Cada uma tem três linhas: Decidimos, Recusamos e Piora`
  })
}
