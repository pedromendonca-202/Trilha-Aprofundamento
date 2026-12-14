// A aula dada num chat que não foi aberto na sala. O caminho comum: abrir um chat qualquer do Claude Code, pedir ao
// agente para clonar o repositório, instalar o que faltava, e seguir a aula ali mesmo. Esse chat não tem a sala como
// pasta de trabalho, então os hooks da sala nunca rodam nele: nenhum turno é gravado (o tempo sai zero), a guarda não
// vale e as skills não carregam. O mesmo acontece no chat aberto na sala antes de o Node.js estar instalado, porque os
// hooks são comandos `node`.
//
// O comando da sala sabe de que chat veio: o Claude Code põe o identificador da sessão em CLAUDE_CODE_SESSION_ID, o
// mesmo que os hooks registram. Chat que os hooks nunca viram não dá aula: o comando manda abrir um chat novo na sala.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

// Onde o Claude Code guarda as transcrições: uma pasta por pasta de trabalho, com o caminho codificado no nome. É por
// ela que o comando sabe se o chat foi aberto em outra pasta ou na própria sala.
const CONFIG_CLAUDE = path.join(ws, 'claude-config');
const abrirChat = (id, pasta) => {
  const d = path.join(CONFIG_CLAUDE, 'projects', pasta.replace(/[^a-zA-Z0-9]/g, '-'));
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, `${id}.jsonl`), '');
};
const cli = (chat, ...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: CONFIG_CLAUDE, ...(chat ? { CLAUDE_CODE_SESSION_ID: chat } : {}) } });
const hook = (nome, payload) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const fila = () => { try { return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}
const REDIRECIONA = /chat novo/i;

// A cópia traz o estado de quem a montou: zera, e a sala fica fechada, como a de quem acabou de clonar.
cli(null, 'dev', 'reset', '--forcar');
try { fs.unlinkSync(path.join(cwd, 'trilha', 'fila.jsonl')); } catch { /* já não existia */ }

// 1. O chat de fora: nenhum hook da sala rodou nele. O `conectar` guarda o acesso (o aluno já colou o token, e não
// vai colar de novo), mas não entrega a aula: manda abrir um chat novo na sala, dizendo qual é a pasta.
abrirChat('chat-de-fora', path.join(ws, 'pasta-pessoal'));
const conectou = cli('chat-de-fora', 'conectar', 'nome=Renata', `token=${TOKEN}`);
confere('no chat de fora, o conectar guarda o acesso', [conectou.status, Boolean((estado().acesso || {}).conectado_em)], [0, true]);
confere('mas não entrega a aula: manda abrir um chat novo na pasta da sala', [REDIRECIONA.test(conectou.stdout), conectou.stdout.includes(cwd), /Aula atual/.test(conectou.stdout)], [true, true, false]);

// 2. E a aula não anda ali: marco, conclusão e o resto recusam, com a mesma orientação.
const marco = cli('chat-de-fora', 'milestone', '0.1', 'o-formato');
confere('no chat de fora, o marco não é registrado', [marco.status, REDIRECIONA.test(marco.stderr), Object.keys(((estado().aulas || {})['0.1'] || {}).milestones || {})], [1, true, []]);
const st = cli('chat-de-fora', 'status');
confere('e o status diz o mesmo, em vez do estado da aula', [REDIRECIONA.test(st.stdout), /Aula atual/.test(st.stdout)], [true, false]);

// 3. O chat novo, aberto na sala: os hooks rodam, o comando reconhece o chat, a aula anda e o tempo é medido.
const ctx = hook('inicio', { session_id: 'chat-da-sala', source: 'startup' });
confere('no chat aberto na sala, o início entrega a aula', /Aula atual/.test(ctx.stdout), true);
hook('turno', { session_id: 'chat-da-sala' });
const marcoNaSala = cli('chat-da-sala', 'milestone', '0.1', 'o-formato');
hook('atividade', { session_id: 'chat-da-sala' });
confere('o marco é registrado', [marcoNaSala.status, Object.keys(estado().aulas['0.1'].milestones)], [0, ['o-formato']]);
confere('e o turno foi medido, na 0.1', fila().filter((x) => x.tipo === 'turno.envio' || x.tipo === 'turno.fim').map((x) => [x.tipo, x.dados.aula]), [['turno.envio', '0.1'], ['turno.fim', '0.1']]);

// 4. Outra sessão nasce na sala no meio do turno (o `claude` que o aluno roda no terminal da sala para outra
// coisa): o chat da aula continua reconhecido, porque os hooks já o viram, e volta a ser a sessão atual.
hook('turno', { session_id: 'chat-da-sala' });
hook('inicio', { session_id: 'outra-sessao', source: 'startup' });
const depois = cli('chat-da-sala', 'milestone', '0.1', 'o-que-o-site-ve');
confere('com outra sessão aberta na sala, o chat da aula segue registrando', [depois.status, estado().sessao_atual.id], [0, 'chat-da-sala']);

// 5. Claude Code que não informa a sessão (versão antiga): não há como saber, e o comando não recusa.
const semId = spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), 'milestone', '0.1', 'quando-trava'], { cwd, encoding: 'utf8', env: { ...process.env, CLAUDE_CODE_SESSION_ID: '' } });
confere('sem o identificador da sessão no ambiente, o comando não recusa', semId.status, 0);

