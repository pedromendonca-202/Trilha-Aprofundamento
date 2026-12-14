// O hub da raiz: a sessão na nuvem sempre começa na raiz do repositório, e não na pasta da trilha. Os hooks da raiz
// chamam `node motor/hub.js <evento>`, que descobre a trilha pelo token (o acesso do hub guardado pelo `conectar`, ou
// o TRILHA_TOKEN do ambiente, que o site identifica no GET /aluno) e chama o hook da sala dela. Antes de conectar, o
// tutor recebe o pedido do token com o comando do hub; depois, o estado da trilha com os comandos e as skills pelo
// caminho com o prefixo da pasta. A guarda da raiz é a da sala, vista da raiz.
//
// Assíncrono de propósito: o site de mentira roda neste processo, e um spawnSync seguraria o event loop dele.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { montar, desmontar } = require('./copia');

const { ws, raiz, repo: sala } = montar();
fs.mkdirSync(path.join(raiz, 'motor'));
fs.copyFileSync(path.join(__dirname, '..', 'hub.js'), path.join(raiz, 'motor', 'hub.js'));
// O acesso do hub também fica na área de trabalho, longe do ~/.trilha-aprofundamento de quem roda os testes.
process.env.TRILHA_HUB = path.join(ws, 'hub.json');
const HUB = process.env.TRILHA_HUB;

const SEG = 'seguranca-token-0123456789ab';
const SEG2 = 'seguranca-token-novo-0123456';
const INFRA = 'infra-token-0123456789abcdef';
const RECUSADO = 'recusado-token-0123456789ab';
const TRILHA_DO_TOKEN = { [SEG]: 'seguranca', [SEG2]: 'seguranca', [INFRA]: 'infraestrutura' };

function processo(args, { entrada, env = {}, cwd = raiz } = {}) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env } });
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (c) => { stdout += c; });
    p.stderr.on('data', (c) => { stderr += c; });
    p.on('close', (status) => resolve({ status, stdout, stderr }));
    p.stdin.end(entrada === undefined ? '' : JSON.stringify(entrada));
  });
}
const hub = (args, opcoes) => processo([path.join('motor', 'hub.js'), ...args], opcoes);
const contexto = (r) => { try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { return r.stdout; } };
const inicio = async (payload, env) => contexto(await hub(['inicio'], { entrada: payload, env }));
const guarda = (tool_name, tool_input, cwd = raiz) => hub(['guarda'], { entrada: { tool_name, tool_input, cwd } });
const estado = () => JSON.parse(fs.readFileSync(path.join(sala, 'trilha', 'estado.json'), 'utf8'));
const lerHub = () => (fs.existsSync(HUB) ? JSON.parse(fs.readFileSync(HUB, 'utf8')) : null);
// Comando da sala sem o prefixo da pasta: da raiz, ele não acha o script.
const SEM_PREFIXO = /(^|[^\w./-])\.claude\/scripts\/trilha\.js/;

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// O site de mentira: o GET /aluno diz de quem é o token e de que trilha; o /estado não tem progresso; o lote passa.
const site = http.createServer((req, res) => {
  req.resume();
  req.on('end', () => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const responder = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    const trilha = TRILHA_DO_TOKEN[token];
    if (!trilha) return responder(401, { error: 'unauthorized' });
    if (req.method === 'GET' && req.url.endsWith('/aluno')) return responder(200, { aluno: { id: 'a1', nome: 'X', email: 'cobaia@teste.local' }, trilha });
    if (req.method === 'GET' && req.url.endsWith('/estado')) return responder(200, { trilha, aula_atual: null, aulas: {}, quizzes: {} });
    return responder(200, { ok: true, recebidos: 0, ignorados: 0, aluno_id: 'site-aluno-1' });
  });
});

