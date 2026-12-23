import path from 'node:path'
import fs from 'node:fs'

export const titulo = 'Salvei e não apareceu'

export function preparar(ctx) { ctx.copiar('material') }

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const lf = (t) => (t ?? '').replace(/\r\n/g, '\n')

export async function conferir(ctx) {
  const { item } = ctx
  for (const arquivo of ['bancos.mjs', 'servidor.mjs']) {
    if (lf(ctx.ler(arquivo)) !== lf(fs.readFileSync(path.join(ctx.origem, 'material', arquivo), 'utf8'))) {
      return item(`${arquivo} está como veio`, `${arquivo} foi alterado, e a correção cabe inteira em leitura.mjs. Traga o original de volta com preparar 4.3 --recomecar (o seu leitura.mjs fica guardado)`, () => false)
    }
  }
  const { abrirBancos } = await ctx.importar('bancos.mjs')
  const { iniciarServidor, novoNavegador } = await ctx.importar('servidor.mjs')
  let leitura = null, problema = null
  try { leitura = await ctx.importar('leitura.mjs') } catch (e) { problema = `leitura.mjs não carrega: ${e.message}` }
  if (!problema && (typeof leitura.aoGravar !== 'function' || typeof leitura.deOndeLer !== 'function')) problema = 'leitura.mjs precisa exportar aoGravar e deOndeLer'
  if (problema) return item('leitura.mjs carrega', problema, () => false)

  // Bancos e portas só da conferência: os seus podem estar de pé.
  const bancos = await abrirBancos({ portas: [4437, 4436], pasta: path.join(ctx.destino, '.dados', 'conferencia') })
  const servidor = await iniciarServidor({ ...bancos, leitura, porta: 4435 })
  const gravarELer = async (nome, espera = 0) => {
    const pessoa = novoNavegador(servidor.url)
    const { id } = await pessoa.marcar(nome)
    await dormir(espera)
    const { corpo, de } = await pessoa.listar()
    return { pessoa, id, de, viu: corpo.some((a) => a.id === id) }
  }
  try {
    await item('quem grava e recarrega vê o que gravou, 10 de 10', 'guarde em aoGravar algo que diga, na leitura seguinte, se a réplica já serve para esta pessoa', async () => {
      let viu = 0
      for (let i = 0; i < 10; i++) if ((await gravarELer(`c${i}`)).viu) viu++
      return viu === 10 || `apareceu em ${viu} de 10: a réplica está 2 segundos atrás, e a leitura foi nela`
    })
    await item('quem não gravou nada continua lendo da réplica, 10 de 10', 'sem recado, a réplica serve', async () => {
      let n = 0
      for (let i = 0; i < 10; i++) if ((await novoNavegador(servidor.url).listar()).de === 'replica') n++
      return n === 10 || `só ${n} de 10: mandar todo mundo para o primário resolve o sintoma e joga fora a réplica`
    })
    await item('depois que a réplica alcança, a pessoa volta para ela', 'o recado não pode valer para sempre', async () => {
      const { pessoa, id } = await gravarELer('volta')
      const fim = Date.now() + 15_000
      while (!(await bancos.replica.sql(`select 1 from agendamentos where id = ${Number(id)}`)).length) {
        if (Date.now() > fim) throw new Error('a réplica não alcançou em 15 s')
        await dormir(100)
      }
      await dormir(200)
      for (let i = 0; i < 40; i++) { if ((await pessoa.listar()).de === 'replica') return true; await dormir(100) }
      return 'a réplica já tinha a gravação, e a pessoa seguiu lendo do primário'
    })
    await item('num dia ruim, com a réplica 8 segundos atrás, quem gravou continua vendo', 'um prazo fixo aposta que a réplica nunca vai demorar mais do que ele', async () => {
      await bancos.atraso(8)
      const r = await gravarELer('dia ruim', 6000)
      return r.viu || 'seis segundos depois de gravar, a leitura foi para uma réplica que ainda não tinha a gravação. Em vez de contar tempo, pergunte à réplica até onde ela aplicou'
    })
  } finally {
    await servidor.parar()
    await bancos.parar()
  }
}
