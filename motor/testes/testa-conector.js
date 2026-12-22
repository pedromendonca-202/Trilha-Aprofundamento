// A teoria de uma aula também se faz no celular, pelo conector do site (a trilha Codebase): o site grava os eventos da
// aula com o mesmo token da sala, e a sala do computador fica sabendo pelo `GET /estado`. Este teste monta o caso do
// aluno que começou a 0.1 no computador, concluiu a 0.1 e a 1.1 pelo conector e volta à sala com o estado local ainda
// na 0.1: a sala tem de seguir na 1.2, e o chat antigo da 0.1, se ele voltar a ele, tem de dizer que ela fechou.
//
// Os eventos do conector vão ao servidor de mentira como o site os grava (server/mcp/codebase.js): sem `seq`, com a
// hora do servidor, `sessao` igual ao id do `sessao.inicio`, `aula.resumo` e `aula.conclusao` com a próxima.
const { spawn, spawnSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const fila = () => { try { return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const mapa = JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'mapa.json'), 'utf8'));
const marcosDe = (id) => mapa.aulas.find((a) => a.id === id).milestones.map((m) => m.id);
const iso = (ms) => new Date(ms).toISOString();

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// Os eventos de uma aula feita inteira pelo conector, como o site grava: conexão, início, sessão, marcos, resumo e
// conclusão, com 1 ms entre um e outro a partir de `t0`.
function aulaPeloConector(aula, proxima, t0) {
  const sessao = crypto.randomUUID();
  const evs = [
    { tipo: 'acesso.conexao', aula: null, dados: {} },
    { tipo: 'aula.inicio', dados: { aula } },
    { tipo: 'sessao.inicio', id: sessao, dados: { aula } },
    ...marcosDe(aula).map((m) => ({ tipo: 'milestone', dados: { aula, milestone: m } })),
    { tipo: 'aula.resumo', dados: { aula, versao: 1, titulo: 'x', modulo: 0, ideia: 'Feita no celular.', topicos: [], conceitos: [], tropecos: [], melhorar: [], revisar: [] } },
    { tipo: 'aula.conclusao', dados: { aula, proxima, minutos_em_aula: 30 } },
  ];
  return evs.map((e, i) => ({ id: e.id || crypto.randomUUID(), seq: null, ts: iso(t0 + i), tipo: e.tipo, aula: e.aula === undefined ? aula : e.aula, sessao, dados: e.dados, harness: null, commit: null, sujo: null }));
}

