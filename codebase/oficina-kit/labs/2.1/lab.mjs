import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'a distância até o banco e o mapa de serviços'

export function preparar(ctx) {
  ctx.copiar('material')
  ctx.copiar('LEIA.md', 'LEIA.md')
}

const lerSe = (arq) => { try { return fs.readFileSync(arq, 'utf8') } catch { return null } }
const daquiTexto = (ctx, arq) => fs.readFileSync(path.join(ctx.origem, 'material', arq), 'utf8').replace(/\r\n/g, '\n')
const daqui = (ctx, arq) => JSON.parse(daquiTexto(ctx, arq))
const escrito = (v) => typeof v === 'string' && v.replace(/[_\s.-]/g, '').length > 2
const palavras = (v) => (typeof v === 'string' ? v.match(/[\p{L}\p{N}]{2,}/gu) ?? [] : []).length
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// { 'Vercel': 'texto da seção' }
function secoes(md) {
  const partes = md.replace(/\r\n/g, '\n').split(/^## +/m).slice(1)
  return Object.fromEntries(partes.map((p) => [p.slice(0, p.indexOf('\n') < 0 ? undefined : p.indexOf('\n')).trim(), p.includes('\n') ? p.slice(p.indexOf('\n') + 1).trim() : '']))
}

// Valor de credencial, e não nome: chave secreta do Supabase, JWT, token do GitHub, endereço com usuário e senha.
const VALOR_SECRETO = /sb_secret_\w+|eyJ[\w-]{10,}|gh[pousr]_\w{10,}|github_pat_\w+|\w+:\/\/[^\s:/@]+:[^\s@]+@/

const CAMPOS = ['Para que serve', 'Conta em nome de', 'Segunda pessoa que entra', 'Quem publica, e por qual caminho', 'Custo por mês', 'Se cair ou a conta for bloqueada, para', 'Para sair, levamos', 'Variáveis (só nomes)', 'Falta arrumar']
const DONOS = { Vercel: 'caio', Supabase: 'ana', Railway: 'bia' }

export async function conferir(ctx) {
  const { item } = ctx
  const cenario = daqui(ctx, 'cenario.json')
  const limites = daqui(ctx, 'limites.json')
  const cargas = daqui(ctx, 'cargas.json')

  let decisoes = {}
  await item('decisoes.json pode ser lido', 'o arquivo não abre como JSON: procure vírgula sobrando ou aspas faltando', async () => {
    decisoes = JSON.parse(ctx.ler('decisoes.json'))
    return true
  })

  let medidas = []
  const medir = () => {
    if (medidas.length) return medidas
    const r = ctx.node([path.join(ctx.origem, 'contar.mjs'), path.join(ctx.destino, 'src', 'painel-da-turma.ts'), '12', '40', '90'], { limite: 20_000 })
    if (r.codigo !== 0) throw new Error(`a tela não rodou: ${r.erro.split('\n').find((l) => /Error/.test(l)) ?? 'veja com node labs/2.1/medir.mjs'}`)
    medidas = JSON.parse(r.saida)
    return medidas
  }

  await item('a tela mostra a mesma coisa que mostrava antes', 'compare a tela antes e depois: a ordem dos alunos, quem ainda não concluiu nada e quem também faz outro curso', async () => medir().every((m) => m.igual))
  await item('as viagens não crescem junto com a turma', '', async () => {
    const [menor, , maior] = medir()
    return menor.viagensEmFila === maior.viagensEmFila || `com ${menor.alunos} alunos são ${menor.viagensEmFila} viagens em fila, com ${maior.alunos} são ${maior.viagensEmFila}. O que está dentro do laço que podia ser pedido de uma vez?`
  })

  const tela = decisoes['painel-da-turma'] ?? {}
  await item('o limite de espera é seu, e a tela cabe nele com 40 alunos', '', async () => {
    const limite = tela.limiteEmMsCom40Alunos
    if (typeof limite !== 'number' || !(limite > 0)) return 'escreva em decisoes.json quantos milissegundos a equipe aceita esperar, com 40 alunos. O número é escolha sua'
    if (!['vercel', 'railway'].includes(tela.onde)) return 'em "onde", escolha vercel ou railway'
    const regiao = JSON.parse(ctx.ler('vercel.json')).regions?.[0] ?? 'iad1'
    const cidade = tela.onde === 'railway' ? 'washington' : Object.keys(cenario.cidades).find((c) => cenario.cidades[c].vercel === regiao)
    if (!cidade) return `este laboratório não conhece a região ${regiao}: use uma das duas do cenario.json`
    const v = cenario.idaEVoltaEmMs
    const total = (cidade === cenario.pessoa ? v.pessoaNaMesmaCidade : v.entreAsDuasCidades) + medir()[1].viagensEmFila * (cidade === cenario.banco ? v.funcaoEBancoNaMesmaCidade : v.entreAsDuasCidades)
    return total <= limite || `do jeito que está a tela espera ${total} ms e o seu limite é ${limite} ms. O que muda a conta: quantas viagens, e de que tamanho`
  })

  await item('os certificados cabem onde você os pôs', '', async () => {
    const c = decisoes['certificados-em-lote'] ?? {}
    if (!['vercel', 'railway'].includes(c.onde)) return 'em "onde", escolha vercel ou railway'
    if (typeof c.segundosPorExecucao !== 'number' || !(c.segundosPorExecucao > 0)) return `diga quantos segundos dura cada execução: ${cargas['certificados-em-lote'].segundosNoPiorCaso}, se for tudo de uma vez, ou menos, se você dividir o trabalho`
    const maximo = limites.vercel.segundosPorExecucao.Pro
    if (c.onde === 'vercel' && c.segundosPorExecucao > maximo) return `${c.segundosPorExecucao} s não cabem numa função: olhe o máximo do plano em limites.json`
    if (!['disco', 'volume', 'storage'].includes(c.osPDFsFicamEm)) return 'em "osPDFsFicamEm", escolha disco (a pasta do programa), volume ou storage (os arquivos do Supabase)'
    if (c.osPDFsFicamEm === 'disco') return 'releia o dia 03/12 da conversa do time: o que aconteceu com os PDFs do mês anterior?'
    if (c.osPDFsFicamEm === 'volume' && c.onde === 'vercel') return 'a função não tem volume: olhe "disco" em limites.json'
    return true
  })
  await item('a escuta dos motores fica num lugar que não a desliga', 'uma função tem tempo máximo, e esta carga nunca termina', async () => decisoes['escuta-dos-motores']?.onde === 'railway')
  await item('cada escolha tem o porquê e o que faria mudar', '', async () => {
    const faltam = Object.keys(cargas).filter((c) => palavras(decisoes[c]?.porque) < 3 || palavras(decisoes[c]?.mudariaSe) < 3)
    return !faltam.length || `porque e mudariaSe pedem uma frase cada. Falta em: ${faltam.join(', ')}`
  })

  await item('você achou o que foi ao ar fora da linha única', '', async () => {
    const linhas = daquiTexto(ctx, 'achados/publicacoes.csv').trim().split('\n').slice(1).map((l) => l.split(','))
    const fora = linhas.filter(([, , , , como]) => /notebook|SQL Editor/.test(como)).map(([id]) => id)
    const ditas = decisoes.publicacoesForaDaLinha
    if (!Array.isArray(ditas) || !ditas.length) return 'em achados/publicacoes.csv, quais puseram no ar algo que a main não tinha? Escreva os ids em publicacoesForaDaLinha'
    const aMais = ditas.filter((d) => !fora.includes(d))
    if (aMais.length) return `releia ${aMais.join(' e ')}: o que entrou já tinha passado pela main?`
    return fora.every((f) => ditas.includes(f)) || `você achou ${ditas.length}, e há mais: olhe também o que não é código do site`
  })

  const mapa = lerSe(path.join(ctx.modelo, 'docs', 'servicos.md'))
  await item('modelo/docs/servicos.md tem os três serviços, sem campo em branco', '', async () => {
    if (mapa === null) return 'o arquivo não existe ainda: copie formularios/servicos.md para modelo/docs e preencha'
    const s = secoes(mapa)
    for (const nome of Object.keys(DONOS)) {
      if (!s[nome]) return `falta a seção "## ${nome}"`
      for (const campo of CAMPOS) {
        const linha = s[nome].split('\n').find((l) => semAcento(l).startsWith(semAcento(`- ${campo}:`)))
        if (!linha || !escrito(linha.slice(linha.indexOf(':') + 1))) return `em ${nome}, falta "${campo}". Se a resposta é "ninguém", escreva ninguém: isso também é informação`
      }
    }
    return /^Conferido em:.*(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/m.test(mapa) || 'falta a data em "Conferido em", como 14/12/2026: preço e dono de conta envelhecem'
  })
  await item('o dono de cada conta é o que os achados mostram', '', async () => {
    const s = secoes(mapa ?? '')
    const errados = Object.entries(DONOS).filter(([nome, dono]) => {
      const linha = (s[nome] ?? '').split('\n').find((l) => l.startsWith('- Conta em nome de:')) ?? ''
      return !semAcento(linha).includes(dono)
    })
    return !errados.length || `confira em achados/faturas-e-acessos.txt: ${errados.map(([n]) => n).join(', ')}. O dono que você quer vai em "Falta arrumar"`
  })

  const guia = lerSe(path.join(ctx.guia, 'servicos.md'))
  await item('guia/servicos.md está escrito com as suas palavras', '', async () => {
    if (guia === null) return 'o arquivo não existe ainda: copie formularios/guia-servicos.md para guia/servicos.md e preencha'
    const s = secoes(guia)
    const faltam = Object.keys(secoes(daquiTexto(ctx, 'formularios/guia-servicos.md'))).filter((t) => palavras((s[t] ?? '').replace(/<[^>]*>/g, '')) < 5)
    return !faltam.length || `falta preencher: ${faltam.join('; ')}`
  })
  await item('nenhum valor de chave ou senha nos dois documentos', 'há um valor secreto escrito ali. Deixe só o nome da variável; se o valor fosse de verdade, trocá-lo seria o primeiro passo', async () => {
    if (mapa === null || guia === null) return 'faltam os dois documentos para conferir'
    return !VALOR_SECRETO.test(mapa) && !VALOR_SECRETO.test(guia)
  })
}
