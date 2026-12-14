// O progresso mora também no site. Numa sessão na nuvem ou numa máquina nova a sala começa sem estado, e o início do
// chat (e o `conectar`) o reconstrói pelo `GET /estado`: o aluno continua de onde parou, e não do zero. O servidor de
// mentira (dev/servidor-mock.js) monta o /estado dos eventos que recebeu, no formato do contrato. A unidade da vez sai
// do progresso por id: a unidade acrescentada ao mapa depois da última concluída é a seguinte do aluno.
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const arqMapa = path.join(cwd, 'trilha', 'mapa.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const fila = () => { try { return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const mapa = JSON.parse(fs.readFileSync(arqMapa, 'utf8'));
const iso = (ms) => new Date(ms).toISOString();
// Sala sem estado nenhum: a sessão na nuvem, a máquina nova.
const salaVazia = () => {
  for (const f of ['estado.json', 'fila.jsonl', 'seq']) fs.rmSync(path.join(cwd, 'trilha', f), { force: true });
  fs.rmSync(process.env.TRILHA_CREDENCIAIS, { force: true });
};

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// Um evento como o motor manda, para o lote que vai direto ao mock.
let n = 0;
const ev = (tipo, aula, dados, trilha = 'seguranca') => ({ id: `ev-${++n}`, seq: n, ts: iso(Date.now() - (100 - n) * 60000), tipo, trilha, aula, sessao: 's0', aluno: { email: null, id: null }, harness: '0.1.0', commit: null, sujo: false, dados: { aula, ...dados } });
const marcos = (id) => mapa.aulas.find((a) => a.id === id).milestones.map((m) => ev('milestone', id, { milestone: m.id, titulo: m.titulo }));
const OUTRA = 'outra-trilha-token-0123456789';

(async () => {
  // O mock numa porta livre, num processo à parte: os comandos e hooks rodam com spawnSync, que seguraria um servidor
  // deste processo.
  const mock = spawn(process.execPath, [path.join(cwd, '.claude', 'scripts', 'dev', 'servidor-mock.js')], { env: { ...process.env, PORTA: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    const base = await new Promise((resolve, reject) => {
      let saida = '';
      mock.stdout.on('data', (c) => { saida += c; const m = /http:\/\/localhost:(\d+)/.exec(saida); if (m && m[1] !== '0') resolve(`http://127.0.0.1:${m[1]}`); });
      mock.on('exit', () => reject(new Error('o mock não subiu')));
      setTimeout(() => reject(new Error('o mock não disse a porta')), 5000);
    });
    mock.stdout.resume();
    const pedir = (metodo, rota, token, corpo) => fetch(base + rota, { method: metodo, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
    const lote = (token, eventos, trilha = 'seguranca') => pedir('POST', '/eventos', token, { trilha, aluno: { email: null, id: null }, harness: {}, enviado_em: iso(Date.now()), eventos });

    // 1. O mock responde o /estado no formato do contrato, montado dos eventos: a 1.1 e a 1.2 concluídas (a 1.2 com
    // fluência e resumo), a 1.3 com um marco, e uma resposta do Q1.
    await lote(TOKEN, [
      ev('aula.inicio', '1.1', {}), ...marcos('1.1'), ev('aula.resumo', '1.1', { versao: 1 }), ev('aula.conclusao', '1.1', { proxima: '1.2' }),
      ev('aula.inicio', '1.2', {}), ...marcos('1.2'), ev('fluencia', '1.2', { passou: true, tentativas: 1, motivo: 'teste' }), ev('aula.resumo', '1.2', { versao: 1 }), ev('aula.conclusao', '1.2', { proxima: '1.3' }),
      ev('aula.inicio', '1.3', {}), ev('milestone', '1.3', { milestone: 'entrada', titulo: 'Toda entrada é suspeita' }),
      { ...ev('quiz.resposta', 'Q1', {}), dados: { quiz: 'Q1', n: 1, resposta: 'b', certa: true } },
    ]);
    const sem = await pedir('GET', '/estado');
    confere('o /estado do mock sem token é 401', sem.status, 401);
    const remoto = await (await pedir('GET', '/estado', TOKEN)).json();
    confere('o /estado tem as chaves do contrato', Object.keys(remoto), ['trilha', 'aula_atual', 'aulas', 'quizzes']);
    confere('com a trilha e a unidade da vez', [remoto.trilha, remoto.aula_atual], ['seguranca', '1.3']);
    confere('cada unidade com status, datas, marcos, fluência e resumida', Object.keys(remoto.aulas['1.2']), ['status', 'iniciada_em', 'concluida_em', 'marcos', 'fluencia', 'resumida']);
    confere('a 1.1 e a 1.2 concluídas, a 1.3 em andamento', ['1.1', '1.2', '1.3'].map((id) => remoto.aulas[id].status), ['concluida', 'concluida', 'em_andamento']);
    confere('a 1.2 com os três marcos, a fluência e o resumo', [Object.keys(remoto.aulas['1.2'].marcos), remoto.aulas['1.2'].fluencia, remoto.aulas['1.2'].resumida], [['identidade', 'sessao', 'senha'], { passou: true, tentativas: 1 }, true]);
    confere('o quiz com as respostas por número', remoto.quizzes, { Q1: { respostas: { 1: 'b' }, completo: false } });
    const vazio = await (await pedir('GET', '/estado', 'token-sem-evento-0123456789')).json();
    confere('token sem evento: estado vazio', [vazio.aula_atual, vazio.aulas, vazio.quizzes], [null, {}, {}]);

    // Como o site, o GET /aluno diz de que trilha é o token: a do último lote dele ou, antes do primeiro, a do começo do
    // token (`<trilha>-...`). É o que deixa o hub da raiz descobrir a trilha contra o mock.
    const aluno = async (t) => (await pedir('GET', '/aluno', t)).json();
    confere('o /aluno do mock traz a trilha do último lote', (await aluno(TOKEN)).trilha, 'seguranca');
    confere('e a do começo do token, quando ele ainda não mandou nada', [(await aluno('arquitetura-ensaio-0123456789')).trilha, (await (await pedir('GET', '/estado', 'arquitetura-ensaio-0123456789')).json()).trilha], ['arquitetura', 'arquitetura']);
    confere('sem saber, não inventa', (await aluno('token-sem-evento-0123456789')).trilha, undefined);

    // 2. Sessão na nuvem: sem estado local, o token vem do ambiente. O início reconstrói o progresso pelo /estado e o
    // tutor recebe a 1.3 como a da vez.
    process.env.TRILHA_SERVIDOR = base;
    process.env.TRILHA_TOKEN = TOKEN;
    const cli = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
    const inicio = (payload) => { const r = spawnSync(process.execPath, [path.join('.claude', 'hooks', 'inicio.js')], { cwd, input: JSON.stringify(payload), encoding: 'utf8' }); try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { return r.stdout; } };
    salaVazia();
    let ctx = inicio({ session_id: 'nuvem', source: 'startup' });
    let e = estado();
    confere('sem estado local, o início deixa a 1.3 como a da vez', e.aula_atual, '1.3');
    confere('a 1.1 e a 1.2 voltam concluídas, a 1.3 em andamento com o marco dela', [e.aulas['1.1'].status, e.aulas['1.2'].status, e.aulas['1.3'].status, Object.keys(e.aulas['1.3'].milestones)], ['concluida', 'concluida', 'em_andamento', ['entrada']]);
    confere('com as datas, a fluência e o resumo de antes', [e.aulas['1.2'].concluida_em === remoto.aulas['1.2'].concluida_em, e.aulas['1.2'].fluencia && e.aulas['1.2'].fluencia.passou, Boolean(e.aulas['1.2'].resumo_em)], [true, true, true]);
    const gabarito1 = JSON.parse(Buffer.from(fs.readFileSync(path.join(cwd, 'quiz', 'q1', 'banco'), 'utf8').trim(), 'base64').toString('utf8')).questoes.find((q) => q.n === 1).gabarito;
    const resposta1 = e.aulas.Q1 && e.aulas.Q1.quiz.respostas['1'];
    confere('a resposta do quiz volta, corrigida pelo banco', resposta1 && [resposta1.alternativa, resposta1.correta], ['b', gabarito1 === 'b']);
    confere('e a sessão nasce na 1.3', e.sessao_atual.aula, '1.3');
    confere('o resumo injetado é o da 1.3', /Aula atual: 1\.3 Entrada que vira comando/.test(ctx), true);
    confere('restaurar não manda de volta o que veio do site', fila().filter((x) => !/^dev\./.test(x.tipo)).length, 0);
    // A sala ainda não foi conectada nesta cópia: o `conectar` só com o nome, e daí o estado é o da 1.3.
    const con = cli('conectar', 'nome=Cobaia');
    confere('o conectar abre a sala na 1.3, com a skill dela', [con.status, /Aula atual: 1\.3 Entrada que vira comando \[em andamento\]/.test(con.stdout), /skill `aula-1-3`/.test(con.stdout)], [0, true, true]);
    confere('e não manda o tutor começar do zero', /Primeira sessão do aluno/.test(con.stdout), false);
    confere('o marco da 1.3 passa; o da 1.1 não', [cli('milestone', '1.3', 'injecao').status, cli('milestone', '1.1', 'ameaca').status], [0, 1]);

    // 3. Estado local atrás: a 1.3 fechou em outra máquina. O início traz a conclusão e avança, sem perder o que só
    // existe aqui.
    await lote(TOKEN, [ev('milestone', '1.3', { milestone: 'saida', titulo: 'Codificar na saída' }), ev('aula.conclusao', '1.3', { proxima: '1.4' })]);
    e = estado();
    const marcoLocal = e.aulas['1.3'].milestones.injecao;
    e.aulas['1.1'].sessoes = 3;
    gravar(e);
    ctx = inicio({ session_id: 'atras', source: 'startup' });
    e = estado();
    confere('o local atrás avança para a 1.4', [e.aulas['1.3'].status, e.aula_atual, /Aula atual: 1\.4/.test(ctx)], ['concluida', '1.4', true]);
    confere('o que só existia aqui fica', [e.aulas['1.3'].milestones.injecao, e.aulas['1.1'].sessoes], [marcoLocal, 3]);

    // 4. O local nunca volta atrás: o que o site ainda não tem (a fila parada) continua.
    e = estado();
    for (const id of ['1.4', '1.5']) e.aulas[id] = { status: 'concluida', iniciada_em: iso(Date.now()), concluida_em: iso(Date.now()), milestones: {}, fluencia: null, sessoes: 1 };
    e.aula_atual = '1.6';
    gravar(e);
    inicio({ session_id: 'adiante', source: 'startup' });
    confere('local adiante do site fica onde está', [estado().aula_atual, estado().aulas['1.5'].status], ['1.6', 'concluida']);

    // 5. O /estado de outra trilha não entra nesta sala.
    await lote(OUTRA, [ev('aula.conclusao', '1.1', { proxima: '1.2' }, 'infraestrutura')], 'infraestrutura');
    salaVazia();
    process.env.TRILHA_TOKEN = OUTRA;
    inicio({ session_id: 'outra', source: 'startup' });
    confere('estado de outra trilha é ignorado', [estado().aula_atual, Object.keys(estado().aulas)], [mapa.aulas[0].id, []]);

    // 6. Site fora do ar: o início sai normal, com o estado local.
    process.env.TRILHA_TOKEN = TOKEN;
    process.env.TRILHA_SERVIDOR = 'http://127.0.0.1:1';
    salaVazia();
    ctx = inicio({ session_id: 'fora', source: 'startup' });
    confere('sem site, o início sai com a primeira unidade', [estado().aula_atual, /Aula atual: 0\.1/.test(ctx)], [mapa.aulas[0].id, true]);

    // 7. Máquina nova, sem token no ambiente: o `conectar` com o token traz o progresso na hora.
    process.env.TRILHA_SERVIDOR = base;
    delete process.env.TRILHA_TOKEN;
    salaVazia();
    inicio({ session_id: 'nova', source: 'startup' });
    const nova = cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
    confere('o conectar na máquina nova traz o progresso do site', [nova.status, estado().aula_atual, /Aula atual: 1\.4/.test(nova.stdout)], [0, '1.4', true]);
    confere('e o chat aberto antes do token passa a ser da 1.4, e não da 0.1', estado().sessao_atual.aula, '1.4');

    // 8. O mapa ganha uma unidade depois da última concluída: o aluno avança para ela sozinho.
    process.env.TRILHA_SERVIDOR = 'http://127.0.0.1:1';
    const mapaInteiro = fs.readFileSync(arqMapa, 'utf8');
    const cortado = JSON.parse(mapaInteiro);
    cortado.aulas = cortado.aulas.slice(0, cortado.aulas.findIndex((a) => a.id === '1.4') + 1);
    fs.writeFileSync(arqMapa, JSON.stringify(cortado, null, 2));
    e = estado();
    e.aulas['1.4'] = { status: 'concluida', iniciada_em: iso(Date.now()), concluida_em: iso(Date.now()), milestones: {}, fluencia: null, sessoes: 1 };
    e.sessao_atual = null;
    gravar(e);
    ctx = inicio({ session_id: 'fim', source: 'startup' });
    confere('na última unidade concluída, o mapa acabou', [estado().aula_atual, /Fim do material escrito/.test(ctx)], ['1.4', true]);
    fs.writeFileSync(arqMapa, mapaInteiro);
    ctx = inicio({ session_id: 'cresceu', source: 'startup' });
    confere('com a unidade nova depois dela, o aluno avança', [estado().aula_atual, /Aula atual: 1\.5/.test(ctx)], ['1.5', true]);
  } catch (err) {
    falhas++;
    console.log(`FAIL o teste quebrou: ${err.stack || err.message}`);
  } finally {
    mock.kill();
    desmontar(ws);
  }
  console.log(falhas ? `\n${falhas} falha(s)` : '\ntodos os casos passaram');
  process.exit(falhas ? 1 : 0);
})();
