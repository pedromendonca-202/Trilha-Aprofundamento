// Não mexa. Um "modelo de embedding" de mentira: texto entra, saem 64 números.
//
// Um modelo de verdade aprendeu, lendo muito texto, que "desmarcar" e "cancelar" ficam perto. Aqui essa vizinhança foi
// escrita à mão, na lista abaixo. O resto se parece: ele junta o que tem o mesmo sentido, e quase não enxerga nome
// próprio, código e número, que para ele são só ruído.
import { createHash } from 'node:crypto'

const ASSUNTOS = {
  desistir: 'cancel desmarc desist imprevist',
  faltar: 'falt esquec comparec ausen',
  prazo: 'anteced prazo aviso avis cima',
  dinheiro: 'pag cobr preco valor cust taxa multa dinheir gratuit perc perd',
  devolver: 'devol reembols estorn encerr volta',
  parcelar: 'parcel vezes divid credito cartao cartoes debito pix juros',
  plano: 'conveni plano operadora saude unimed',
  maquininha: 'maquininh senha comprovant venda sinal erro codig mensagem',
  atraso: 'atras toler minut demor transit esper',
  nota: 'nota recibo imposto fiscal cpf',
  gravidez: 'gravid gestant gravidez amament lactant obstetr bebe',
  crianca: 'crianc menor filh adolesc infantil idade anos pais',
  acompanhar: 'acompanh responsav presente sozinh junto',
  rosto: 'pele rosto face poro cravo espinh',
  preparo: 'antes prepar suspend maquiagem',
  depois: 'depois apos normal recuper',
  vermelho: 'vermelh ardor arder ardend coc coceir irrit inch bolha alerg reac',
  produto: 'serum creme gel sabonet peeling acido filtro produt',
  tom: 'tom louro castanh oxidant volumes',
  privado: 'prontuari dados sigil privac foto fotos publi autoriz',
  papel: 'copia document historico relatori',
  carro: 'estacion carro vaga garagem zona dirig',
  acesso: 'elevador rampa cadeir escada acessibil andar mobilid',
  horario: 'horari segunda sabado domingo abr abre fecha funciona dias',
  plantao: 'plantao noite madrugad urgenc emergenc fim socorr',
  cabelo: 'cabel fio mecha colora clare pint raiz shampoo tint loira',
  unha: 'unha esmalt manicur alicat alongament',
  higiene: 'esteriliz autoclav descart limpo higien micose',
  casamento: 'noiv casament festa cerimon penteado',
  brinde: 'vale-presente vale presentear gorjet aniversari',
  pacote: 'pacot sess escov',
  bicho: 'cachorr animai guia',
  lugar: 'endereco rua local salao deslocament domicili',
  sol: 'sol praia bronz queimad solar',
}
const D = 64
const numeros = (nome) => {
  const v = []
  for (let i = 0; v.length < D; i++) for (const b of createHash('sha256').update(`${nome}#${i}`).digest()) v.push(b / 127.5 - 1)
  return unitario(v.slice(0, D))
}
const unitario = (v) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n) }
const radicais = Object.entries(ASSUNTOS).flatMap(([a, l]) => l.split(' ').map((r) => [r, a])).sort((x, y) => y[0].length - x[0].length)
const vetores = new Map(Object.keys(ASSUNTOS).map((a) => [a, numeros(a)]))
const palavras = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9][a-z0-9.-]*/g) ?? []

export function embedding(texto) {
  const soma = new Array(D).fill(0)
  const somar = (v, peso) => { for (let i = 0; i < D; i++) soma[i] += v[i] * peso }
  const conta = new Map()
  for (const p of palavras(texto)) {
    const assunto = radicais.find(([r]) => (r.length < 5 ? p === r || p === `${r}s` || (r.length > 2 && p.startsWith(r) && p.length <= r.length + 3) : p.startsWith(r)))?.[1]
    if (assunto) conta.set(assunto, (conta.get(assunto) ?? 0) + 1)
    else if (p.length > 3 || /\d/.test(p)) somar(numeros(`ruido:${p}`), 0.04)
  }
  for (const [a, n] of conta) somar(vetores.get(a), Math.sqrt(n)) // repetir a palavra ajuda cada vez menos
  return unitario(soma)
}
