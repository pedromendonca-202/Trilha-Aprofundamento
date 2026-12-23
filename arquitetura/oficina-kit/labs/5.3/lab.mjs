import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'O cadastro que para no meio'
const DO_ALUNO = ['registrar.mjs', 'cadastro.mjs']

export function preparar(ctx) {
  ctx.copiar('material')
}

// Mede numa cópia ao lado (para ../../apoio continuar valendo), com os arquivos "não mexa" como saíram do kit.
function medir(ctx) {
  const pasta = `${ctx.destino}-conferencia`
  const material = path.join(ctx.origem, 'material')
  fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  try {
    fs.cpSync(ctx.destino, pasta, { recursive: true, filter: (p) => path.basename(p) !== '.dados' })
    for (const f of fs.readdirSync(material).filter((f) => !DO_ALUNO.includes(f))) fs.copyFileSync(path.join(material, f), path.join(pasta, f))
    const rodar = (parte) => {
      const r = ctx.node(['medir.mjs', parte, '--json'], { cwd: pasta, limite: 80_000 })
      const linha = r.saida.split('\n').find((l) => l.startsWith('@@'))
      if (linha) return JSON.parse(linha.slice(2))
      return new Error(`a medida não terminou: ${(r.erro.split('\n').find((l) => /rror/.test(l)) ?? 'sem mensagem').trim()}. Rode node medir.mjs ${parte} para ver`)
    }
    return { aviso: rodar('aviso'), cadastro: rodar('cadastro') }
  } finally { fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
}

export async function conferir(ctx) {
  const { item } = ctx
  const m = medir(ctx)
  const ler = (parte) => { if (m[parte] instanceof Error) throw m[parte]; return m[parte] }
  const mortes = () => {
    const l = ler('aviso')
    if (l.at(-1).onde !== 'fim') throw new Error('registrar() deu erro antes de terminar. Rode node medir.mjs aviso para ver')
    return l
  }

  await item('A: nunca há clínica gravada sem o aviso', 'rode node medir.mjs aviso', () => {
    const l = mortes()
    if (!l.at(-1).clinica || !l.at(-1).avisos) return 'mesmo sem ninguém morrer, faltou gravar a clínica ou mandar o aviso'
    const ruim = l.find((x) => x.clinica && !x.avisos)
    return !ruim || `se o processo morre logo depois de "${ruim.onde}", a clínica existe e ninguém fica sabendo`
  })
  await item('A: nunca há aviso de uma clínica que não foi gravada', 'trocar a ordem das duas linhas só troca o defeito de lado', () => {
    const ruim = mortes().find((x) => !x.clinica && x.avisos)
    return !ruim || `se o processo morre logo depois de "${ruim.onde}", sai um aviso de uma clínica que não existe: trocar a ordem das duas linhas só troca o defeito de lado`
  })
  await item('B: nenhum cadastro aceito some ou fica parado', 'quem lembra onde cada cadastro estava, quando o processo morre?', () => {
    const r = ler('cadastro')
    if (r.gravadas < 30) return `${30 - r.gravadas} de 30 pedidos aceitos não deixaram registro nenhum: quando iniciar() volta, o pedido já precisa estar guardado`
    return r.paradas === 0 || `${r.paradas} clínicas ficaram em "criando" para sempre: ninguém continuou o que o processo morto fazia, ou o workflow terminou com erro sem desfazer nada`
  })
  await item('B: só se cancela quem não tinha como dar certo', 'um 503 passa; "não há número nesta região" não passa', () => {
    const r = ler('cadastro')
    return (r.ativas === 23 && r.canceladas === 7) || `são 23 ativas e 7 canceladas, e aqui foram ${r.ativas} e ${r.canceladas}: um erro passageiro merece nova tentativa, uma recusa não`
  })
  await item('B: clínica ativa tem um cliente, um número e um e-mail', 'um passo interrompido roda de novo desde o começo: ele precisa de uma chave', () => {
    const r = ler('cadastro')
    if (!r.ativas) return 'nenhuma clínica chegou a ativa'
    if (r.faltando) return `em ${r.faltando} clínicas ativas falta cliente, número ou e-mail`
    if (r.repetidas) return `em ${r.repetidas} clínicas ativas o cliente ou o número foi criado mais de uma vez: um passo interrompido roda de novo desde o começo, e precisa de uma chave`
    return r.emailsRepetidos === 0 || `${r.emailsRepetidos} clínicas receberam o e-mail de boas-vindas mais de uma vez`
  })
  await item('B: clínica cancelada não deixa nada para trás', 'desfaça na ordem contrária, inclusive o passo de que você não teve resposta', () => {
    const r = ler('cadastro')
    if (!r.canceladas) return 'nenhuma clínica foi cancelada, e sete deviam ser: falta a parte que desfaz'
    if (r.emailsIndevidos) return `${r.emailsIndevidos} e-mails de boas-vindas foram para clínicas que não ficaram ativas: o que não tem volta vai por último`
    if (r.clientesSobrando) return `${r.clientesSobrando} clientes continuam sendo cobrados sem ter clínica ativa. Se só sobrou um, é o da clinica-7: o pagamento criou o cliente e nunca respondeu`
    return r.numerosSobrando === 0 || `${r.numerosSobrando} números continuam presos por clínicas canceladas`
  })
}