// 6. O que não é aula continua valendo de qualquer chat: o feedback e os comandos de quem desenvolve.
confere('registrar feedback funciona de qualquer chat', cli('chat-de-fora', 'registrar', 'feedback', 'texto=teste').status, 0);

// 7. A recusa tem teto, para nunca trancar a trilha. Aberto em outra pasta: dois chats recusados, o terceiro passa,
// e o site fica sabendo.
abrirChat('fora-2', path.join(ws, 'pasta-pessoal'));
abrirChat('fora-3', path.join(ws, 'pasta-pessoal'));
const antes7 = fila().length;
confere('segundo chat em outra pasta: ainda recusa', cli('fora-2', 'milestone', '0.1', 'quando-trava').status, 1);
const terceiro = cli('fora-3', 'milestone', '0.1', 'quando-trava');
confere('terceiro chat em outra pasta: passa, e sobe o aviso ao site', [terceiro.status, fila().slice(antes7).filter((x) => x.tipo === 'harness.sem_hooks').map((x) => x.dados.causa)], [0, ['fora']]);
confere('e o chat liberado segue passando, sem repetir o aviso', [cli('fora-3', 'status').status, fila().slice(antes7).filter((x) => x.tipo === 'harness.sem_hooks').length], [0, 1]);

// 8. Chat aberto na sala, mas sem hooks (o aplicativo abriu antes de o Node.js existir): a orientação inclui fechar
// e abrir o aplicativo, e o teto é um chat só, porque aqui o aluno já fez a parte dele.
cli(null, 'dev', 'reset', '--forcar');
cli(null, 'conectar', 'nome=Renata', `token=${TOKEN}`);
abrirChat('sala-sem-hooks', cwd);
abrirChat('sala-sem-hooks-2', cwd);
const semHooks = cli('sala-sem-hooks', 'milestone', '0.1', 'o-formato');
confere('na sala sem hooks: recusa, e manda fechar e abrir o aplicativo', [semHooks.status, /fechar o aplicativo/.test(semHooks.stderr), /outra pasta/.test(semHooks.stderr)], [1, true, false]);
confere('o chat de outra pasta não recebe a parte do aplicativo', /fechar o aplicativo/.test(marco.stderr), false);
confere('no chat seguinte ainda sem hooks, passa: a máquina não deixa os hooks rodarem, e a aula não fica trancada', cli('sala-sem-hooks-2', 'milestone', '0.1', 'o-formato').status, 0);

desmontar(ws);
console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
