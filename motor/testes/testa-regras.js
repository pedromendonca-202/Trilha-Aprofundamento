// As regras de cada unidade. O marco só vale para a unidade da vez; o `concluir` exige os marcos e, onde o mapa pede
// (`fluencia: true`), a fluência registrada; a aula com `fluencia: false` fecha sem ela; o projeto fecha só com os
// marcos, sem resumo; e o `resumir` separa a seção "Onde melhorar" em `melhorar[]`.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const cli = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
// O `concluir` com a cobrança do resumo ligada, como na sala de verdade.
const cliCobrando = (...args) => {
  const env = { ...process.env };
  delete env.TRILHA_RESUMO_LIVRE;
  return spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env });
};
const hook = (nome, payload) => spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const fila = () => fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const mapa = JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'mapa.json'), 'utf8'));
const texto = (r) => (r.stderr || '') + (r.stdout || '');
const iso = (ms) => new Date(ms).toISOString();

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// A unidade `id` é a da vez, com as anteriores concluídas e `marcos` dela fechados (todos, por padrão).
function naUnidade(id, { marcos, fluencia = null } = {}) {
  const e = estado();
  const i = mapa.aulas.findIndex((a) => a.id === id);
  e.aulas = {};
  for (const a of mapa.aulas.slice(0, i)) e.aulas[a.id] = { status: 'concluida', iniciada_em: null, concluida_em: iso(Date.now() - 3600000), milestones: {}, fluencia: null, sessoes: 1 };
  const ids = marcos || (mapa.aulas[i].milestones || []).map((m) => m.id);
  e.aulas[id] = { status: 'em_andamento', iniciada_em: iso(Date.now()), concluida_em: null, milestones: Object.fromEntries(ids.map((m) => [m, iso(Date.now())])), fluencia, sessoes: 1 };
  e.aula_atual = id;
  e.sessao_atual = null;
  gravar(e);
}

