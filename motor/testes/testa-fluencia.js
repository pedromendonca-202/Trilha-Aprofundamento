// Fluência que não passa não trava a trilha. Depois da primeira tentativa sem passar, o tutor explica o que faltou e
// pergunta se ele quer tentar de novo ou seguir. Sem a escolha, `concluir` recusa e manda perguntar; `fluencia <aula>
// seguir` registra a escolha e a aula fecha; tentar de novo é a segunda chance, e o registro dela apaga a escolha. Duas
// tentativas sem passar fecham a aula, com o resultado registrado.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const cli = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const hook = (nome, payload) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const contexto = (payload) => { try { return JSON.parse(hook('inicio', payload).stdout).hookSpecificOutput.additionalContext; } catch { return ''; } };
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const mapa = JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'mapa.json'), 'utf8'));
const fila = () => fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const seguinteA12 = mapa.aulas[mapa.aulas.findIndex((a) => a.id === '1.2') + 1].id;

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// A 1.2 aberta, com tudo fechado menos a fluência.
function naUmPontoDois(fluencia) {
  const e = estado();
  const anteriores = mapa.aulas.slice(0, mapa.aulas.findIndex((a) => a.id === '1.2')).map((a) => a.id);
  e.aulas = {};
  for (const id of anteriores) e.aulas[id] = { status: 'concluida', iniciada_em: null, concluida_em: new Date().toISOString(), milestones: {}, fluencia: null, sessoes: 1 };
  const marcos = Object.fromEntries(mapa.aulas.find((a) => a.id === '1.2').milestones.map((m) => [m.id, new Date().toISOString()]));
  e.aulas['1.2'] = { status: 'em_andamento', iniciada_em: new Date().toISOString(), concluida_em: null, milestones: marcos, fluencia, sessoes: 1 };
  e.aula_atual = '1.2';
  e.sessao_atual = null;
  gravar(e);
}
const naoPassou = (n) => ({ passou: false, tentativas: n, motivo: 'teste', registrada_em: new Date().toISOString() });
const MOTIVO = 'motivo=explicou a sessão com as próprias palavras, mas não separou autenticação de autorização; ajuda: nenhuma';

