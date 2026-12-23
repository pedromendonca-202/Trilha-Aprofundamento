import fs from 'node:fs'
import path from 'node:path'

export const titulo = 'Permissão por relação'
const DECISOES = '06b-autorizacao.md'

export function preparar(ctx) {
  ctx.copiar('material')
  const destino = path.join(ctx.caderno, DECISOES)
  if (!fs.existsSync(destino)) {
    fs.mkdirSync(ctx.caderno, { recursive: true })
    fs.copyFileSync(path.join(ctx.origem, 'decisoes.md'), destino)
  }
}

// Outra rede, com outros nomes: quem escreveu a resposta de uma pessoa dentro da função não passa.
const DADOS = `
insert into documentos (id, tenant_id, titulo, criado_em) values
  ('d-raiz', 'rede', 'Aviso geral', '2026-01-01'), ('d-meio', 'rede', 'Aviso da filial', '2026-01-02'),
  ('d-fundo-1', 'rede', 'Aviso do arquivo um', '2026-01-03'), ('d-fundo-2', 'rede', 'Aviso do arquivo dois', '2026-01-04'),
  ('d-solto', 'rede', 'Aviso solto', '2026-01-05'), ('d-volta', 'rede', 'Aviso na pasta que dá volta', '2026-01-06'),
  ('d-vizinho', 'outra', 'Aviso do vizinho', '2026-12-20');
insert into documentos select 'd-lado-' || n, 'rede', 'Aviso do lado ' || n, date '2026-06-01' + n from generate_series(1, 30) n;
insert into tuplas (tenant_id, objeto, relacao, sujeito) values
  ('rede', 'pasta:filial', 'pai', 'pasta:raiz'), ('rede', 'pasta:lado', 'pai', 'pasta:raiz'),
  ('rede', 'pasta:arquivo', 'pai', 'pasta:filial'), ('rede', 'pasta:fundo', 'pai', 'pasta:arquivo'),
  ('rede', 'pasta:volta-a', 'pai', 'pasta:volta-b'), ('rede', 'pasta:volta-b', 'pai', 'pasta:volta-a'),
  ('rede', 'documento:d-raiz', 'pai', 'pasta:raiz'), ('rede', 'documento:d-meio', 'pai', 'pasta:filial'),
  ('rede', 'documento:d-fundo-1', 'pai', 'pasta:fundo'), ('rede', 'documento:d-fundo-2', 'pai', 'pasta:fundo'),
  ('rede', 'documento:d-solto', 'pai', 'pasta:raiz'), ('rede', 'documento:d-volta', 'pai', 'pasta:volta-a'),
  ('rede', 'grupo:chefia', 'membro', 'usuario:zoe'), ('rede', 'grupo:filial', 'membro', 'usuario:leo'),
  ('rede', 'pasta:raiz', 'leitor', 'grupo:chefia#membro'), ('rede', 'pasta:filial', 'leitor', 'grupo:filial#membro'),
  ('rede', 'documento:d-solto', 'leitor', 'usuario:rui'), ('rede', 'pasta:volta-b', 'leitor', 'usuario:rui'),
  ('outra', 'documento:d-vizinho', 'leitor', 'usuario:mel'),
  ('outra', 'documento:d-fundo-1', 'leitor', 'usuario:mel');
insert into tuplas select 'rede', 'documento:d-lado-' || n, 'pai', 'pasta:lado' from generate_series(1, 30) n;
`

const palavras = (t) => (t.match(/[\p{L}\p{N}]{2,}/gu) ?? []).length

