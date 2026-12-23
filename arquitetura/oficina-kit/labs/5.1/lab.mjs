import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'A tempestade de novas tentativas'

export function preparar(ctx) {
  ctx.copiar('material')
}

const quantil = (v, q) => { const o = [...v].sort((a, b) => a - b); return o[Math.min(o.length - 1, Math.floor(q * o.length))] }

// Mede numa cópia ao lado (para ../../apoio continuar valendo), com os arquivos "não mexa" como saíram do kit.
function medir(ctx) {
  const pasta = `${ctx.destino}-conferencia`
  fs.rmSync(pasta, { recursive: true, force: true })
  try {
    fs.cpSync(ctx.destino, pasta, { recursive: true })
    for (const f of ['agende.mjs', 'provedor.mjs', 'medir.mjs']) fs.copyFileSync(path.join(ctx.origem, 'material', f), path.join(pasta, f))
    const r = ctx.node(['medir.mjs', '--json'], { cwd: pasta, limite: 65_000 })
    const linha = r.saida.split('\n').find((l) => l.startsWith('@@'))
    if (!linha) throw new Error(`a medida não terminou: ${(r.erro.split('\n').find((l) => /Error/.test(l)) ?? 'uma página ficou sem resposta').trim()}`)
    return JSON.parse(linha.slice(2))
  } finally { fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 3 }) }
}

export async function conferir(ctx) {
  const { item } = ctx
  let fases, erro
  try {
    // O medir.mjs já repete a fase em que a máquina engasgou. Se nem assim ficou limpo, o aviso sai antes dos itens.
    fases = medir(ctx)
    if (Math.max(...fases.map((f) => f.engasgo)) > 150) console.log('A máquina estava ocupada durante a medida. Se algo abaixo parecer estranho, feche o que estiver pesado e confira de novo.\n')
  } catch (e) { erro = e }
  const fase = (i) => { if (erro) throw erro; return fases[i] }
  const conta = (linhas, veio) => linhas.filter((l) => l.veio === veio).length
  const porPagina = (f) => f.chamadas.length / f.linhas.length

  await item('com o provedor saudável, o limite de tempo não corta resposta boa', 'olhe o p95 da linha "saudável": há respostas boas que demoram mais do que a maioria', () => {
    const f = fase(0)
    // Conta as respostas boas que foram largadas no meio, e não milissegundos: um soluço da máquina corta uma ou outra, e um limite curto corta quase todas.
    if (f.lentas.cortadas > f.lentas.total * 0.5) return `de ${f.lentas.total} respostas boas e mais demoradas, ${f.lentas.cortadas} foram cortadas com tudo funcionando: o limite de tempo está menor do que o provedor costuma demorar`
    return conta(f.linhas, 'fresca') >= f.linhas.length * 0.8 || `só ${conta(f.linhas, 'fresca')} de ${f.linhas.length} páginas vieram frescas com tudo funcionando`
  })

  await item('uma falha isolada se resolve com uma nova tentativa, depois de uma espera que varia', 'uma tentativa a mais, com espera', () => {
    const f = fase(1)
    if (f.falhas.salvas < f.falhas.total * 0.7) return `${f.falhas.total} páginas deram de cara com uma falha passageira, e só ${f.falhas.salvas} vieram frescas: falta tentar de novo`
    if (conta(f.linhas, 'fresca') < f.linhas.length * 0.8) return `com 1 falha em cada 8, só ${conta(f.linhas, 'fresca')} de ${f.linhas.length} páginas vieram frescas: o disjuntor abre por qualquer coisa`
    if (quantil(f.esperas, 0.5) < 60) return 'a nova tentativa sai colada na que falhou: dê um tempo para o outro lado'
    // Do primeiro ao terceiro quarto, para um engasgo isolado não parecer sorteio.
    const [de, a] = [quantil(f.esperas, 0.25), quantil(f.esperas, 0.75)]
    return a - de >= 18 || `as esperas são quase todas iguais (metade delas entre ${Math.round(de)} e ${Math.round(a)} ms): quem falhou junto volta junto`
  })

  await item('com o provedor fora do ar, as perguntas não se multiplicam', 'conte as tentativas por página', () => {
    const f = fase(2)
    return porPagina(f) <= 1.2 || `chegaram ${porPagina(f).toFixed(2)} perguntas por página a um provedor que já estava caído`
  })

  await item('depois de algumas falhas, o Agendê para de perguntar', 'as perguntas continuam chegando a quem não responde', () => {
    const f = fase(2)
    const metade = new Set(f.linhas.filter((l) => l.em > f.segundos / 2).map((l) => l.pagina))
    const n = f.chamadas.filter((p) => metade.has(p)).length
    return n <= metade.size * 0.35 || `na segunda metade da queda ainda chegaram ${n} perguntas para ${metade.size} páginas: falta algo que lembre das falhas de uma página para a outra`
  })

  await item('a página responde logo, com o último valor conhecido e o aviso', 'guarde a última resposta boa', () => {
    const f = fase(2)
    // A resposta do provedor caído demora 2 s. Quem espera mais do que isso não tem limite de tempo, ou tem um grande demais.
    const penduradas = f.linhas.filter((l) => l.ms > 1900).length
    if (penduradas > 20) return `durante a queda ${penduradas} páginas esperaram 2 segundos ou mais: some o limite de cada tentativa e as esperas entre elas`
    const fim = f.linhas.filter((l) => l.em > f.segundos / 2)
    const boas = fim.filter((l) => l.veio === 'antiga' && l.ms < 1900).length
    if (conta(fim, 'fresca')) return 'um valor guardado saiu sem `antigo: true`: a tela vai mostrar dado velho como se fosse de agora'
    return boas >= fim.length * 0.8 || `na segunda metade da queda, só ${boas} de ${fim.length} páginas vieram logo e com o valor guardado (antigo: true)`
  })

  await item('quando o provedor volta, a página volta a ser fresca sozinha', 'alguém tem de testar, de tempos em tempos, se ele voltou', () => {
    const f = fase(3)
    const fim = f.linhas.filter((l) => l.em > f.segundos - 2)
    return conta(fim, 'fresca') >= fim.length * 0.7 || `quatro segundos depois da volta, só ${conta(fim, 'fresca')} de ${fim.length} páginas estavam frescas: o disjuntor demora demais para testar, ou não testa`
  })
}
