import fs from 'node:fs'
import path from 'node:path'
import { alcance, escreve, quemRevisa, regrasDeDono, sair, trava } from './material/simular.mjs'

export const titulo = 'o que para e o que fica aberto quando alguém sai'

export function preparar(ctx) {
  ctx.copiar('material')
  ctx.copiar('LEIA.md', 'LEIA.md')
}

const lerSe = (arq) => { try { return fs.readFileSync(arq, 'utf8').replace(/\r\n/g, '\n') } catch { return null } }
const daqui = (ctx, arq) => lerSe(path.join(ctx.origem, 'material', arq))
const escrito = (v) => typeof v === 'string' && v.replace(/[_\s.-]/g, '').length > 2
const palavras = (v) => (typeof v === 'string' ? v.match(/[\p{L}\p{N}]{2,}/gu) ?? [] : []).length
const mesmos = (a, b) => [...a].sort().join() === [...b].sort().join()

function secoes(md) {
  return Object.fromEntries(md.split(/^## +/m).slice(1).map((p) => { const [t, ...resto] = p.split('\n'); return [t.trim(), resto.join('\n').trim()] }))
}

// Um caminho que a regra deveria cobrir, para ver se ela ainda manda em alguma coisa.
const exemploDe = (padrao) => padrao.replace(/^\//, '').replace(/\*+/g, 'exemplo').replace(/\/$/, '/exemplo')

export async function conferir(ctx) {
  const { item } = ctx
  const trabalho = JSON.parse(daqui(ctx, 'trabalho.json'))
  const antes = JSON.parse(daqui(ctx, 'acessos.json'))
  let a = null
  await item('acessos.json continua sendo a Farol inteira', 'o arquivo não abre como JSON: procure vírgula sobrando ou aspas faltando', async () => {
    const lido = JSON.parse(ctx.ler('acessos.json'))
    if (!mesmos(lido.organizacao.membros, antes.organizacao.membros)) return 'as quatro pessoas continuam trabalhando lá: mude o que cada uma pode, e não quem existe'
    for (const parte of ['repositorios', 'servicos']) if (!mesmos(Object.keys(lido[parte]), Object.keys(antes[parte]))) return `em "${parte}" falta ou sobra alguém. Nada some: muda de conta, de dono ou é arquivado`
    if (!mesmos(lido.credenciais.map((c) => c.nome), antes.credenciais.map((c) => c.nome))) return 'as três credenciais continuam existindo, com o mesmo nome: mude o tipo, de quem é, ou quem conhece'
    const contas = [...lido.organizacao.donos, ...Object.values(lido.servicos).flatMap((s) => [...s.donos, ...s.outros])]
    const estranhas = contas.filter((c) => !lido.organizacao.membros.includes(c))
    if (estranhas.length) return `${estranhas[0]} não é uma pessoa da Farol. Um login dividido por todos não tem dono, e ninguém sai dele`
    a = lido
    return true
  })

  const comA = (teste) => async () => (a ? teste() : 'conserte antes o acessos.json')
  const pessoas = antes.organizacao.membros

  await item('quem quer que saia, nada para', '', comA(() => {
    const pior = pessoas.map((p) => [p, sair(a, p).para]).find(([, para]) => para.length)
    return !pior || `se ${pior[0]} sair: ${pior[1][0]}${pior[1].length > 1 ? ` (e mais ${pior[1].length - 1})` : ''}. Veja com: node labs/2.4/simular.mjs sair ${pior[0]}`
  }))
  await item('quem quer que saia, o roteiro fecha tudo o que ficou aberto', '', comA(() => {
    const pior = pessoas.map((p) => [p, sair(a, p).aberto]).find(([, aberto]) => aberto.length)
    return !pior || `se ${pior[0]} sair: ${pior[1][0]}${pior[1].length > 1 ? ` (e mais ${pior[1].length - 1})` : ''}. Um passo do roteiro precisa de alguém que fique e que consiga fazer`
  }))
  await item('ninguém pode mais, nem menos, do que o trabalho pede', '', comA(() => {
    const r = alcance(a, trabalho)
    const total = r.sobra.length + r.falta.length
    return !total || `${[...r.falta, ...r.sobra][0]}${total > 1 ? ` (e mais ${total - 1})` : ''}. Veja com: node labs/2.4/simular.mjs alcance`
  }))
  await item('os donos foram escolhidos, e o porquê está escrito', '', comA(() => {
    if (pessoas.every((p) => a.organizacao.donos.includes(p))) return 'se todo mundo é dono, os cargos não servem para nada'
    return palavras(a.organizacao.porqueDestesDonos) >= 3 || 'falta uma frase em porqueDestesDonos: por que estas pessoas, e não outras?'
  }))
  await item('onde o merge publica, a main tem trava de verdade', '', comA(() => {
    const regras = a.regrasDaMain
    for (const repo of Object.keys(a.repositorios).filter((r) => !a.repositorios[r].arquivado)) {
      const faltas = trava(a, repo)
      if (!faltas.length) continue
      if (trabalho.publicaSozinho.includes(repo)) return `${repo}: ${faltas.join('; ')}`
      if (!escrito(regras.repositoriosSemTrava?.[repo])) return `${repo} está sem trava (${faltas[0]}). Ligue a trava ou diga em repositoriosSemTrava por que aceita ficar sem`
    }
    if (!Number.isInteger(regras.aprovacoes) || regras.aprovacoes < 0) return 'aprovacoes é um número: 0, 1...'
    if (regras.aprovacoes === 0 && !regras.exigirDonoDaPasta) return 'com aprovacoes 0 e exigirDonoDaPasta false, nenhum PR espera ninguém, nem o que mexe no banco. O CODEOWNERS fica só como convite'
    return palavras(regras.porqueDasAprovacoes) >= 3 || 'falta uma frase em porqueDasAprovacoes: o que a sua escolha impede, e o que ela custa?'
  }))
  await item('o que saiu de uso está arquivado, e só isso', '', comA(() => {
    for (const [repo, emUso] of Object.entries(trabalho.emUso)) {
      if (a.repositorios[repo].arquivado === emUso) return emUso ? `${repo} está em uso: arquivado, ninguém consegue mudar nada nele` : `${repo} saiu de uso e continua aceitando mudança. Alguém ainda vai consertar o repositório errado`
    }
    return true
  }))

  const github = path.join(ctx.modelo, '.github')
  const codeowners = lerSe(path.join(github, 'CODEOWNERS'))
  const regras = regrasDeDono(codeowners ?? '')
  // As pessoas que uma linha chama. Para o simulador, o modelo tem os mesmos acessos do repositório site.
  const chama = (dono) => {
    const nome = dono.replace(/^@/, '')
    if (!nome.includes('/')) return pessoas.includes(nome) && escreve(a, nome, 'site') ? [nome] : null
    const [org, time] = nome.split('/')
    const cargo = a.repositorios.site.acesso[time]
    return org === a.organizacao.nome && a.times[time] && ['write', 'maintain', 'admin'].includes(cargo) ? a.times[time] : null
  }
  await item('modelo/.github/CODEOWNERS: toda linha vale e tem dono que existe', '', comA(() => {
    if (codeowners === null) return 'o arquivo não existe ainda em modelo/.github'
    if (!regras.some((r) => r.padrao !== '*')) return 'nenhuma pasta tem dono próprio: onde, neste projeto, um erro custa caro?'
    for (const r of regras) {
      const manda = quemRevisa(regras, exemploDe(r.padrao))
      if (manda && manda !== r) return `a linha ${r.linha} (${r.padrao}) nunca vale: a linha ${manda.linha} (${manda.padrao}) vem depois e casa com os mesmos arquivos`
      for (const d of r.donos) if (!chama(d)) return `linha ${r.linha}: ${d} não existe em acessos.json ou não tem write no site. O GitHub também ignora, sem avisar no PR`
    }
    return true
  }))
  await item('modelo/.github/CODEOWNERS: sempre há alguém além do autor', '', comA(() => {
    const vigia = quemRevisa(regras, '.github/CODEOWNERS')
    if (!vigia?.donos.length) return 'quem muda a pasta .github muda as próprias regras, e ela está sem dono'
    const so = regras.find((r) => r.donos.length && new Set(r.donos.flatMap((d) => chama(d) ?? [])).size < 2)
    return !so || `linha ${so.linha} (${so.padrao}): só uma pessoa é chamada. Quem aprova quando o PR é dela?`
  }))
  await item('o modelo de PR faz as perguntas que importam', '', async () => {
    const pr = lerSe(path.join(github, 'pull_request_template.md'))
    if (pr === null) return 'falta modelo/.github/pull_request_template.md'
    const perguntas = { 'por que mudou': /por\s?qu[eê]|motivo/i, 'como conferir': /confer|test/i, 'como voltar atrás': /volta|desfa|revert/i }
    const faltam = Object.keys(perguntas).filter((p) => !perguntas[p].test(pr))
    return !faltam.length || `falta perguntar: ${faltam.join('; ')}`
  })
  await item('o formulário de tarefa diz quando ela está pronta', '', async () => {
    const pasta = path.join(github, 'ISSUE_TEMPLATE')
    const nomes = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter((n) => /\.ya?ml$/.test(n) && !/^config\./.test(n)) : []
    if (!nomes.length) return 'falta um formulário .yml em modelo/.github/ISSUE_TEMPLATE'
    const problemas = nomes.map((n) => {
      const yml = lerSe(path.join(pasta, n))
      if (/^ *\t/m.test(yml)) return `${n}: YAML não aceita tabulação no começo da linha`
      const semTopo = ['name', 'description', 'body'].filter((c) => !new RegExp(`^${c}:`, 'm').test(yml))
      if (semTopo.length) return `${n}: o GitHub exige ${semTopo.join(' e ')} no primeiro nível`
      if (!/^\s*- type: *(textarea|input|dropdown|checkboxes)/m.test(yml) || !/^\s+label: *\S/m.test(yml)) return `${n}: falta um campo para preencher, com label`
      return /pront[ao]|aceite/i.test(yml) ? null : `${n}: falta perguntar como se sabe que a tarefa está pronta`
    })
    return problemas.includes(null) || problemas[0]
  })

  await item('guia/github.md está escrito com as suas palavras', '', async () => {
    const guia = lerSe(path.join(ctx.guia, 'github.md'))
    if (guia === null) return 'o arquivo não existe ainda: copie formularios/github.md para guia/github.md e preencha'
    const s = secoes(guia)
    const faltam = Object.keys(secoes(daqui(ctx, 'formularios/github.md'))).filter((t) => palavras((s[t] ?? '').replace(/<[^>]*>/g, '')) < 5)
    return !faltam.length || `falta preencher: ${faltam.join('; ')}`
  })
}