export async function conferir(ctx) {
  const { item } = ctx
  const { iniciarPostgres } = await ctx.apoio('postgres')
  const original = (arq) => fs.readFileSync(path.join(ctx.origem, 'material', arq), 'utf8')
  const banco = await iniciarPostgres({ pasta: path.join(ctx.destino, '.dados', 'conferencia'), porta: 4629, zerar: true, config: { statement_timeout: 6000 } })
  try {
    await banco.sql(original('esquema.sql'))
    await banco.sql(DADOS)
    let erroSql = null
    try { await banco.sql(ctx.ler('permissao.sql') ?? '') } catch (e) { erroSql = e.message }
    const pool = banco.pool({ max: 2 })
    const novo = () => ctx.importar('permissao.mjs')
    const carregado = () => { if (erroSql) throw new Error(`permissao.sql não carregou: ${erroSql}`) }
    // Compara uma lista de perguntas [usuario, documento, esperado, tenant] e conta a primeira que não bate.
    const perguntas = async (lista) => {
      carregado()
      const { podeVer } = await novo()
      for (const [usuario, documento, esperado, tenant = 'rede'] of lista) {
        let veio
        try { veio = await podeVer(pool, { tenant, usuario, documento }) } catch (e) {
          if (e.code === '57014') return 'a consulta passou de 6 segundos: há uma pasta que aponta para outra que aponta de volta, e a sua recursão anda em círculo (union e union all fazem diferença aqui)'
          throw e
        }
        if (Boolean(veio) !== esperado) return { usuario, documento, esperado }
      }
      return true
    }

    await item('quem recebeu a pasta de cima lê o que está nas pastas de dentro', 'a permissão mora na pasta; o documento só diz em que pasta está', async () => {
      const r = await perguntas([['leo', 'd-meio', true], ['leo', 'd-fundo-1', true], ['zoe', 'd-fundo-2', true]])
      if (r === true || typeof r === 'string') return r
      return r.documento === 'd-meio' ? 'o documento está dentro de uma pasta que o grupo da pessoa lê, e pode_ver disse não' : 'funciona com a pasta logo acima, e falha quando há mais pastas no caminho: suba até acabar, e não um número fixo de degraus'
    })
    await item('o compartilhamento direto vale só para aquele documento', 'quem recebeu um documento não recebeu a pasta', async () => {
      const r = await perguntas([['rui', 'd-solto', true], ['rui', 'd-raiz', false], ['rui', 'd-fundo-1', false], ['leo', 'd-solto', false], ['leo', 'd-raiz', false], ['leo', 'd-lado-3', false]])
      if (r === true || typeof r === 'string') return r
      return r.esperado ? 'quem recebeu o documento direto deixou de ver' : `a permissão vazou: ${r.usuario} não recebeu nada que leve a ${r.documento}, e pode_ver disse sim`
    })
    await item('uma pasta que dá volta não trava, e outro cliente não entra', 'o tenant vale por cima da relação', async () => {
      const r = await perguntas([['rui', 'd-volta', true], ['leo', 'd-volta', false], ['mel', 'd-fundo-1', false, 'outra'], ['mel', 'd-fundo-1', false], ['mel', 'd-vizinho', true, 'outra']])
      if (r === true || typeof r === 'string') return r
      if (r.usuario === 'leo') return 'leo não recebeu a pasta que dá volta, e pode_ver disse sim'
      return r.usuario === 'mel' ? 'uma tupla gravada no cliente "outra" abriu (ou fechou) documento errado: confira o tenant do documento, e não só o da tupla' : 'há duas pastas que apontam uma para a outra, e quem lê uma delas deixou de ver o que está dentro'
    })
    await item('a busca só devolve o que a pessoa pode ver', 'use documentos_visiveis dentro da consulta da busca', async () => {
      carregado()
      const { buscar } = await novo()
      const ids = async (usuario, limite, tenant = 'rede') => (await buscar(pool, { tenant, usuario, termo: 'aviso', limite })).map((d) => d.id)
      const leo = await ids('leo', 50)
      const proibido = leo.find((id) => !['d-meio', 'd-fundo-1', 'd-fundo-2'].includes(id))
      if (proibido) return `leo não pode abrir ${proibido}, e a busca mostrou o título para ele`
      if (leo.length < 3) return `leo pode ver três avisos, e a busca com limite 50 devolveu ${leo.length}`
      const mel = await ids('mel', 50, 'outra')
      if (mel.join() !== 'd-vizinho') return 'a busca de outro cliente trouxe documento que não é dele'
      return true
    })
    await item('a página da busca vem cheia, e em ordem', 'primeiro a permissão, depois o limite', async () => {
      carregado()
      const { buscar } = await novo()
      const pagina = (await buscar(pool, { tenant: 'rede', usuario: 'leo', termo: 'aviso', limite: 3 })).map((d) => d.id)
      if (pagina.length < 3) return `leo pode ver três avisos, pediu três e recebeu ${pagina.length}: o limite cortou antes de a permissão filtrar`
      if (pagina.join() !== 'd-fundo-2,d-fundo-1,d-meio') return `os mais novos vêm primeiro; veio ${pagina.join(', ')}`
      const chefe = await buscar(pool, { tenant: 'rede', usuario: 'zoe', termo: 'aviso', limite: 5 })
      return chefe.length === 5 || `zoe vê a rede toda e pediu cinco; vieram ${chefe.length}`
    })
    await item('permissão retirada vale na pergunta seguinte', 'o que ainda se lembra da resposta antiga?', async () => {
      carregado()
      const { podeVer, buscar } = await novo()
      const ver = () => podeVer(pool, { tenant: 'rede', usuario: 'rui', documento: 'd-solto' })
      const achar = async () => (await buscar(pool, { tenant: 'rede', usuario: 'rui', termo: 'solto', limite: 5 })).length
      if (!(await ver())) return 'rui recebeu o documento e não consegue abrir: não dá para testar a retirada'
      await achar()
      await banco.sql("delete from tuplas where objeto = 'documento:d-solto' and sujeito = 'usuario:rui'")
      if (await ver()) return 'apaguei a tupla e podeVer continuou dizendo sim: alguém está guardando a resposta antiga'
      if (await achar()) return 'apaguei a tupla e a busca continuou mostrando o documento'
      return true
    })
  } finally { await banco.parar() }

  await item(`caderno/${DECISOES} diz onde mora cada decisão`, 'uma linha por decisão do seu sistema: onde mora, por quê, e o custo ou o risco', () => {
    let texto = ''
    try { texto = fs.readFileSync(path.join(ctx.caderno, DECISOES), 'utf8') } catch { return `falta ${DECISOES} na pasta caderno` }
    const linhas = texto.split(/\r?\n/).filter((l) => l.trim().startsWith('|')).slice(2)
      .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
      .filter((c) => c.length >= 4 && c[0] && !/^exemplo/i.test(c[0]))
    if (linhas.length < 3) return `encontrei ${linhas.length} decisão(ões) preenchida(s) na tabela; são pelo menos três, sem contar o exemplo`
    const rasa = linhas.find((c) => !c[1] || palavras(c[2]) < 3 || palavras(c[3]) < 3)
    return rasa ? `na linha "${rasa[0]}", falta o lugar, o porquê ou o custo` : true
  })
}
