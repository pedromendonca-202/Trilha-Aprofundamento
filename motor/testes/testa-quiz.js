// O quiz de módulo: banco codificado que só o script abre, pergunta impressa sem gabarito, resposta gravada antes da
// correção, ordem fixa, sem refazer, só perguntas fechadas, e o `concluir` que exige todas.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const cli = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const hook = (nome, payload) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const fila = () => require(path.join(cwd, '.claude', 'scripts', 'lib', 'fila')).ler();
const registro = () => estado().aulas.Q1.quiz;
const arqBanco = path.join(cwd, 'quiz', 'q1', 'banco');
const mapaArq = path.join(cwd, 'trilha', 'mapa.json');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// O teste lê o banco por fora, como quem escreve o quiz; o tutor não consegue.
const bruto = fs.readFileSync(arqBanco, 'utf8');
const banco = JSON.parse(Buffer.from(bruto, 'base64').toString('utf8'));
const total = banco.questoes.length;
const gabarito = (n) => banco.questoes.find((q) => q.n === n).gabarito;
// Todas as unidades antes do Q1 concluídas, à mão, para o quiz ser a unidade da vez sem atalho.
function noQ1() {
  cli('dev', 'reset', '--forcar');
  cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
  const e = estado();
  const mapa = JSON.parse(fs.readFileSync(mapaArq, 'utf8'));
  for (const a of mapa.aulas.slice(0, mapa.aulas.findIndex((x) => x.id === 'Q1'))) e.aulas[a.id] = { status: 'concluida', iniciada_em: null, concluida_em: new Date().toISOString(), milestones: {}, fluencia: null, sessoes: 1 };
  e.aula_atual = 'Q1';
  gravar(e);
}

