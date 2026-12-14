// Um dia na Farol: alguns motores enviam entregas, e cada sistema diz o que entendeu.  node ver.ts
import * as antigo from './motor/antigo.ts'
import * as atual from './motor/atual.ts'
import { receber } from './site/receber.ts'
import { paginaDoAluno } from './site/pagina.ts'
import { turma } from './painel/turma.ts'
import { paraOlhar } from './painel/para-olhar.ts'

const dia = [
  { quem: 'lia', motor: 'antigo', texto: antigo.montarEntrega({ aluno: 'lia', aula: '1.2', testes: 8, clareza: 5, explicacao: 9 }) },
  { quem: 'noa', motor: 'antigo', texto: antigo.montarEntrega({ aluno: 'noa', aula: '1.2', testes: 6, clareza: 9, explicacao: 8 }) },
  { quem: 'rui', motor: 'atual', texto: atual.montarEntrega({ aluno: 'rui', aula: '1.2', testes: 9, clareza: 6, explicacao: 4 }) },
  { quem: 'ivo', motor: '?', texto: '{"tipo":"entrega","aluno":"ivo","aula":"1.2","testes":"oito","clareza":7}' },
  { quem: 'gil', motor: '?', texto: '{"versao":3,"tipo":"entrega","aluno":"gil","aula":"1.2","medidas":[["testes",9],["clareza",8]]}' },
  { quem: '(ninguém)', motor: '?', texto: '<html><body>502 Bad Gateway</body></html>' },
]

const mostrar = (r: { nota: number; situacao: string } | null | undefined) => (r ? `${r.nota} ${r.situacao}` : '-')
const linhas = dia.map(({ quem, motor, texto }) => {
  let porta: string
  try { porta = String(receber(texto).status) } catch (e) { porta = `caiu: ${(e as Error).name}` }
  let notaDoMotor = '-'
  try { notaDoMotor = String(JSON.parse(texto).nota ?? '-') } catch { /* não é JSON */ }
  return { quem, motor, 'o motor diz': notaDoMotor, porta }
})
const naTurma = turma()
console.table(linhas.map((l) => ({
  ...l,
  'o aluno vê (site)': mostrar(paginaDoAluno(l.quem)),
  'a equipe vê (painel)': mostrar(naTurma.find((t) => t.aluno === l.quem)),
})))

const lista = paraOlhar()
console.log(`\nPara alguém olhar: ${lista.length}`)
for (const s of lista) console.log(`- ${s.motivo}\n  ${s.texto}`)
