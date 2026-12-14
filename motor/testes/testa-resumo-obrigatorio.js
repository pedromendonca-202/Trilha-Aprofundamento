// O resumo de fim de aula em toda aula. O tutor escreve o resumo depois da fluência e roda `resumir`, e o `concluir`
// confere.
//
// O `concluir` de uma aula sem resumo recusa uma vez, quando a conversa da aula está neste chat (algo dela foi
// registrado depois que ele começou), e manda escrever o resumo e rodar `resumir`. Na segunda vez fecha assim mesmo:
// um `resumir` que não conseguiu registrar (o disco, a conversa ilegível) não pode trancar a trilha. O chat que só veio
// fechar uma aula feita em outro não tem a conversa com que escrever o resumo, e fecha sem ele, como já fazia.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
// O `copia.js` desliga esta cobrança para o resto da suíte; aqui ela vale, e só o caso 8 a desliga de novo.
delete process.env.TRILHA_RESUMO_LIVRE;

const cli = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const cliLivre = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env: { ...process.env, TRILHA_RESUMO_LIVRE: '1' } });
const hook = (nome, payload) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const contexto = (payload) => { try { return JSON.parse(hook('inicio', payload).stdout).hookSpecificOutput.additionalContext; } catch { return ''; } };
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const mapa = JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'mapa.json'), 'utf8'));
const arqFila = path.join(cwd, 'trilha', 'fila.jsonl');
const fila = () => (fs.existsSync(arqFila) ? fs.readFileSync(arqFila, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const conclusoes = (aula) => fila().filter((x) => x.tipo === 'aula.conclusao' && (x.dados || {}).aula === aula).length;

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

const MIN = 60 * 1000;
const iso = (ms) => new Date(ms).toISOString();

// Abre um chat de verdade (o hook de início) e põe a aula `id` aberta, com os marcos e a fluência registrados no
// horário `quando` (ms). O chat começa agora: `quando` depois de agora quer dizer que a aula aconteceu neste chat.
function aulaPronta(id, { quando, fluencia, resumo = false, marcosFaltando = 0, chat = 'c1' } = {}) {
  const e0 = estado();
  e0.sessao_atual = null;
  gravar(e0);
  hook('inicio', { session_id: chat, source: 'startup' });
  const e = estado();
  const anteriores = mapa.aulas.slice(0, mapa.aulas.findIndex((a) => a.id === id)).map((a) => a.id);
  for (const k of Object.keys(e.aulas || {})) if (!anteriores.includes(k)) delete e.aulas[k];
  for (const a of anteriores) e.aulas[a] = { status: 'concluida', iniciada_em: null, concluida_em: iso(Date.now() - 600 * MIN), milestones: {}, fluencia: null, sessoes: 1 };
  const a = mapa.aulas.find((x) => x.id === id);
  const marcos = a.milestones.slice(0, a.milestones.length - marcosFaltando);
  e.aulas[id] = {
    status: 'em_andamento', iniciada_em: iso(quando - 30 * MIN), concluida_em: null,
    milestones: Object.fromEntries(marcos.map((m) => [m.id, iso(quando)])),
    fluencia: a.fluencia ? (fluencia === undefined ? { passou: true, tentativas: 1, motivo: 'teste', registrada_em: iso(quando) } : fluencia) : null,
    sessoes: 1,
    ...(resumo ? { resumo_em: iso(quando) } : {}),
  };
  e.aula_atual = id;
  gravar(e);
}
const texto = (r) => (r.stderr || '') + (r.stdout || '');

try {
  cli('dev', 'reset', '--forcar');
    cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);

  // 1. A aula aconteceu neste chat e o resumo não foi registrado: o primeiro `concluir` recusa e manda escrevê-lo.
  aulaPronta('1.2', { quando: Date.now() + MIN });
  let r = cli('concluir', '1.2');
  confere('sem o resumo, na conversa da aula, o primeiro concluir recusa', r.status !== 0, true);
  confere('e manda escrever o resumo no formato da skill e rodar resumir antes do concluir', /resumo-da-aula/.test(texto(r)) && /resumir 1\.2/.test(texto(r)) && /concluir 1\.2/.test(texto(r)), true);
  confere('e diz que, se o resumir não conseguiu registrar, o concluir de novo fecha sem ele', /concluir 1\.2` de novo/.test(texto(r)), true);
  confere('a aula continua aberta', estado().aulas['1.2'].status, 'em_andamento');
  confere('nenhuma conclusão sobe', conclusoes('1.2'), 0);
  confere('a cobrança fica marcada, para não recusar de novo', Boolean(estado().aulas['1.2'].resumo_cobrado_em), true);

  // 2. Na segunda vez fecha assim mesmo: um resumo que não registrou não tranca a trilha.
  r = cli('concluir', '1.2');
  confere('o segundo concluir fecha a aula', r.status, 0);
  confere('a aula fica concluída', estado().aulas['1.2'].status, 'concluida');
  confere('e a conclusão sobe uma vez', conclusoes('1.2'), 1);

  // 3. Com o resumo registrado, fecha de primeira.
  aulaPronta('1.3', { quando: Date.now() + MIN, resumo: true, chat: 'c3' });
  r = cli('concluir', '1.3');
  confere('com o resumo registrado, o concluir fecha de primeira', r.status, 0);
  confere('sem falar de resumo', /resumo/i.test(texto(r)), false);

  // 4. O chat que só veio fechar uma aula feita em outro (a retomada no fechamento): não tem com que escrever o resumo.
  aulaPronta('1.4', { quando: Date.now() - 60 * MIN, chat: 'c4' });
  r = cli('concluir', '1.4');
  confere('o chat que só veio fechar uma aula feita em outro fecha sem o resumo', r.status, 0);

  // 5. Sem chat nenhum (o comando rodado fora de um chat), não recusa.
  aulaPronta('1.5', { quando: Date.now() + MIN, chat: 'c5' });
  { const e = estado(); e.sessao_atual = null; gravar(e); }
  r = cli('concluir', '1.5');
  confere('sem chat aberto, o concluir não cobra o resumo', r.status, 0);

  // 6. Com outra coisa faltando, a recusa é por ela, e a cobrança do resumo fica para quando o resto estiver pronto.
  aulaPronta('1.6', { quando: Date.now() + MIN, marcosFaltando: 1, chat: 'c6' });
  r = cli('concluir', '1.6');
  confere('com um marco faltando, o concluir recusa pelo marco', r.status !== 0 && /milestones pendentes/.test(texto(r)), true);
  confere('e não gasta a cobrança do resumo', Boolean(estado().aulas['1.6'].resumo_cobrado_em), false);

  // 7. Quiz não tem resumo.
  {
    const e0 = estado();
    e0.sessao_atual = null;
    gravar(e0);
    hook('inicio', { session_id: 'c7', source: 'startup' });
    const e = estado();
    for (const a of mapa.aulas.slice(0, mapa.aulas.findIndex((x) => x.id === 'Q1'))) e.aulas[a.id] = { status: 'concluida', iniciada_em: null, concluida_em: iso(Date.now() - 600 * MIN), milestones: {}, fluencia: null, sessoes: 1 };
    e.aula_atual = 'Q1';
    gravar(e);
    cli('dev', 'fechar-tudo', 'Q1');
    r = cli('concluir', 'Q1');
    confere('o Q1 fecha sem resumo', r.status, 0);
  }

  // 8. A chave que a suíte usa para os testes antigos: com ela, o concluir não cobra.
  aulaPronta('1.7', { quando: Date.now() + MIN, chat: 'c8' });
  r = cliLivre('concluir', '1.7');
  confere('com TRILHA_RESUMO_LIVRE, o concluir não cobra o resumo', r.status, 0);

  // 9. A linha de estado da fluência que já fecha a aula dá a ordem do fechamento com o resumo.
  aulaPronta('1.8', { quando: Date.now() - 60 * MIN, fluencia: { passou: false, tentativas: 2, motivo: 'teste', registrada_em: iso(Date.now() - 60 * MIN) }, chat: 'c9' });
  { const e = estado(); e.sessao_atual = null; gravar(e); }
  const ctx = contexto({ session_id: 'c9b', source: 'resume' });
  const linha = (ctx.split('\n').find((l) => /^Fluência: não passou em 2 tentativas/.test(l)) || '');
  confere('a linha da fluência que não passou dá o fechamento com o resumo e o resumir', /resumo da aula/.test(linha) && /resumir/.test(linha), true);
  { const e = estado(); e.aulas['1.8'].fluencia = { passou: false, tentativas: 1, motivo: 'teste', seguiu_em: iso(Date.now() - 60 * MIN), registrada_em: iso(Date.now() - 60 * MIN) }; e.sessao_atual = null; gravar(e); }
  const ctx2 = contexto({ session_id: 'c9c', source: 'resume' });
  const linha2 = (ctx2.split('\n').find((l) => /^Fluência: não passou em 1 tentativa e ele escolheu seguir/.test(l)) || '');
  confere('e a da escolha de seguir também', /resumo da aula/.test(linha2) && /resumir/.test(linha2), true);

  // 10. A 0.1 também fecha com o resumo.
  aulaPronta('0.1', { quando: Date.now() + MIN, chat: 'c10' });
  r = cli('concluir', '0.1');
  confere('a 0.1 sem resumo também recusa uma vez', r.status !== 0 && /resumir 0\.1/.test(texto(r)), true);
  r = cli('concluir', '0.1');
  confere('e a segunda vez fecha a 0.1', r.status, 0);
} finally {
  desmontar(ws);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo passou');
process.exit(falhas ? 1 : 0);
