// O histórico de quatro repositórios da Farol, de fevereiro a junho de 2026. Cada linha é um commit:
// [repositório, dia, autor, mensagem, mudanças, de quem ele é de verdade].
// Uma mudança é [arquivo, linha a acrescentar], [arquivo, trecho, troca] ou [arquivo, null] para apagar.
// A última coluna só existe nos commits sem tarefa na mensagem: é o que o diff revela.

export const COMMITS = [
  ['site', '2026-02-02', 'ana', 'começa o site (T-1)', [
    ['src/receber.js', "// A porta do site: guarda o que o motor do aluno envia.\nexport function receber(evento, banco) {\n  if (evento.tipo === 'aula') banco.aulas.push({ aluno: evento.aluno, aula: evento.aula, data: evento.feitoEm })\n}\n"],
    ['src/pagina.css', 'body { font-family: sans-serif }\n'],
    ['src/pagina.js', 'export const titulo = (aula) => `Aula ${aula}`\n'],
  ]],
  ['conteudo', '2026-02-06', 'bia', 'primeira aula (T-4)', [['aulas/01-medir/aula.md', '# Medir antes de opinar\n']]],
  ['painel', '2026-02-10', 'teo', 'começa o painel (T-2)', [
    ['src/turma.js', "// A tabela que a equipe vê.\nexport const colunas = ['aluno', 'aula']\nexport const data = (linha) => linha.feitoEm\n"],
    ['src/graficos.js', "export const cores = ['#225', '#252']\n"],
  ]],
  ['motor', '2026-02-17', 'caio', 'começa o motor (T-3)', [
    ['src/evento.js', "// O que o motor envia quando o aluno termina alguma coisa.\nexport const aula = (aluno, aula) => ({ tipo: 'aula', aluno, aula, feitoEm: agora() })\nconst agora = () => new Date().toISOString()\n"],
    ['src/enviar.js', "export const enviar = (evento) => fetch('https://farol.test/eventos', { method: 'POST', body: JSON.stringify(evento) })\n"],
  ]],

  ['motor', '2026-03-03', 'caio', 'envia o progresso por aula (T-12)', [['src/evento.js', "export const progresso = (aluno, aula, passo) => ({ tipo: 'progresso', aluno, aula, passo })\n"]]],
  ['site', '2026-03-04', 'ana', 'guarda o progresso (T-12)', [['src/receber.js', "export const progresso = (e) => ({ aluno: e.aluno, aula: e.aula, passo: e.passo })\n"]]],
  ['site', '2026-03-06', 'ana', 'menu cabe no celular (T-14)', [['src/pagina.css', 'nav { display: flex }\n']]],
  ['conteudo', '2026-03-06', 'bia', 'aula sobre média e mediana (T-13)', [['aulas/02-media/aula.md', '# Média e mediana\n']]],
  ['painel', '2026-03-09', 'teo', 'mostra em que passo cada aluno está (T-12)', [['src/turma.js', "colunas.push('passo')\n"]]],
  ['motor', '2026-03-10', 'caio', 'reenvia quando a rede cai', [['src/enviar.js', "export const esperar = (tentativa) => Math.min(60, 2 ** tentativa)\n"]], 'sozinho'],
  ['conteudo', '2026-03-13', 'bia', 'exercícios da aula 2 (T-16)', [['aulas/02-media/aula.md', '\n## Exercício\n\nQual das duas muda mais com um valor extremo?\n'], ['aulas/02-media/gabarito.md', 'A média.\n']]],
  ['motor', '2026-03-17', 'caio', 'envia a nota de clareza (T-15)', [['src/evento.js', "export const entrega = (aluno, aula, testes, clareza) => ({ tipo: 'entrega', aluno, aula, testes, clareza })\n"]]],
  ['site', '2026-03-18', 'ana', 'nota considera a clareza (T-15)', [['src/receber.js', "export const nota = (e) => e.testes * 0.7 + e.clareza * 0.3\n"]]],
  ['site', '2026-03-20', 'bia', 'contraste do texto (T-18)', [['src/pagina.css', 'p { color: #222 }\n']]],
  ['conteudo', '2026-03-20', 'bia', 'tira o gabarito que foi junto (T-17)', [['aulas/02-media/gabarito.md', null]]],
  ['painel', '2026-03-24', 'teo', 'coluna de clareza (T-15)', [['src/turma.js', "colunas.push('clareza')\n"]]],
  ['site', '2026-03-27', 'ana', 'imagem de abertura (T-21)', [['src/pagina.css', 'header { min-height: 12rem }\n']]],
  ['conteudo', '2026-03-27', 'bia', 'aula sobre gráficos (T-20)', [['aulas/03-grafico/aula.md', '# O gráfico que não mente\n']]],
  ['site', '2026-03-31', 'ana', 'turma tem turno (T-19)', [['src/receber.js', "export const turno = (e) => e.turno ?? 'não informado'\n"]]],

  ['painel', '2026-04-02', 'teo', 'filtra a turma por turno (T-19)', [['src/turma.js', "export const doTurno = (linhas, turno) => linhas.filter((l) => l.turno === turno)\n"]]],
  ['motor', '2026-04-07', 'caio', 'ajuste pequeno', [['src/evento.js', "export const comTurno = (evento, turma) => ({ ...evento, turno: turma.turno })\n"]], 'T-19'],
  ['site', '2026-04-10', 'ana', 'rodapé novo (T-24)', [['src/pagina.css', 'footer { padding: 2rem }\n']]],
  ['conteudo', '2026-04-10', 'bia', 'aula sobre amostra (T-22)', [['aulas/04-amostra/aula.md', '# Amostra\n']]],
  ['motor', '2026-04-14', 'caio', 'avisa quando o aluno termina o curso (T-23)', [['src/evento.js', "export const fim = (aluno, curso) => ({ tipo: 'fim-do-curso', aluno, curso })\n"]]],
  ['site', '2026-04-15', 'ana', 'emite o certificado (T-23)', [['src/receber.js', "export const certificado = (e) => e.tipo === 'fim-do-curso' && { aluno: e.aluno, curso: e.curso }\n"]]],
  ['conteudo', '2026-04-17', 'bia', 'corrige digitação', [['aulas/04-amostra/aula.md', '# Amostra', '# Amostra e população']], 'sozinho'],
  ['painel', '2026-04-21', 'teo', 'conta os certificados da turma (T-23)', [['src/turma.js', "export const certificados = (linhas) => linhas.filter((l) => l.certificado).length\n"]]],
  ['site', '2026-04-24', 'ana', 'troca a cor do botão', [['src/pagina.css', 'button { background: #146 }\n']], 'sozinho'],
  ['conteudo', '2026-04-24', 'bia', 'aula sobre correlação (T-25)', [['aulas/05-correlacao/aula.md', '# Correlação\n']]],
  ['painel', '2026-04-28', 'teo', 'gráfico por semana (T-26)', [['src/graficos.js', 'export const porSemana = (linhas) => Object.groupBy(linhas, (l) => l.semana)\n']]],

  ['site', '2026-05-05', 'ana', 'a data da aula passa a se chamar concluidoEm (T-27)', [['src/receber.js', 'data: evento.feitoEm', 'data: evento.concluidoEm ?? evento.feitoEm']]],
  ['motor', '2026-05-06', 'caio', 'envia concluidoEm (T-27)', [['src/evento.js', 'feitoEm: agora()', 'concluidoEm: agora()']]],
  ['site', '2026-05-07', 'ana', 'aula aceita bloco de vídeo (T-28)', [['src/pagina.js', "export const video = (linha) => linha.startsWith('::video ')\n"]]],
  ['conteudo', '2026-05-08', 'bia', 'aula 5 usa o bloco de vídeo (T-28)', [['aulas/05-correlacao/aula.md', '\n::video correlacao-em-dois-minutos\n']]],
  ['painel', '2026-05-11', 'teo', 'conserta a coluna vazia', [['src/turma.js', 'linha.feitoEm', 'linha.concluidoEm']], 'T-27'],
  ...['motor', 'site', 'painel', 'conteudo'].map((r) => [r, '2026-05-12', 'caio', 'todos passam a usar o mesmo formatador (T-30)', [['.editorconfig', 'root = true\n[*]\nindent_size = 2\n']]]),
  ['site', '2026-05-15', 'ana', 'página de perguntas frequentes (T-35)', [['src/pagina.js', "export const perguntas = ['Como instalo?']\n"]]],
  ['conteudo', '2026-05-15', 'bia', 'aula sobre causa (T-29)', [['aulas/06-causa/aula.md', '# Causa\n']]],
  ['motor', '2026-05-19', 'caio', 'envia a nota da explicação (T-31)', [['src/evento.js', "export const comExplicacao = (evento, explicacao) => ({ ...evento, versao: 2, explicacao })\n"]]],
  ['site', '2026-05-20', 'ana', 'nota considera a explicação (T-31)', [['src/receber.js', "export const notaNova = (e) => e.testes * 0.5 + e.clareza * 0.2 + e.explicacao * 0.3\n"]]],
  ['conteudo', '2026-05-22', 'bia', 'revisão das aulas 1 a 3 (T-32)', [['aulas/01-medir/aula.md', '\nMeça duas vezes.\n']]],
  ['painel', '2026-05-26', 'teo', 'coluna de explicação (T-31)', [['src/turma.js', "colunas.push('explicacao')\n"]]],
  ['motor', '2026-05-27', 'caio', 'instala sem pedir administrador (T-39)', [['src/instalar.js', "export const pasta = (casa) => `${casa}/.farol`\n"]]],
  ['site', '2026-05-29', 'ana', 'título da aba por aula (T-37)', [['src/pagina.js', 'export const aba = (aula) => `${titulo(aula)} | Farol`\n']]],
  ['conteudo', '2026-05-29', 'bia', 'prova final (T-33)', [['provas/final.md', '# Prova final\n']]],

  ['site', '2026-06-02', 'ana', 'matrícula pode ser trancada (T-34)', [['src/receber.js', "export const ativa = (matricula) => matricula.situacao !== 'trancada'\n"]]],
  ['painel', '2026-06-03', 'teo', 'esconde quem trancou (T-34)', [['src/turma.js', "export const ativos = (linhas) => linhas.filter((l) => l.situacao !== 'trancada')\n"]]],
  ['conteudo', '2026-06-05', 'bia', 'leituras da semana (T-36)', [['aulas/06-causa/aula.md', '\n## Leituras\n']]],
  ['painel', '2026-06-09', 'teo', 'baixa a turma em planilha (T-38)', [['src/graficos.js', "export const planilha = (linhas) => linhas.map((l) => Object.values(l).join(';')).join('\\n')\n"]]],
]

export const REPOS = ['motor', 'site', 'painel', 'conteudo']
// Troca mecânica em todos os repositórios: prova que existem quatro, e não que um depende do outro.
export const MECANICA = 'T-30'
export const PARES = [['motor', 'site'], ['motor', 'painel'], ['site', 'painel'], ['site', 'conteudo']]

const tarefaDe = ([, , , mensagem, , verdade]) => mensagem.match(/T-\d+/)?.[0] ?? verdade

// Em quantas tarefas os dois sistemas mudaram de verdade.
export function emComum(a, b) {
  const de = (r) => new Set(COMMITS.filter((c) => c[0] === r).map(tarefaDe).filter((t) => t !== 'sozinho' && t !== MECANICA))
  return [...de(a)].filter((t) => de(b).has(t)).length
}