try {
  // 1. Ponto de partida: sala conectada, no Q1, que o mapa reconhece como escrito.
  noQ1();
  confere('o banco da fixture tem só fechadas', banco.questoes.every((q) => q.tipo === 'fechada'), true);
  const status = cli('status').stdout;
  confere('o estado apresenta o quiz como quiz', /Quiz atual: Q1/.test(status) && /quiz-m1/.test(status), true);
  confere('o estado não trata o Q1 como não escrito', /ainda não foi escrita/.test(status), false);
  hook('inicio', { session_id: 'q', source: 'startup' });
  hook('atividade', { session_id: 'q' });
  confere('o primeiro turno abre o quiz como abre uma aula', estado().aulas.Q1.status, 'em_andamento');
  confere('quiz não recebe marco', cli('milestone', 'Q1', 'qualquer').status, 1);
  confere('quiz não tem resumo, e o resumir não sai com erro', [cli('resumir', 'Q1').status, fila().some((x) => x.tipo === 'aula.resumo')], [0, false]);
  confere('aula não é quiz', cli('quiz', '1.1').status, 1);

  // 2. A pergunta sai sem gabarito, e sair de novo é a mesma pergunta.
  const p1 = cli('quiz', 'Q1');
  confere('quiz Q1 imprime a pergunta 1', new RegExp(`Pergunta 1 de ${total}`).test(p1.stdout), true);
  confere('a pergunta traz as quatro alternativas', ['a)', 'b)', 'c)', 'd)'].every((l) => p1.stdout.includes(l)), true);
  confere('a pergunta não traz gabarito nem explicação', /gabarito|Resposta certa|Sobre a /i.test(p1.stdout), false);
  confere('quiz.inicio entra na fila uma vez', fila().filter((x) => x.tipo === 'quiz.inicio').length, 1);
  confere('chamar de novo repete a mesma pergunta', new RegExp(`Pergunta 1 de ${total}`).test(cli('quiz', 'Q1').stdout), true);
  confere('e não enfileira quiz.inicio de novo', fila().filter((x) => x.tipo === 'quiz.inicio').length, 1);

  // 3. Ordem fixa, letra válida, e a correção só depois de gravar.
  confere('responder fora de ordem é recusado', cli('quiz', 'Q1', 'responder', '2', 'b').status, 1);
  confere('letra inválida é recusada', cli('quiz', 'Q1', 'responder', '1', 'x').status, 1);
  confere('nada foi gravado pelas recusas', registro().respostas, {});
  const errada = ['a', 'b', 'c', 'd'].find((l) => l !== gabarito(1));
  const c1 = cli('quiz', 'Q1', 'responder', '1', errada);
  confere('responder grava e imprime a correção', c1.status === 0 && new RegExp(`Você respondeu: ${errada}`).test(c1.stdout), true);
  confere('a correção diz a certa', new RegExp(`Resposta certa: ${gabarito(1)}`).test(c1.stdout), true);
  confere('o segundo parágrafo é sobre a alternativa marcada', new RegExp(`Sobre a ${errada}:`).test(c1.stdout), true);
  confere('a pergunta seguinte vem no mesmo comando', new RegExp(`Pergunta 2 de ${total}`).test(c1.stdout), true);
  confere('o estado guarda alternativa e resultado', registro().respostas['1'].alternativa === errada && registro().respostas['1'].correta === false, true);
  const ev1 = fila().find((x) => x.tipo === 'quiz.resposta');
  confere('o evento sobe no contrato com o site: {quiz, n, resposta, certa}', ev1.dados, { quiz: 'Q1', n: 1, resposta: errada, certa: false });
  confere('e o envelope leva o quiz como unidade', ev1.aula, 'Q1');
  confere('não há refazer', cli('quiz', 'Q1', 'responder', '1', gabarito(1)).status, 1);
  confere('a resposta gravada continua a primeira', registro().respostas['1'].alternativa, errada);
  confere('concluir antes do fim é recusado', cli('concluir', 'Q1').status, 1);

  // 4. Acerto sai com uma linha, sem os parágrafos de erro. A letra aceita "B)" e maiúscula.
  const c2 = cli('quiz', 'Q1', 'responder', '2', gabarito(2).toUpperCase() + ')');
  confere('acerto imprime "Certo."', /Certo\./.test(c2.stdout), true);
  confere('acerto não imprime "Sobre a"', /Sobre a /.test(c2.stdout), false);
  for (let n = 3; n < total; n++) cli('quiz', 'Q1', 'responder', String(n), gabarito(n));
  const fim = cli('quiz', 'Q1', 'responder', String(total), gabarito(total));
  confere('a última resposta fecha o quiz', fim.status === 0 && /Quiz Q1 completo/.test(fim.stdout), true);
  confere('a nota do fim do Q1 usa a chave do módulo 1', /`revisitar-m1`/.test(fim.stdout), true);
  confere('o fechamento aponta a aula da pergunta errada', /Para revisitar: 1\.1 \(pergunta 1\)/.test(fim.stdout), true);
  const completo = fila().filter((x) => x.tipo === 'quiz.completo');
  confere('quiz.completo sobe uma vez, com acertos e o que revisitar', completo.map((x) => [x.dados.acertos, x.dados.total_fechadas, x.dados.erradas, x.dados.revisitar]), [[total - 1, total, [1], ['1.1']]]);
  confere('depois do fim, responder é recusado', cli('quiz', 'Q1', 'responder', '1', 'a').status, 1);

  // 5. Fecha com todas, aponta a 2.1, e o quiz concluído não reabre.
  const fecho = cli('concluir', 'Q1');
  confere('concluir Q1 passa com todas', fecho.status === 0 && /Quiz Q1 concluído/.test(fecho.stdout), true);
  confere('a próxima é a 2.1', estado().aula_atual, '2.1');
  confere('quiz.completo não sai de novo no concluir', fila().filter((x) => x.tipo === 'quiz.completo').length, 1);
  const fimQ1 = cli('quiz', 'Q1');
  confere('quiz concluído não imprime mais pergunta', fimQ1.status === 0 && /já foi concluído/.test(fimQ1.stdout) && !/Pergunta \d/.test(fimQ1.stdout), true);
  const st21 = cli('status').stdout;
  confere('a 2.1 sem skill é dita como não escrita, com franqueza', [/Aula atual: 2\.1/.test(st21), /ainda não foi escrita/.test(st21)], [true, true]);

  // 6. Atalho de teste: `dev fechar-tudo Q1` responde tudo com o gabarito, marcado.
  noQ1();
  cli('dev', 'fechar-tudo', 'Q1');
  confere('fechar-tudo deixa o quiz completo e marcado como teste', Object.keys(registro().respostas).length === total && registro().respostas['1'].teste === true, true);
  confere('e o concluir passa', cli('concluir', 'Q1').status, 0);

  // 7. Banco com pergunta que não é fechada é engano de quem escreveu: o quiz recusa, sem gabarito para corrigir.
  noQ1();
  const torto = { ...banco, questoes: [...banco.questoes, { n: total + 1, tipo: 'aberta', aulas: ['1.1'], enunciado: ['x'], pergunta: 'Explique.' }] };
  fs.writeFileSync(arqBanco, Buffer.from(JSON.stringify(torto)).toString('base64'));
  const recusa = cli('quiz', 'Q1');
  confere('banco com pergunta aberta: o quiz recusa e diz por quê', [recusa.status, /não é fechada/.test(recusa.stderr)], [1, true]);
  fs.writeFileSync(arqBanco, bruto);

  // 8. O Q1 é a última unidade do mapa cortado: o concluir diz que era a última, e o estado diz que o material acabou.
  const mapaInteiro = fs.readFileSync(mapaArq, 'utf8');
  const cortado = JSON.parse(mapaInteiro);
  cortado.aulas = cortado.aulas.slice(0, cortado.aulas.findIndex((a) => a.id === 'Q1') + 1);
  fs.writeFileSync(mapaArq, JSON.stringify(cortado, null, 2));
  noQ1();
  cli('dev', 'fechar-tudo', 'Q1');
  const fimMapa = cli('concluir', 'Q1');
  confere('concluir Q1 passa e diz que era a última do mapa', fimMapa.status === 0 && /Quiz Q1 concluído. Era a última do mapa/.test(fimMapa.stdout), true);
  const depois = cli('status');
  confere('depois da última unidade, o estado diz que o material acabou e não manda carregar o quiz', depois.status === 0 && /Fim do material escrito/.test(depois.stdout) && /invoque só a skill `tutor`/.test(depois.stdout) && !/quiz-m1/.test(depois.stdout), true);

  // 9. O material cresce depois da última unidade: a unidade da vez passa a ser a seguinte, no `status` e no início.
  fs.writeFileSync(mapaArq, mapaInteiro);
  const st2 = cli('status').stdout;
  confere('com o mapa crescido, o status aponta a 2.1 e não o Q1', [/Aula atual: 2\.1/.test(st2), /quiz-m1/.test(st2), /Fim do material/.test(st2)], [true, false, false]);
  confere('e a unidade da vez fica gravada', estado().aula_atual, '2.1');
  const e2 = estado();
  e2.aula_atual = 'Q1';
  gravar(e2);
  const ctx2 = JSON.parse(hook('inicio', { session_id: 'm2', source: 'startup' }).stdout).hookSpecificOutput.additionalContext;
  confere('o hook de início também avança, e a sessão nasce na 2.1', [estado().aula_atual, estado().sessao_atual.aula, /Aula atual: 2\.1/.test(ctx2), /`quiz-m1`/.test(ctx2)], ['2.1', '2.1', true, false]);
} finally {
  desmontar(ws);
}

console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