(async () => {
  const mock = spawn(process.execPath, [path.join(cwd, '.claude', 'scripts', 'dev', 'servidor-mock.js')], { env: { ...process.env, PORTA: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    const base = await new Promise((resolve, reject) => {
      let saida = '';
      mock.stdout.on('data', (c) => { saida += c; const m = /http:\/\/localhost:(\d+)/.exec(saida); if (m && m[1] !== '0') resolve(`http://127.0.0.1:${m[1]}`); });
      mock.on('exit', () => reject(new Error('o mock não subiu')));
      setTimeout(() => reject(new Error('o mock não disse a porta')), 5000);
    });
    mock.stdout.resume();
    const lote = (eventos) => fetch(`${base}/eventos`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ trilha: 'seguranca', aluno: { email: null, id: null }, harness: {}, enviado_em: iso(Date.now()), eventos }) });

    process.env.TRILHA_SERVIDOR = base;
    process.env.TRILHA_TOKEN = TOKEN;
    const cli = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
    const hook = (nome, payload) => {
      const r = spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
      try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { return r.stdout; }
    };

    // 1. No computador: a sala conectada, a 0.1 começada e um marco dela. O chat fica aberto (o aluno fechou a janela).
    hook('inicio', { session_id: 'chat-01', source: 'startup' });
    confere('a sala conecta', cli('conectar', 'nome=Cobaia').status, 0);
    hook('turno', { session_id: 'chat-01' });
    confere('o marco da 0.1 entra no computador', cli('milestone', '0.1', marcosDe('0.1')[0]).status, 0);
    let e = estado();
    confere('o estado local está na 0.1, em andamento', [e.aula_atual, e.aulas['0.1'].status, e.sessao_atual.aula], ['0.1', 'em_andamento', '0.1']);
    // A fila subiu para o site (o envio da sala); o que resta nela é o que não subiu.
    spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), 'enviar'], { cwd, encoding: 'utf8' });
    // O chat parou há mais de meia hora: é ontem, e o aluno foi para o celular.
    e = estado();
    const ontem = Date.now() - 20 * 60 * 60 * 1000;
    e.sessao_atual.ultima_atividade = iso(ontem);
    e.sessao_atual.inicio = iso(ontem - 30 * 60 * 1000);
    if (e.sessao_atual.ultimo_turno_fim) e.sessao_atual.ultimo_turno_fim = iso(ontem);
    gravar(e);

    // 2. No celular: a 0.1 e a 1.1 concluídas pelo conector, com o mesmo token.
    const agora = Date.now() - 60 * 60 * 1000;
    const r = await lote([...aulaPeloConector('0.1', '1.1', agora), ...aulaPeloConector('1.1', '1.2', agora + 60_000)]);
    confere('o site recebe as duas aulas do conector', r.status, 200);

    // 3. De volta ao computador, chat novo: a sala adota o site e segue na 1.2.
    const ctx = hook('inicio', { session_id: 'chat-12', source: 'startup' });
    e = estado();
    confere('a sala segue na 1.2', e.aula_atual, '1.2');
    confere('a 0.1 e a 1.1 concluídas, com os marcos e o resumo do conector', [e.aulas['0.1'].status, e.aulas['1.1'].status, Object.keys(e.aulas['1.1'].milestones), Boolean(e.aulas['1.1'].resumo_em)], ['concluida', 'concluida', marcosDe('1.1'), true]);
    confere('o chat antigo da 0.1 fecha, e o novo nasce na 1.2', [e.sessoes.at(-1).aula, e.sessoes.at(-1).fechada_por, e.sessao_atual.aula], ['0.1', 'recuperada', '1.2']);
    confere('o tutor recebe a 1.2, com a skill dela e as concluídas', [/Aula atual: 1\.2 /.test(ctx), /skill `aula-1-2`/.test(ctx), /Aulas concluídas: 0\.1, 1\.1\./.test(ctx)], [true, true, true]);
    confere('e não manda o tutor retomar a 0.1', /Retomada:/.test(ctx), false);
    confere('o que veio do site não volta para a fila', fila().filter((x) => ['aula.conclusao', 'aula.resumo'].includes(x.tipo)).length, 0);
    confere('marco da 0.1 já não entra; o da 1.2 entra', [cli('milestone', '0.1', marcosDe('0.1')[1]).status, cli('milestone', '1.2', marcosDe('1.2')[0]).status], [1, 0]);

    // 4. Se ele voltar ao chat antigo da 0.1 (o aplicativo retoma sem o hook de início), o tutor de lá é avisado.
    const aviso = hook('turno', { session_id: 'chat-01' });
    confere('o chat antigo diz que a 0.1 já fechou em outro chat', /a aula 0\.1 .*já foi concluída/.test(aviso), true);
    confere('e a sala continua na 1.2', estado().aula_atual, '1.2');

    // 5. Sem chat novo: ele volta ao chat da 0.1, parado desde ontem, antes do celular. O aplicativo só roda o hook de
    // envio. Dois jeitos: o aplicativo encerrou o chat ao sair dele e o retoma com o mesmo id, ou o chat nunca fechou
    // (a janela ficou aberta). Nos dois, a sala pergunta ao site e o tutor desse chat é avisado de que a 0.1 fechou.
    for (const comFim of [true, false]) {
      const rotulo = comFim ? 'chat retomado' : 'chat que nunca fechou';
      const { repo: cwd2, ws: ws2 } = montar();
      try {
        const cli2 = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd: cwd2, encoding: 'utf8' });
        const hook2 = (nome, payload) => {
          const x = spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd: cwd2, input: JSON.stringify(payload), encoding: 'utf8' });
          try { return JSON.parse(x.stdout).hookSpecificOutput.additionalContext; } catch { return x.stdout; }
        };
        process.env.TRILHA_SERVIDOR = base;
        process.env.TRILHA_TOKEN = TOKEN;
        const arq2 = path.join(cwd2, 'trilha', 'estado.json');
        // A sala conecta antes do celular: o estado local nasce sem o que o site tem.
        process.env.TRILHA_SERVIDOR = 'http://127.0.0.1:1';
        hook2('inicio', { session_id: 'so-um-chat', source: 'startup' });
        cli2('conectar', 'nome=Cobaia');
        hook2('turno', { session_id: 'so-um-chat' });
        hook2('atividade', { session_id: 'so-um-chat' });
        cli2('milestone', '0.1', marcosDe('0.1')[0]);
        const e2 = JSON.parse(fs.readFileSync(arq2, 'utf8'));
        confere(`${rotulo}: o local está na 0.1`, [e2.aula_atual, e2.aulas['0.1'].status], ['0.1', 'em_andamento']);
        const ontem2 = iso(Date.now() - 20 * 60 * 60 * 1000);
        for (const k of ['ultima_atividade', 'inicio', 'ultimo_turno_fim']) e2.sessao_atual[k] = ontem2;
        fs.writeFileSync(arq2, JSON.stringify(e2, null, 2));
        if (comFim) hook2('fim', { session_id: 'so-um-chat' });
        process.env.TRILHA_SERVIDOR = base;
        // A primeira mensagem depois da pausa (o site já tem a 0.1 e a 1.1 concluídas, o mesmo token do passo 2).
        const avisoMesmo = hook2('turno', { session_id: 'so-um-chat' });
        const depois = JSON.parse(fs.readFileSync(arq2, 'utf8'));
        confere(`${rotulo}: a sala adota o site e vai para a 1.2`, [depois.aula_atual, depois.aulas['1.1'].status], ['1.2', 'concluida']);
        confere(`${rotulo}: o tutor desse chat é avisado de que a 0.1 fechou`, /a aula 0\.1 .*já foi concluída/.test(avisoMesmo), true);
        confere(`${rotulo}: o marco da 0.1 não entra mais`, cli2('milestone', '0.1', marcosDe('0.1')[1]).status, 1);
        // Mensagem seguinte, sem pausa: nada de perguntar ao site de novo nem repetir o aviso.
        hook2('atividade', { session_id: 'so-um-chat' });
        confere(`${rotulo}: o aviso sai uma vez só`, hook2('turno', { session_id: 'so-um-chat' }), '');
      } finally {
        desmontar(ws2);
      }
    }

    // 6. Chat que volta sem nada novo no site: nenhum aviso, e o local fica como está.
    {
      const { repo: cwd3, ws: ws3 } = montar();
      try {
        const hook3 = (nome, payload) => spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd: cwd3, input: JSON.stringify(payload), encoding: 'utf8' }).stdout;
        process.env.TRILHA_TOKEN = 'token-sem-nada-no-site-0123456789';
        process.env.TRILHA_SERVIDOR = base;
        hook3('inicio', { session_id: 'parado', source: 'startup' });
        spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia'], { cwd: cwd3, encoding: 'utf8' });
        hook3('turno', { session_id: 'parado' });
        const arq3 = path.join(cwd3, 'trilha', 'estado.json');
        const e3 = JSON.parse(fs.readFileSync(arq3, 'utf8'));
        e3.sessao_atual.ultima_atividade = iso(Date.now() - 5 * 60 * 60 * 1000);
        fs.writeFileSync(arq3, JSON.stringify(e3, null, 2));
        confere('sem nada novo no site, o chat que volta não recebe aviso', hook3('turno', { session_id: 'parado' }), '');
        confere('e continua na aula de antes', JSON.parse(fs.readFileSync(arq3, 'utf8')).aula_atual, '0.1');
      } finally {
        desmontar(ws3);
        process.env.TRILHA_TOKEN = TOKEN;
      }
    }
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
