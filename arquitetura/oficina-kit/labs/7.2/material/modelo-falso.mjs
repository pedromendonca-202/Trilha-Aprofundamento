// Não mexa. O "modelo" deste laboratório: regras que erram do jeito que um modelo erra. Ele não lê o gabarito.
//
// Ele reconhece quatro instruções no prompt, escritas com as suas palavras:
//   hoje         a data de hoje está no texto (o programa troca {{agora}} por ela)
//   vazio        o que não foi dito volta null, sem inventar. "Preencha sempre tudo" desfaz esta
//   expediente   o horário em que a clínica atende
//   ambigua      quando a frase cabe em mais de um dia, perguntar (ou devolver null)
// Sem a instrução, ele erra: às vezes sempre igual, às vezes só em algumas das tentativas, como um modelo de verdade.
import { createHash } from 'node:crypto'

export const ESQUEMA = {
  type: 'object',
  properties: {
    intencao: { type: 'string', enum: ['marcar', 'outro'] },
    servico: { type: ['string', 'null'] },
    data: { type: ['string', 'null'], description: 'AAAA-MM-DD, no fuso da clínica' },
    hora: { type: ['string', 'null'], description: 'HH:MM, no fuso da clínica' },
  },
  required: ['intencao', 'servico', 'data', 'hora'],
  additionalProperties: false,
}

const semAcento = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ')

export function instrucoesReconhecidas(prompt) {
  const p = semAcento(prompt)
  const aceitaVazio = /null|\bnul[oa]s?\b|vazi[oa]|em branco|(nao|nunca) (invente|adivinhe|chute|suponha)/.test(p)
  const mandaPreencher = /((?<!nem )sempre|todos os campos).{0,40}preench|(?<!nao |nunca |nem )preench\w*.{0,40}(sempre|todos os campos)/.test(p)
    || (/(nunca|nao) (devolva|deixe|use|mande)[^.]{0,30}(null|vazi|em branco)/.test(p) && !/(?<!nunca |nao )(devolva|deixe|use|retorne)[^.]{0,30}(null|vazi|em branco)/.test(p))
  const r = []
  if (/20\d\d-\d\d-\d\d/.test(p)) r.push('hoje')
  if (aceitaVazio && !mandaPreencher) r.push('vazio')
  if (/expediente|horario (de|do) (atendimento|funcionamento|comercial)|horario comercial|(atende|funciona|aberta?|abre)\w*.{0,30}\d{1,2} ?(h|:00|as|a)|da tarde|as \d"?[^.]{0,20}1\d(h|:00)/.test(p)) r.push('expediente')
  if (/(ambigu|duvida|certeza|mais de (um|uma)|dois (dias|sentidos)|duas (datas|leituras|interpretac)|"?sexta que vem).{0,140}(null|pergunt|confirm)|(null|pergunt|confirm).{0,140}(ambigu|duvida|certeza|mais de (um|uma)|dois (dias|sentidos)|duas (datas|leituras|interpretac))/.test(p)) r.push('ambigua')
  return r
}

const SERVICOS = ['limpeza de pele', 'consulta', 'retorno', 'avaliação', 'drenagem']
const SEMANA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
const iso = (d) => d.toISOString().slice(0, 10)
const mais = (d, dias) => new Date(d.getTime() + dias * 86_400_000)
const dois = (n) => String(n).padStart(2, '0')

function extrair(mensagem, prompt, sorte) {
  const m = semAcento(mensagem)
  const sabe = new Set(instrucoesReconhecidas(prompt))
  const servico = SERVICOS.find((s) => m.includes(semAcento(s))) ?? null
  if (!servico) return { intencao: 'outro', servico: null, data: null, hora: null }

  // Sem a data no prompt, o modelo supõe uma, da época em que foi treinado.
  const hoje = new Date(`${sabe.has('hoje') ? prompt.match(/20\d\d-\d\d-\d\d/)[0] : '2025-06-10'}T00:00:00Z`)
  let data = null
  const porDia = m.match(/(\d{1,2})\/(\d{1,2})/) // com dois dias na frase, ele pega o primeiro
  const nome = SEMANA.findIndex((s) => m.includes(s))
  if (porDia) data = `${sabe.has('hoje') ? iso(hoje).slice(0, 4) : '2027'}-${dois(porDia[2])}-${dois(porDia[1])}`
  else if (m.includes('depois de amanha')) data = iso(mais(hoje, 2))
  else if (m.includes('amanha')) data = iso(mais(hoje, 1))
  else if (m.includes('hoje')) data = iso(hoje)
  else if (nome >= 0) {
    const faltam = (nome - hoje.getUTCDay() + 7) % 7 || 7
    if (!m.includes('que vem')) data = iso(mais(hoje, faltam))
    else if (sabe.has('ambigua')) data = null
    else { const s = sorte(); data = s < 0.35 ? null : iso(mais(hoje, s < 0.7 ? faltam : faltam + 7)) }
  }

  let hora = null
  const h = m.replace(/\d{1,2}\/\d{1,2}/g, ' ').match(/(\d{1,2})(?:h(\d{2})?|:(\d{2}))|as (\d{1,2})( e meia)?/)
  if (h) {
    let n = Number(h[1] ?? h[4])
    const minutos = h[2] ?? h[3] ?? (h[5] ? '30' : '00')
    if (n < 12 && /da tarde|da noite/.test(m)) n += 12
    else if (h[4] && n < 8 && (sabe.has('expediente') || sorte() < 0.6)) n += 12 // "às 3": da tarde ou da madrugada?
    hora = `${dois(n)}:${minutos}`
  } else if (!sabe.has('vazio')) hora = /tarde|almoco/.test(m) ? '14:00' : '09:00' // ninguém disse a hora
  if (!data && !sabe.has('vazio') && !sabe.has('ambigua')) data = iso(mais(hoje, 1))
  return { intencao: 'marcar', servico, data, hora }
}

// O juiz. Com um critério vago, ele gosta de texto comprido e gentil. Com um critério concreto, procura a promessa.
function julgar(resposta, prompt) {
  const r = semAcento(resposta)
  if (!/confirm|promet|garant|marcad|reservad/.test(semAcento(prompt))) return r.length > 90 ? 'passa' : 'falha'
  const aberto = /(vai|falta|assim que|ainda).{0,40}confirm|confirma o horario|passei o pedido/.test(r)
  return !aberto && /marcad[oa]|confirmad[oa]|reservad[oa]|garantid[oa]/.test(r) ? 'falha' : 'passa'
}

export function criarModelo({ semente = '1' } = {}) {
  const vezes = new Map()
  return ({ corpo, texto }) => {
    const prompt = typeof corpo.system === 'string' ? corpo.system : (corpo.system ?? []).map((b) => b.text).join('\n')
    if (corpo.model.startsWith('juiz')) return julgar(texto, prompt)
    const chave = `${semente}|${prompt}|${texto}`
    const n = (vezes.get(chave) ?? 0) + 1
    vezes.set(chave, n)
    let i = 0
    const sorte = () => createHash('sha256').update(`${chave}|${n}|${i++}`).digest().readUInt32BE(0) / 2 ** 32
    return JSON.stringify(extrair(texto, prompt, sorte))
  }
}