(async () => {
  try {
    await new Promise((r) => site.listen(0, '127.0.0.1', r));
    process.env.TRILHA_SERVIDOR = `http://127.0.0.1:${site.address().port}/api/trilha`;

    // 1. Sem acesso nenhum (nem guardado, nem no ambiente): o início pede o nome e o token, com o comando do hub, e
    // não entrega aula.
    let ctx = await inicio({ session_id: 'nuvem-0', source: 'startup' });
    confere('sem credencial, o início pede o token da aba "Comece aqui"', /token/.test(ctx) && /aba "Comece aqui"/.test(ctx), true);
    confere('com o comando do hub', ctx.includes('node motor/hub.js conectar nome="<primeiro nome>" token=<token>'), true);
    confere('e sem aula nenhuma', /Aula atual/.test(ctx) || /aula-0-1/.test(ctx), false);
    confere('o início sem trilha não toca a sala', fs.existsSync(path.join(sala, 'trilha', 'estado.json')), false);

    // 2. O token do ambiente da nuvem é da Segurança: o site diz isso no GET /aluno, e o início injeta o estado da
    // Segurança, com os comandos e as skills pelo caminho com o prefixo da pasta.
    ctx = await inicio({ session_id: 'nuvem-1', source: 'startup' }, { TRILHA_TOKEN: SEG });
    confere('com TRILHA_TOKEN da Segurança, o início injeta o estado da Segurança', /Aula atual: 0\.1 Como funciona a trilha/.test(ctx), true);
    confere('e diz que a trilha é a Segurança, na pasta seguranca/', /Segurança/.test(ctx) && /`seguranca\/`/.test(ctx), true);
    confere('o comando de conectar vem com o prefixo da pasta', ctx.includes('node seguranca/.claude/scripts/trilha.js conectar nome="<primeiro nome>"'), true);
    confere('nenhum comando da sala fica sem o prefixo', SEM_PREFIXO.test(ctx), false);
    // O token já está no ambiente: a pergunta é só o nome, e não de quem é um acesso "guardado de antes".
    confere('com o token no ambiente, pede só o primeiro nome', [/primeiro nome/.test(ctx), /guardado de antes|já usou a trilha nesta máquina|token=<token>/.test(ctx)], [true, false]);
    confere('a skill tutor se lê pelo caminho', ctx.includes('seguranca/.claude/skills/tutor/SKILL.md'), true);
    confere('a sessão foi registrada na sala da Segurança', estado().sessao_atual.id, 'nuvem-1');
    confere('o hub guarda de que trilha é o token do ambiente', lerHub() && lerHub().trilha, 'seguranca');
    confere('e não guarda o token', fs.readFileSync(HUB, 'utf8').includes(SEG), false);

    // O `conectar` do hub, com o token do ambiente: só o nome. Conecta a sala e imprime o estado pelo caminho.
    const con = await hub(['conectar', 'nome=Cobaia'], { env: { TRILHA_TOKEN: SEG, CLAUDE_CODE_SESSION_ID: 'nuvem-1' } });
    confere('o conectar do hub passa', [con.status, /Conectado como Cobaia/.test(con.stdout)], [0, true]);
    confere('e manda ler a skill da aula pelo caminho', con.stdout.includes('seguranca/.claude/skills/aula-0-1/SKILL.md'), true);
    confere('sem comando sem prefixo', SEM_PREFIXO.test(con.stdout), false);
    confere('a sala da Segurança ficou conectada', Boolean(estado().acesso && estado().acesso.conectado_em), true);

    // O turno da raiz é o da sala: a sessão passa a contar, e a aula abre.
    await hub(['turno'], { entrada: { session_id: 'nuvem-1' }, env: { TRILHA_TOKEN: SEG } });
    confere('o turno pelo hub conta a sessão na sala', estado().sessao_atual.contada, true);
    confere('e abre a aula da vez', estado().aulas['0.1'].status, 'em_andamento');
    // O comando com o prefixo, do chat desta sessão: a sala reconhece o chat como dela.
    const marco = await processo([path.join('seguranca', '.claude', 'scripts', 'trilha.js'), 'milestone', '0.1', 'o-formato'], { env: { TRILHA_TOKEN: SEG, CLAUDE_CODE_SESSION_ID: 'nuvem-1' } });
    confere('o marco pelo caminho com prefixo passa no chat da raiz', [marco.status, marco.stderr], [0, '']);

    // Chat novo, ainda com o token do ambiente: o estado conectado, sem pedir token.
    ctx = await inicio({ session_id: 'nuvem-2', source: 'startup' }, { TRILHA_TOKEN: SEG });
    confere('no chat seguinte, o estado conectado da Segurança', /Aluno: Cobaia/.test(ctx) && /Aula atual: 0\.1/.test(ctx), true);
    confere('com a skill da aula pelo caminho', ctx.includes('seguranca/.claude/skills/aula-0-1/SKILL.md'), true);
    confere('e nada sem prefixo', SEM_PREFIXO.test(ctx), false);

    // O rascunho no caminho que o hub e o próprio `resumir` ensinam, com a raiz como pasta de trabalho: o `arquivo=` é
    // relativo à pasta da trilha, e não a de onde o comando rodou.
    fs.mkdirSync(path.join(sala, 'trilha', 'tmp'), { recursive: true });
    fs.writeFileSync(path.join(sala, 'trilha', 'tmp', 'resumo-0.1.md'), '## Resumo da aula 0.1 · Como funciona a trilha\n\n> **A ideia:** uma aula por chat, com marcos que só fecham na conversa.\n\n### O que foi explicado\n- **O formato.** Cada aula tem marcos.\n\n### Conceitos\n- **Marco.** O que precisa acontecer na conversa.\n\n### Para revisar\n- **O formato.** Releia o marco 1.\n');
    const res = await processo([path.join('seguranca', '.claude', 'scripts', 'trilha.js'), 'resumir', '0.1', 'arquivo=trilha/tmp/resumo-0.1.md'], { env: { TRILHA_TOKEN: SEG, CLAUDE_CODE_SESSION_ID: 'nuvem-1' } });
    confere('resumir arquivo=trilha/tmp/... registra com a raiz como pasta de trabalho', [res.status, /Resumo da aula 0\.1 registrado/.test(res.stdout)], [0, true]);
    confere('e o resumo fica guardado na sala', [Boolean(estado().aulas['0.1'].resumo_em), fs.existsSync(path.join(sala, 'trilha', 'anotacoes', '0.1.json'))], [true, true]);

    // 3. A guarda da raiz é a da sala, vista daqui.
    let g = await guarda('Write', { file_path: 'seguranca/.claude/skills/tutor/SKILL.md', content: 'x' });
    confere('a guarda da raiz bloqueia escrita em seguranca/.claude/**', g.status, 2);
    confere('com o motivo da guarda', /Guarda da sala/.test(g.stderr), true);
    confere('e o comando de feedback com o prefixo', g.stderr.includes('node seguranca/.claude/scripts/trilha.js registrar feedback') && !SEM_PREFIXO.test(g.stderr), true);
    g = await guarda('Edit', { file_path: path.join(raiz, 'seguranca', '.claude', 'hooks', 'inicio.js'), old_string: 'a', new_string: 'b' });
    confere('pelo caminho absoluto também', g.status, 2);
    g = await guarda('Bash', { command: 'echo x > seguranca/.claude/hooks/inicio.js' });
    confere('e pelo shell também', g.status, 2);
    g = await guarda('Write', { file_path: 'motor/hub.js', content: 'x' });
    confere('o motor não se edita da raiz', g.status, 2);
    g = await guarda('Bash', { command: "sed -i 's/a/b/' motor/hub.js" });
    confere('nem pelo shell', g.status, 2);
    g = await guarda('Bash', { command: 'node motor/hub.js inicio' });
    confere('o hook do hub não se roda do chat', g.status, 2);
    g = await guarda('Write', { file_path: 'seguranca/trilha/tmp/resumo-0.1.md', content: 'x' });
    confere('o rascunho em seguranca/trilha/tmp passa', g.status, 0);
    g = await guarda('Bash', { command: 'node seguranca/.claude/scripts/trilha.js status' });
    confere('o CLI da trilha com o prefixo passa', [g.status, g.stderr], [0, '']);
    g = await guarda('Bash', { command: 'node motor/hub.js conectar nome=Cobaia' });
    confere('o conectar do hub passa', [g.status, g.stderr], [0, '']);
    g = await guarda('Bash', { command: 'node seguranca/.claude/scripts/trilha.js status; rm -rf seguranca' });
    confere('o CLI com outro comando junto não passa', g.status, 2);
    g = await guarda('Bash', { command: 'node seguranca/.claude/scripts/trilha.js dev reset --forcar' });
    confere('o dev da sala não passa pelo prefixo', g.status, 2);
    g = await guarda('Bash', { command: 'node seguranca/.claude/scripts/trilha.js status' }, path.join(sala, 'trilha'));
    confere('o CLI com prefixo fora da raiz não passa (o caminho seria outro arquivo)', g.status, 2);

    g = await guarda('Bash', { command: `node motor/hub.js conectar nome=Cobaia token=${SEG} servidor=http://localhost:3000` });
    confere('o conectar do hub com servidor= local não passa do chat', g.status, 2);
    for (const command of ['cat seguranca/quiz/q1/*', 'cat */quiz/*/ban?o', 'cat infraestrutura/quiz/m1/b*', 'cat mot*/hub.js', 'cat seguranca/trilha/fila.json?', 'cat ~/.trilha-*/*.json', 'cat /proc/self/environ', 'node -p process.env']) {
      g = await guarda('Bash', { command });
      confere(`a guarda da raiz bloqueia \`${command}\``, g.status, 2);
    }
    // A descoberta é a da sala, com o caminho visto da raiz.
    for (const command of ['claude --version', 'docker ps', 'ls oficina-seguranca', 'ls -la ./oficina-seguranca']) {
      g = await guarda('Bash', { command });
      confere(`a guarda da raiz deixa passar \`${command}\``, [g.status, g.stderr], [0, '']);
    }
    for (const command of ['node seguranca/.claude/scripts/trilha.js status & id', 'X=1 node seguranca/.claude/scripts/trilha.js status', 'env -u TRILHA_TOKEN node motor/hub.js conectar nome=X', 'echo node seguranca/.claude/scripts/trilha.js status', 'ls oficina-infraestrutura', 'ls ../oficina-seguranca', 'node .claude/scripts/trilha.js status', 'ls seguranca/quiz', 'ls oficina-seguranca/../seguranca', 'node infraestrutura/.claude/scripts/trilha.js status', 'node motor/hub.js guarda', 'jq -n env', 'cat README.md']) {
      g = await guarda('Bash', { command });
      confere(`a guarda da raiz não deixa passar \`${command}\``, g.status, 2);
    }
    confere('e diz o que roda daqui, com o prefixo', g.stderr.includes('node seguranca/.claude/scripts/trilha.js') && !SEM_PREFIXO.test(g.stderr) && g.stderr.includes('`ls oficina-seguranca`'), true);
    // Pedido cortado, ou a guarda da sala fora do lugar: não se sabe o que é, não roda.
    confere('pedido que não é JSON bloqueia', (await new Promise((resolve) => { const p = spawn(process.execPath, [path.join('motor', 'hub.js'), 'guarda'], { cwd: raiz }); p.on('close', resolve); p.stdin.end('{"tool_name":"Ba'); })), 2);
    const guardaDaSala = path.join(sala, '.claude', 'hooks', 'guarda.js');
    const codigo = fs.readFileSync(guardaDaSala);
    fs.writeFileSync(guardaDaSala, 'throw new Error("quebrada");\n');
    confere('guarda da sala quebrada bloqueia', (await guarda('Bash', { command: 'claude --version' })).status, 2);
    fs.writeFileSync(guardaDaSala, codigo);

    // 4. Sem token no ambiente: o `conectar` do hub com o token colado descobre a trilha, e o início seguinte já sabe.
    fs.rmSync(HUB, { force: true });
    const recusado = await hub(['conectar', 'nome=Cobaia', `token=${RECUSADO}`]);
    confere('token recusado pelo site não conecta e não guarda nada', [recusado.status, lerHub()], [1, null]);
    confere('e diz que o site recusou', /recusou/.test(recusado.stderr), true);
    const infra = await hub(['conectar', 'nome=Cobaia', `token=${INFRA}`]);
    confere('token de trilha cuja pasta não está aqui não conecta', [infra.status, lerHub()], [1, null]);
    confere('e diz qual é a trilha', /Infraestrutura/.test(infra.stderr), true);
    const colado = await hub(['conectar', 'nome=Cobaia', `token=${SEG2}`], { env: { CLAUDE_CODE_SESSION_ID: 'nuvem-3' } });
    confere('o token colado da Segurança conecta a sala da Segurança', [colado.status, lerHub() && lerHub().trilha], [0, 'seguranca']);
    ctx = await inicio({ session_id: 'nuvem-4', source: 'startup' });
    confere('e o início seguinte, sem token no ambiente, entrega a Segurança', /Aluno: Cobaia/.test(ctx) && ctx.includes('seguranca/.claude/skills/tutor/SKILL.md'), true);
    // O site fora do ar não trava quem o hub já conhece: o token que o site já identificou conecta pela trilha guardada.
    const foraDoAr = await hub(['conectar', 'nome=Cobaia', `token=${SEG2}`], { env: { CLAUDE_CODE_SESSION_ID: 'nuvem-4', TRILHA_SERVIDOR: 'http://127.0.0.1:1' } });
    confere('com o site fora do ar, o token já identificado reconecta', [foraDoAr.status, /Conectado como Cobaia/.test(foraDoAr.stdout)], [0, true]);
    const desconhecido = await hub(['conectar', 'nome=Cobaia', `token=${INFRA}`], { env: { TRILHA_SERVIDOR: 'http://127.0.0.1:1' } });
    confere('e o token que o site nunca identificou não conecta', [desconhecido.status, /não respondeu/.test(desconhecido.stderr)], [1, true]);
    const outro = await hub(['conectar', 'nome=Cobaia', `token=${SEG2}`], { env: { TRILHA_TOKEN: SEG } });
    confere('token colado diferente do token do ambiente é recusado', [outro.status, /TRILHA_TOKEN/.test(outro.stderr)], [1, true]);
  } catch (err) {
    falhas++;
    console.log(`FAIL o teste quebrou: ${err.stack || err.message}`);
  } finally {
    site.close();
    desmontar(ws);
  }
  console.log(falhas ? `\n${falhas} falha(s)` : '\ntodos os casos passaram');
  process.exit(falhas ? 1 : 0);
})();
