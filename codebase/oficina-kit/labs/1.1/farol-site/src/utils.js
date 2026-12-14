import { cidades } from './dados/cidades.js'

export function escapar(texto) {
  return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function molde(titulo, corpo) {
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>${escapar(titulo)}</title>${menu()}<main>${corpo}</main></html>`
}

export function menu() {
  const itens = [
    ['/', 'Início'],
    ['/aula', 'Aula'],
    ['/turma', 'Turma'],
    ['/certificado', 'Certificado'],
  ]
  return `<nav>${itens.map(([href, nome]) => `<a href="${href}">${nome}</a>`).join(' ')}</nav>`
}

export function dataCurta(d) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }).format(new Date(d))
}

export function hoje() {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())
}

export function porcentagem(feitas, total) {
  if (!total) return '0%'
  return `${Math.round((feitas / total) * 100)}%`
}

export function barra(feitas, total) {
  const cheia = Math.round((feitas / total) * 10)
  return `<p>${'#'.repeat(cheia)}${'.'.repeat(10 - cheia)} ${porcentagem(feitas, total)}</p>`
}

export function duracao(segundos) {
  const minutos = Math.round(segundos / 60)
  if (minutos < 60) return `${minutos} min`
  return `${Math.floor(minutos / 60)} h ${minutos % 60} min`
}

export function media(notas) {
  if (!notas.length) return 0
  const soma = notas.reduce((s, n) => s + n, 0)
  return Math.round((soma / notas.length) * 10) / 10
}

export function situacao(notas) {
  const m = media(notas)
  if (m >= 7) return 'aprovado'
  if (m >= 5) return 'recuperação'
  return 'reprovado'
}

export function cidadeDe(codigo) {
  const c = cidades.find((x) => x.codigo === codigo)
  return c ? `${c.nome} (${c.uf})` : 'não informada'
}

export function montarEvento(tipo, dados) {
  return { tipo, dados, quando: new Date().toISOString(), destino: process.env.FAROL_ENDERECO_EVENTOS || null }
}

export async function enviarEvento(evento) {
  if (!evento.destino) return false
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      const r = await fetch(evento.destino, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(evento) })
      if (r.ok) return true
    } catch {
      // tenta de novo
    }
  }
  return false
}

export function slug(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function iniciais(nome) {
  return nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

export function plural(n, um, varios) {
  return `${n} ${n === 1 ? um : varios}`
}

export function primeiroNome(nome) {
  return nome.trim().split(/\s+/)[0]
}