try {
  cli('dev', 'reset', '--forcar');
  cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);

  // 1. O marco é da unidade da vez. O de outra unidade, adiante ou atrás, é recusado com a da vez no recado, e nada
  // se grava nem sobe.
  naUnidade('0.1', { marcos: [] });
  const antes = fila().length;
  let r = cli('milestone', '1.1', 'ameaca');
  confere('marco de unidade que não é a da vez é recusado', r.status, 1);
  confere('e o recado diz qual é a da vez', /unidade da vez é a 0\.1/.test(texto(r)), true);
  confere('e nada se grava', [estado().aulas['1.1'], fila().slice(antes).filter((x) => x.tipo === 'milestone').length], [undefined, 0]);
  confere('o marco da unidade da vez passa', cli('milestone', '0.1', 'o-formato').status, 0);
  // A que ficou para trás aberta (um `dev ir` de quem testa): também não recebe marco.
  naUnidade('1.2', { marcos: [] });
  { const e = estado(); e.aulas['1.1'] = { ...e.aulas['1.1'], status: 'em_andamento', concluida_em: null }; gravar(e); }
  r = cli('milestone', '1.1', 'ameaca');
  confere('marco de unidade que ficou para trás também é recusado', [r.status, /unidade da vez é a 1\.2/.test(texto(r))], [1, true]);

  // 2. O concluir exige os marcos e, com `fluencia: true`, a fluência.
  naUnidade('1.1', { marcos: ['ameaca'] });
  r = cli('concluir', '1.1');
  confere('com marco pendente, concluir recusa', [r.status, /milestones pendentes: superficie, defesa/.test(texto(r))], [1, true]);
  naUnidade('1.2');
  r = cli('concluir', '1.2');
  confere('aula com fluencia: true, sem fluência registrada, não conclui', [r.status, /fluência não registrada/.test(texto(r))], [1, true]);
  confere('e continua aberta', estado().aulas['1.2'].status, 'em_andamento');

  // 3. Aula com `fluencia: false` fecha com os marcos, sem fluência.
  naUnidade('1.1');
  r = cli('concluir', '1.1');
  confere('aula com fluencia: false fecha sem fluência', [r.status, estado().aulas['1.1'].status, estado().aula_atual], [0, 'concluida', '1.2']);

  // 4. Projeto: só marcos, sem resumo, e com a cobrança do resumo ligada. Sem os marcos, não fecha.
  naUnidade('P2', { marcos: [] });
  hook('inicio', { session_id: 'p2', source: 'startup' });
  hook('atividade', { session_id: 'p2' });
  const ctx = cli('status').stdout;
  confere('o estado apresenta o projeto como projeto, com a skill dele', [/Projeto atual: P2 Projeto do módulo 2/.test(ctx), /skill `projeto-m2`/.test(ctx)], [true, true]);
  r = cliCobrando('concluir', 'P2');
  confere('projeto sem os marcos não fecha', [r.status, /milestones pendentes: escopo, entrega/.test(texto(r))], [1, true]);
  confere('o marco do projeto passa', [cli('milestone', 'P2', 'escopo').status, cli('milestone', 'P2', 'entrega').status], [0, 0]);
  const fechamento = cli('status').stdout;
  confere('com os marcos todos, o projeto retoma no fechamento, sem pedir resumo', [/Retomada no fechamento/.test(fechamento), /sem o resumo da aula: ele só se escreve/.test(fechamento)], [true, false]);
  const antesP2 = fila().length;
  r = cliCobrando('concluir', 'P2');
  confere('projeto com os marcos fecha de primeira, sem resumo', [r.status, /resumo/i.test(texto(r)), estado().aulas.P2.status], [0, false, 'concluida']);
  confere('e diz que o projeto foi concluído', /Projeto P2 concluído\./.test(r.stdout), true);
  confere('a conclusão sobe, sem resumo nenhum', fila().slice(antesP2).map((x) => x.tipo).filter((t) => /^aula\./.test(t)), ['aula.conclusao']);
  r = cli('resumir', 'P2');
  confere('resumir num projeto não registra nada e não sai com erro', [r.status, /projeto não tem resumo/.test(r.stdout), fila().some((x) => x.tipo === 'aula.resumo')], [0, true, false]);

  // 5. O resumir separa "### Onde melhorar" em `melhorar[]`, com título e texto, e o guarda junto nas anotações.
  const RESUMO = `## Resumo da aula 1.3 · Entrada que vira comando

> **A ideia:** toda entrada é dado até prova em contrário; quem a transforma em comando abre a porta.

### O que foi explicado
- **Injeção.** O texto do usuário chega ao interpretador como parte do comando.

### Conceitos
- **Consulta parametrizada.** O valor vai separado do comando, e o banco nunca o lê como SQL.

### Onde melhorar
- **Separar validação de codificação.** Você tratou as duas como a mesma coisa: validar decide o que entra, codificar decide como sai.
- **Ler a mensagem de erro do banco.** Ela já dizia onde a aspa quebrou a consulta.

### Para revisar
- **Codificação na saída.** Releia o marco 3.
`;
  naUnidade('1.3');
  fs.mkdirSync(path.join(cwd, 'trilha', 'tmp'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'trilha', 'tmp', 'resumo-1.3.md'), RESUMO);
  r = cli('resumir', '1.3', 'arquivo=trilha/tmp/resumo-1.3.md');
  const ev = fila().filter((x) => x.tipo === 'aula.resumo' && x.dados.aula === '1.3').at(-1);
  const MELHORAR = [
    { titulo: 'Separar validação de codificação', texto: 'Você tratou as duas como a mesma coisa: validar decide o que entra, codificar decide como sai.' },
    { titulo: 'Ler a mensagem de erro do banco', texto: 'Ela já dizia onde a aspa quebrou a consulta.' },
  ];
  confere('resumir registra o resumo', [r.status, /Resumo da aula 1\.3 registrado/.test(r.stdout)], [0, true]);
  confere('aula.resumo sobe com melhorar: [{titulo, texto}]', ev && ev.dados.melhorar, MELHORAR);
  confere('a seção não engole a seguinte nem a anterior', [ev && ev.dados.revisar.length, ev && ev.dados.conceitos.length], [1, 1]);
  const guardado = JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'anotacoes', '1.3.json'), 'utf8'));
  confere('e fica guardado nas anotações', guardado.melhorar, MELHORAR);

  // 6. Ordem rígida pelo chat: o `registrar` é liberado no allow e roda sem pergunta, então só aceita os tipos que não
  // são progresso, e o token que alguém colou no chat não sobe nele.
  naUnidade('0.1', { marcos: [] });
  const antesReg = fila().length;
  r = cli('registrar', 'aula.conclusao', 'aula=1.8');
  confere('registrar aula.conclusao é recusado', [r.status, /feedback/.test(texto(r))], [1, true]);
  for (const tipo of ['milestone', 'quiz.completo', 'quiz.resposta', 'aula.inicio', 'fluencia', 'aula.resumo', 'acesso.conexao', 'dev.ir']) {
    confere(`registrar ${tipo} é recusado`, cli('registrar', tipo, 'aula=1.8').status, 1);
  }
  confere('e nada do que foi recusado entra na fila', fila().length, antesReg);
  r = cli('registrar', 'feedback', `texto=o token dele é ${TOKEN}, anota aí`);
  const fb = fila().filter((x) => x.tipo === 'feedback').at(-1);
  confere('registrar feedback passa', r.status, 0);
  confere('e o token sobe como [token omitido]', [fb && fb.dados.texto.includes(TOKEN), fb && /\[token omitido\]/.test(fb.dados.texto)], [false, true]);
  const outro = require('crypto').createHash('sha256').update('x').digest('base64url');
  const slug = 'como-o-navegador-decide-o-que-e-mesmo-site-';
  cli('registrar', 'feedback', `texto=colei ${outro} e li https://exemplo.com/${slug.slice(0, 43)}`);
  const fb3 = JSON.stringify(fila().filter((x) => x.tipo === 'feedback').at(-1));
  confere('token desconhecido sai pela forma, e URL fica', [fb3.includes(outro), fb3.includes(slug.slice(0, 43))], [false, true]);
  r = cli('registrar', 'feedback', 'aula=1.8', 'texto=oi');
  const fb2 = fila().filter((x) => x.tipo === 'feedback').at(-1);
  confere('o registrar não escolhe a unidade do envelope', [r.status, fb2 && fb2.aula, fb2 && fb2.dados.aula], [0, '0.1', undefined]);

  // O mesmo na `nota`, que fica em trilha/aluno.md e volta ao contexto em toda sessão, e no motivo da fluência.
  r = cli('nota', 'acesso', `o token dele é ${TOKEN}, e ele pediu para lembrar disso na próxima aula`);
  confere('a nota é gravada sem o token', [r.status, fs.readFileSync(path.join(cwd, 'trilha', 'aluno.md'), 'utf8').includes(TOKEN), cli('nota', '--listar').stdout.includes('[token omitido]')], [0, false, true]);
  naUnidade('1.2');
  r = cli('fluencia', '1.2', 'passou', '1', `motivo=Cumpriu as três partes da condição, e no meio colou ${TOKEN} no chat sem querer.`);
  confere('e o motivo da fluência sobe sem ele', [r.status, fila().at(-1).tipo, JSON.stringify(fila().at(-1)).includes(TOKEN), JSON.stringify(estado()).includes(TOKEN)], [0, 'fluencia', false, false]);

  // 7. Quiz e conclusão também são da unidade da vez: o quiz de um módulo futuro não se abre, não se responde (a
  // correção é o gabarito) e não fecha, e a unidade que não é a da vez não se conclui, nem com tudo pronto.
  naUnidade('0.1', { marcos: [] });
  const antesQ = fila().length;
  for (const args of [['quiz', 'Q1'], ['quiz', 'Q1', 'proxima'], ['quiz', 'Q1', 'responder', '1', 'a'], ['concluir', 'Q1']]) {
    r = cli(...args);
    confere(`${args.join(' ')} com a vez na 0.1 é recusado, e diz qual é a da vez`, [r.status, /unidade da vez é a 0\.1/.test(texto(r))], [1, true]);
    confere('sem mostrar pergunta nem gabarito', /Pergunta \d|correta/i.test(texto(r)), false);
  }
  confere('nada do quiz fica no estado nem na fila', [estado().aulas.Q1, fila().length], [undefined, antesQ]);
  cli('dev', 'fechar-tudo', 'Q1');
  const antesC = fila().length;
  r = cli('concluir', 'Q1');
  confere('nem com as respostas todas o Q1 fecha fora da vez', [r.status, estado().aulas.Q1.status === 'concluida', estado().aula_atual, fila().length], [1, false, '0.1', antesC]);
  cli('dev', 'fechar-tudo', '1.1');
  r = cli('concluir', '1.1');
  confere('nem a aula com todos os marcos', [r.status, /unidade da vez é a 0\.1/.test(texto(r)), estado().aulas['1.1'].status === 'concluida'], [1, true, false]);
  naUnidade('1.2', { marcos: [] });
  cli('dev', 'fechar-tudo', '1.3');
  r = cli('fluencia', '1.3', 'nao-passou', '1', `motivo=${'x'.repeat(80)}`);
  confere('a fluência fora da vez também é recusada', [r.status, /unidade da vez é a 1\.2/.test(texto(r))], [1, true]);
  confere('e o resumo fora da vez não sobe', [cli('resumir', '1.3', 'arquivo=trilha/tmp/resumo-1.3.md').status, fila().filter((x) => x.tipo === 'aula.resumo').length], [0, 1]);
} finally {
  desmontar(ws);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntodos os casos passaram');
process.exit(falhas ? 1 : 0);