try {
  cli('dev', 'reset', '--forcar');
  cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);

  // 0. O registro da fluência: só depois dos marcos, com motivo de verdade, e só em aula que tem fluência.
  naUmPontoDois(null);
  confere('fluência sem motivo é recusada', cli('fluencia', '1.2', 'passou', '1').status, 1);
  confere('fluência com motivo curto é recusada', cli('fluencia', '1.2', 'passou', '1', 'motivo=ok').status, 1);
  confere('aula sem fluência no mapa recusa o registro', cli('fluencia', '1.1', 'passou', '1', MOTIVO).status, 1);
  { const e = estado(); e.aulas['1.2'].milestones = {}; gravar(e); }
  confere('fluência antes dos marcos é recusada', cli('fluencia', '1.2', 'passou', '1', MOTIVO).status, 1);
  naUmPontoDois(null);
  const reg = cli('fluencia', '1.2', 'passou', '1', MOTIVO);
  const ev = fila().filter((x) => x.tipo === 'fluencia').at(-1);
  confere('fluência registrada sobe com o motivo', [reg.status, ev && ev.dados.passou, ev && ev.dados.tentativas, ev && /autorização/.test(ev.dados.motivo)], [0, true, 1, true]);

  // 1. Uma tentativa sem passar e sem a escolha do aluno: ainda não fecha, e o motivo manda perguntar se ele quer
  // tentar de novo ou seguir.
  naUmPontoDois(naoPassou(1));
  let r = cli('concluir', '1.2');
  confere('na primeira tentativa sem passar, sem escolha, concluir recusa', r.status !== 0, true);
  confere('e manda explicar, se ainda não explicou, e perguntar se ele quer tentar de novo ou seguir', /fluência não passou na primeira e ele ainda não escolheu: explique o que faltou, se ainda não explicou, e pergunte se quer tentar de novo ou seguir \(`fluencia 1\.2 seguir`\)/.test(r.stderr + r.stdout), true);
  confere('a aula continua aberta', estado().aulas['1.2'].status, 'em_andamento');
  const ctx1 = contexto({ session_id: 'f1', source: 'startup' });
  confere('o resumo do chat novo manda perguntar', /não passou em 1 tentativa, o que faltou já foi explicado, e ele ainda não escolheu: pergunte se quer tentar de novo ou seguir \(`fluencia 1\.2 seguir`\)/.test(ctx1), true);
  confere('e é a retomada na fluência, não a de marco pendente nem a de fechamento', [/Retomada na fluência/.test(ctx1), /continue do primeiro milestone pendente/.test(ctx1), /Retomada no fechamento/.test(ctx1)], [true, false, false]);

  // 1b. Ele escolhe seguir: a escolha fica registrada, a aula fecha e a escolha sobe na conclusão.
  naUmPontoDois(naoPassou(1));
  r = cli('fluencia', '1.2', 'seguir');
  confere('seguir depois da primeira sem passar é aceito', [r.status, r.stdout.trim()], [0, 'Escolha registrada: a 1.2 fecha sem a segunda tentativa. Se ainda não fechou, feche como toda aula: o resumo e o `resumir`, `nota` se houver e `concluir 1.2`.']);
  confere('e fica no registro da fluência, que continua não passou em 1', [typeof estado().aulas['1.2'].fluencia.seguiu_em, estado().aulas['1.2'].fluencia.passou, estado().aulas['1.2'].fluencia.tentativas], ['string', false, 1]);
  // O chat morreu entre o `seguir` e o `concluir`: o seguinte só fecha, não volta aos marcos.
  const ctx1b = contexto({ session_id: 'f1b', source: 'startup' });
  confere('o resumo do chat novo manda fechar sem refazer', /escolheu seguir; não refaça: feche a aula com o que falta \(marcos, o resumo da aula e o `resumir`, nota e concluir\)/.test(ctx1b), true);
  confere('e é a retomada no fechamento, não a de marco pendente', [/Retomada no fechamento/.test(ctx1b), /continue do primeiro milestone pendente/.test(ctx1b)], [true, false]);
  const antesSeguir = fila().length;
  r = cli('concluir', '1.2');
  confere('com a escolha registrada, concluir passa', r.status, 0);
  confere('e avisa o tutor que fechou com a fluência não passada', /a fluência não passou: a aula fecha assim mesmo/.test(r.stdout), true);
  confere('a aula fica concluída e a próxima abre', [estado().aulas['1.2'].status, estado().aula_atual], ['concluida', seguinteA12]);
  const conclusaoSeguiu = fila().slice(antesSeguir).find((x) => x.tipo === 'aula.conclusao');
  confere('a conclusão sobe para o site com a escolha', conclusaoSeguiu && conclusaoSeguiu.dados.seguiu, true);
  confere('e nenhum tipo de evento novo sobe', fila().slice(antesSeguir).map((x) => x.tipo).filter((t) => !['aula.conclusao', 'aula.inicio', 'sessao.inicio'].includes(t)), []);

  // 1c. Seguir só vale depois de uma tentativa sem passar, em aula aberta. A recusa diz por quê.
  const recusado = (aula = '1.2') => { const x = cli('fluencia', aula, 'seguir'); return x.status !== 0 && !/Uso: fluencia/.test(x.stderr + x.stdout); };
  naUmPontoDois({ passou: true, tentativas: 1, motivo: 'teste', registrada_em: new Date().toISOString() });
  confere('seguir recusado quando a fluência passou', recusado(), true);
  naUmPontoDois(naoPassou(2));
  confere('seguir recusado depois da segunda tentativa', recusado(), true);
  naUmPontoDois(null);
  confere('seguir recusado sem fluência registrada', recusado(), true);
  naUmPontoDois(naoPassou(1));
  { const e = estado(); e.aulas['1.2'].status = 'concluida'; e.aulas['1.2'].concluida_em = new Date().toISOString(); gravar(e); }
  confere('seguir recusado em aula concluída', recusado(), true);
  naUmPontoDois(naoPassou(1));
  confere('seguir recusado em aula sem fluência', recusado('1.1'), true);

  // 1d. Escolheu seguir e mudou de ideia: a segunda tentativa substitui o registro inteiro, e a escolha some.
  naUmPontoDois(naoPassou(1));
  cli('fluencia', '1.2', 'seguir');
  r = cli('fluencia', '1.2', 'nao-passou', '2', 'motivo=segunda tentativa com caso novo: identificou a sessão, não justificou o cookie; ajuda: nenhuma');
  confere('a segunda tentativa depois do seguir é aceita e apaga a escolha', [r.status, estado().aulas['1.2'].fluencia.tentativas, 'seguiu_em' in estado().aulas['1.2'].fluencia], [0, 2, false]);
  const antesDuas = fila().length;
  r = cli('concluir', '1.2');
  confere('e a aula fecha pela regra das duas tentativas, sem a escolha na conclusão', [r.status, (fila().slice(antesDuas).find((x) => x.tipo === 'aula.conclusao') || {}).dados?.seguiu], [0, undefined]);

  // 2. Duas sem passar: fecha, a próxima abre, e o resultado continua registrado.
  naUmPontoDois(naoPassou(2));
  const ctx2 = contexto({ session_id: 'f2', source: 'startup' });
  confere('o resumo do chat novo manda fechar sem refazer', /não passou em 2 tentativas; não refaça: feche a aula com o que falta \(marcos, o resumo da aula e o `resumir`, nota e concluir\)/.test(ctx2), true);
  confere('e é a retomada no fechamento, não a de marco pendente', [/Retomada no fechamento/.test(ctx2), /continue do primeiro milestone pendente/.test(ctx2)], [true, false]);
  r = cli('concluir', '1.2');
  confere('na segunda tentativa sem passar, concluir passa', r.status, 0);
  confere('e avisa o tutor que fechou com a fluência não passada', /a fluência não passou: a aula fecha assim mesmo/.test(r.stdout), true);
  confere('a aula fica concluída', estado().aulas['1.2'].status, 'concluida');
  confere('a fluência continua registrada como não passou', estado().aulas['1.2'].fluencia.passou, false);
  confere('a aula da vez é a seguinte', estado().aula_atual, seguinteA12);
  confere('a conclusão sobe para o site', fila().some((x) => x.tipo === 'aula.conclusao' && x.dados?.aula === '1.2'), true);

  // 3. Três ou mais, se o tutor insistiu: também fecha.
  naUmPontoDois(naoPassou(3));
  confere('com três tentativas também fecha', cli('concluir', '1.2').status, 0);

  // 4. Quem passou continua fechando como sempre, sem o aviso.
  naUmPontoDois({ passou: true, tentativas: 1, motivo: 'teste', registrada_em: new Date().toISOString() });
  r = cli('concluir', '1.2');
  confere('fluência que passou fecha sem o aviso', [r.status, /a fluência não passou/.test(r.stdout)], [0, false]);

  // 5. Sem fluência registrada, continua não fechando.
  naUmPontoDois(null);
  confere('sem fluência registrada, concluir recusa', cli('concluir', '1.2').status !== 0, true);
} finally {
  desmontar(ws);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
