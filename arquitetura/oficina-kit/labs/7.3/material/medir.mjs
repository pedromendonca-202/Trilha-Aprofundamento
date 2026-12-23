// Não mexa. Sobe o banco, ingere os dois clientes e mede as três buscas com os dois cortes:
//   node medir.mjs
import fs from 'node:fs'
import path from 'node:path'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { criarTabelas, ingerir } from './ingestao.mjs'
import { lexical, vetorial, hibrida } from './busca.mjs'

const aqui = import.meta.dirname
export const BUSCAS = { lexical, vetorial, hibrida }

export function lerCorpus(pasta = path.join(aqui, 'corpus')) {
  return fs.readdirSync(pasta).sort().flatMap((tenant) => fs.readdirSync(path.join(pasta, tenant)).sort().map((f) => ({
    tenant, nome: f.replace(/\.md$/, ''), texto: fs.readFileSync(path.join(pasta, tenant, f), 'utf8').replace(/\r\n/g, '\n'),
  })))
}

// A rede Bem Viver assina o Agendê: 40 clínicas, cada uma com a sua versão de quatro documentos parecidos com os da Aurora.
export function redeBemViver() {
  const parecidos = lerCorpus().filter((d) => d.tenant === 'clinica-aurora' && ['cancelamento', 'pagamento', 'limpeza', 'chegar'].includes(d.nome))
  return Array.from({ length: 40 }, (_, i) => parecidos.map((d) => ({
    tenant: 'bem-viver', nome: `${d.nome}-${i + 1}`, texto: d.texto.replace(/\b\d+\b/g, (n) => String(Number(n) + i + 1)),
  }))).flat()
}

// Acertou: entre os 5 trechos do cliente certo está um do documento certo com a evidência inteira.
export async function medir(db, perguntas, { cortes = ['tamanho', 'secao'], buscas = Object.keys(BUSCAS) } = {}) {
  const linhas = []
  for (const corte of cortes) {
    for (const [busca, procurar] of Object.entries(BUSCAS).filter(([b]) => buscas.includes(b))) {
      for (const p of perguntas) {
        const r = await procurar({ db, tenant: p.tenant, corte, pergunta: p.pergunta, limite: 5 })
        linhas.push({
          corte, busca, id: p.id, devolvidos: r.length, deOutro: r.filter((t) => t.tenant !== p.tenant).length,
          acertou: r.some((t) => t.tenant === p.tenant && t.documento === p.documento && t.texto.replace(/\s+/g, ' ').includes(p.evidencia)),
        })
      }
    }
  }
  return linhas
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const perguntas = JSON.parse(fs.readFileSync(path.join(aqui, 'perguntas.json'), 'utf8'))
  const banco = await iniciarPostgres({ pasta: path.join(aqui, '.dados', 'pg'), porta: 4739 })
  try {
    const db = await banco.cliente()
    await criarTabelas(db)
    for (const d of lerCorpus()) await ingerir(db, d)
    const linhas = await medir(db, perguntas)
    const de = (corte, busca) => linhas.filter((l) => l.corte === corte && l.busca === busca)
    const acertos = (l) => l.filter((x) => x.acertou).length
    console.log(`recall@5 em ${perguntas.length} perguntas     lexical       vetorial      híbrida`)
    const tabela = {}
    for (const corte of ['tamanho', 'secao']) {
      const celulas = Object.keys(BUSCAS).map((b) => acertos(de(corte, b)))
      tabela[corte] = Object.fromEntries(Object.keys(BUSCAS).map((b, i) => [b, celulas[i] / perguntas.length]))
      console.log(`  corte por ${corte.padEnd(16)}     ${celulas.map((c) => `${String(c).padStart(2)} (${Math.round((c / perguntas.length) * 100)}%)`.padEnd(14)).join('')}`)
    }
    console.log('\nCorte por seção, pergunta a pergunta (L lexical, V vetorial, H híbrida):')
    for (const p of perguntas) {
      const marca = Object.keys(BUSCAS).map((b, i) => (de('secao', b).find((l) => l.id === p.id).acertou ? 'LVH'[i] : '.')).join('')
      console.log(`  ${p.id}  ${marca}  ${p.pergunta}`)
    }
    const deOutro = linhas.reduce((s, l) => s + l.deOutro, 0)
    console.log(`\nTrechos de OUTRO cliente nas respostas: ${deOutro} de ${linhas.reduce((s, l) => s + l.devolvidos, 0)}`)

    for (const d of redeBemViver()) await ingerir(db, d)
    const cheio = await medir(db, perguntas, { cortes: ['secao'], buscas: ['hibrida'] })
    console.log(`\nA rede Bem Viver (40 clínicas) entrou no mesmo índice. Híbrida, corte por seção: ${acertos(de('secao', 'hibrida'))} acertos antes, ${acertos(cheio)} agora.`)
    console.log(`Trechos devolvidos: ${cheio.reduce((s, l) => s + l.devolvidos, 0)}, e ${cheio.reduce((s, l) => s + l.deOutro, 0)} são de outro cliente.`)
    fs.mkdirSync(path.join(aqui, 'resultados'), { recursive: true })
    fs.writeFileSync(path.join(aqui, 'resultados', 'recall.json'), JSON.stringify({ perguntas: perguntas.length, tabela, deOutro, comBemViver: acertos(cheio) / perguntas.length }, null, 2))
  } finally { await banco.parar() }
}
