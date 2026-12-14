// O mapa lista a ementa inteira, com unidades que ainda não foram escritas. Duas coisas: a conferência (conferir-mapa.js)
// aceita a não escrita só no fim da fila; e o motor, quando a próxima não está escrita, diz que ela está em produção, não
// registra nada nela e retoma sozinho quando a atualização a traz.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');
const { conferirMapa } = require('./conferir-mapa');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// 1. A conferência do mapa.
const marco = [{ id: 'm1', titulo: 'M' }];
const unidade = (id, skill, milestones = marco, tipo = 'aula') => ({ id, modulo: 0, tipo, skill, milestones });
const problemas = (aulas, escritas, bancos = []) => conferirMapa({ modulos: [{ id: 0 }], aulas }, {
  skills: Object.fromEntries(escritas.map((n) => [n, 'marco `m1`'])), bancos, fixas: ['tutor', 'aula-0-1'],
});
const A = unidade('0.1', 'aula-0-1');
confere('tudo escrito passa', problemas([A, unidade('1.1', 'aula-1-1')], ['tutor', 'aula-0-1', 'aula-1-1']), []);
confere('as não escritas no fim passam, com marcos vazios ou nulos', problemas([A, unidade('1.1', 'aula-1-1', []), unidade('Q1', 'quiz-m1', null, 'quiz'), unidade('1.2', 'aula-1-2', null)], ['aula-0-1']), []);
confere('escrita depois de não escrita é acusada', problemas([A, unidade('1.1', 'aula-1-1', []), unidade('1.2', 'aula-1-2')], ['aula-0-1', 'aula-1-2']).map((p) => /1\.2 está escrita e vem depois da 1\.1/.test(p)), [true]);
confere('skill fora do mapa é acusada', problemas([A], ['tutor', 'aula-0-1', 'aula-9-9']).map((p) => /aula-9-9 existe e não está no mapa/.test(p)), [true]);
confere('skill escrita sem marcos no mapa é acusada', problemas([A, unidade('1.1', 'aula-1-1', [])], ['aula-0-1', 'aula-1-1']).length, 1);
confere('quiz com skill e sem banco é acusado', [problemas([A, unidade('Q1', 'quiz-m1', null, 'quiz')], ['aula-0-1', 'quiz-m1']).length, problemas([A, unidade('Q1', 'quiz-m1', null, 'quiz')], ['aula-0-1', 'quiz-m1'], ['q1']).length], [1, 0]);
confere('a 0.1 precisa estar escrita', problemas([A], ['tutor']).length, 1);

// 2. O motor diante da unidade não escrita: na sala de teste a 1.2 perde a skill e a ementa.
const { ws, repo: cwd } = montar();
const cli = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const hook = (nome, payload) => spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' }).stdout;
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const arqMapa = path.join(cwd, 'trilha', 'mapa.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const tipos = () => fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((x) => x.aula === '1.2').map((x) => x.tipo);
const inteiro = fs.readFileSync(arqMapa, 'utf8');
const comMarcos = (id, milestones) => { const m = JSON.parse(inteiro); m.aulas.find((a) => a.id === id).milestones = milestones; fs.writeFileSync(arqMapa, JSON.stringify(m, null, 2)); };
const pastaSkill = path.join(cwd, '.claude', 'skills', 'aula-1-2');
const guardada = path.join(ws, 'aula-1-2');
const texto = (r) => (r.stderr || '') + (r.stdout || '');

try {
  cli('dev', 'reset', '--forcar');
  cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
  fs.renameSync(pastaSkill, guardada);
  for (const vazio of [[], null]) {
    const como = JSON.stringify(vazio);
    comMarcos('1.2', vazio);
    cli('dev', 'ir', '1.1');
    { const e = estado(); e.aulas = {}; fs.writeFileSync(arqEstado, JSON.stringify(e)); }
    cli('dev', 'fechar-tudo', '1.1');
    const fim = cli('concluir', '1.1');
    confere(`marcos ${como}: a última escrita conclui, e diz que a próxima está em produção`, [fim.status, /Aula 1\.1 concluída/.test(fim.stdout), /1\.2.*ainda está em produção/.test(fim.stdout), /abre em um chat novo/.test(fim.stdout)], [0, true, true, false]);
    const ctx = hook('inicio', { session_id: `espera-${como}`, source: 'startup' });
    confere('o chat seguinte diz o mesmo, e só carrega a tutor', [/ainda está em produção/.test(ctx), /atualização/.test(ctx), /invoque só a skill `tutor`/.test(ctx), /skill `aula-1-2`/.test(ctx)], [true, true, true, false]);
    hook('turno', { session_id: `espera-${como}` });
    const recusas = [['milestone', '1.2', 'identidade'], ['fluencia', '1.2', 'passou', '1', `motivo=${'x'.repeat(80)}`], ['concluir', '1.2']].map((a) => cli(...a));
    confere('e nada se registra nela, com recado claro', recusas.map((r) => [r.status, /ainda está em produção/.test(texto(r))]), [[1, true], [1, true], [1, true]]);
    confere('a aula não abre nem manda início', [((estado().aulas['1.2'] || {}).status) || 'nao_iniciada', tipos().includes('aula.inicio')], ['nao_iniciada', false]);
    confere('o feedback e o status continuam funcionando', [cli('registrar', 'feedback', 'texto=quando sai?').status, cli('status').status], [0, 0]);
    hook('fim', { session_id: `espera-${como}`, reason: 'exit' });
  }

  // 3. A atualização traz a 1.2: o chat seguinte já é dela, sem ninguém mexer no estado.
  fs.renameSync(guardada, pastaSkill);
  fs.writeFileSync(arqMapa, inteiro);
  const ctx = hook('inicio', { session_id: 'chegou', source: 'startup' });
  confere('quando a aula chega, o chat novo a apresenta', [/Aula atual: 1\.2/.test(ctx), /skill `aula-1-2`/.test(ctx), /em produção/.test(ctx)], [true, true, false]);
  hook('turno', { session_id: 'chegou' });
  confere('e o primeiro turno a abre', [estado().aulas['1.2'].status, tipos().includes('aula.inicio')], ['em_andamento', true]);
  confere('e os marcos registram', cli('milestone', '1.2', 'identidade').status, 0);

  // 4. A ementa muda antes de ser escrita: a unidade em que o aluno esperava sai do mapa, e ele vai para a seguinte da
  // última que concluiu.
  { const e = estado(); delete e.aulas['1.2']; e.aula_atual = '1.2'; e.sessao_atual = null; fs.writeFileSync(arqEstado, JSON.stringify(e)); }
  { const m = JSON.parse(inteiro); m.aulas = m.aulas.filter((a) => a.id !== '1.2'); fs.writeFileSync(arqMapa, JSON.stringify(m)); }
  const st = cli('status');
  confere('unidade que saiu do mapa não tranca a sala', [st.status, /Aula atual: 1\.3/.test(st.stdout), estado().aula_atual], [0, true, '1.3']);
} finally {
  desmontar(ws);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntodos os casos passaram');
process.exit(falhas ? 1 : 0);
