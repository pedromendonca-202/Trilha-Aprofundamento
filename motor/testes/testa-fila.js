// Todo evento diz de que trilha é, e o lote também: o site recusa o token de uma trilha mandando evento de outra, e
// só consegue recusar se o lote disser de onde veio. A trilha é a do trilha/config.json da sala, e não um nome fixo
// no código: aqui a sala de teste é trocada para `arquitetura`, e é isso que precisa aparecer na fila e no lote.
//
// Assíncrono de propósito: o servidor roda neste processo, e um spawnSync seguraria o event loop que precisa responder.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { TOKEN, git, montar, desmontar } = require('./copia');

const { ws, raiz, repo: cwd } = montar();
delete process.env.TRILHA_SERVIDOR;
const CONFIG = path.join(cwd, 'trilha', 'config.json');
const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
config.trilha = 'arquitetura';
fs.writeFileSync(CONFIG, JSON.stringify(config, null, 2));
// Commitado, para o harness da sala de teste não sair "sujo" por causa da troca.
git(raiz, 'commit', '--quiet', '-am', 'sala de teste da arquitetura');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

function processo(args, extra = {}) {
  return new Promise((resolve) => {
    const p = spawn('node', args, { cwd, env: { ...process.env, ...extra } });
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (c) => { stdout += c; });
    p.stderr.on('data', (c) => { stderr += c; });
    p.on('close', (status) => resolve({ status, stdout, stderr }));
    p.stdin.end('');
  });
}
const cli = (...args) => processo([path.join('.claude', 'scripts', 'trilha.js'), ...args]);
const fila = () => require(path.join(cwd, '.claude', 'scripts', 'lib', 'fila')).ler();

// Um site que guarda cada lote e responde 200, mas só depois de o teste olhar a fila: enquanto `segurar` estiver
// ligado, o POST responde 503 e os eventos ficam no disco.
const lotes = [];
let segurar = true;
const site = http.createServer((req, res) => {
  let corpo = '';
  req.on('data', (c) => { corpo += c; });
  req.on('end', () => {
    const responder = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    if (req.method === 'GET' && req.url.endsWith('/aluno')) return responder(200, { aluno: { id: 'a1', nome: 'X', email: 'x@teste.local' }, trilha: 'arquitetura' });
    if (segurar) return responder(503, { error: 'indisponivel' });
    lotes.push(JSON.parse(corpo));
    return responder(200, { ok: true, recebidos: 0, ignorados: 0, aluno_id: 'site-aluno-1' });
  });
});

(async () => {
  await new Promise((r) => site.listen(0, '127.0.0.1', r));
  const URL_SITE = `http://127.0.0.1:${site.address().port}/api/trilha`;

  process.env.TRILHA_SERVIDOR = URL_SITE;
  await cli('dev', 'reset', '--forcar');
  await cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
  await cli('milestone', '0.1', 'o-formato');
  await cli('registrar', 'feedback', 'texto=qualquer');
  await cli('dev', 'ir', '0.1');
  const eventos = fila();
  confere('a fila tem eventos de vários tipos para conferir', ['acesso.conexao', 'milestone', 'feedback', 'dev.ir'].every((t) => eventos.some((e) => e.tipo === t)), true);
  confere('todo evento enfileirado leva a trilha do config.json', eventos.filter((e) => e.trilha !== 'arquitetura').map((e) => e.tipo), []);

  // Um módulo da biblioteca, chamado direto, também carimba a trilha: o carimbo é da fila, não de quem chama.
  const direto = require(path.join(cwd, '.claude', 'scripts', 'lib', 'fila')).enfileirar('teste.direto', { x: 1 }, null);
  confere('o evento enfileirado direto pela biblioteca também leva a trilha', direto.trilha, 'arquitetura');

  segurar = false;
  const env = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'enviar']);
  confere('o envio passou', env.status, 0);
  confere('o site recebeu um lote', lotes.length, 1);
  const lote = lotes[0] || {};
  confere('o corpo do lote leva a trilha', lote.trilha, 'arquitetura');
  confere('e cada evento do lote também', (lote.eventos || []).length > 0 && lote.eventos.every((e) => e.trilha === 'arquitetura'), true);

  site.close();
  desmontar(ws);
  console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
  process.exit(falhas ? 1 : 0);
})().catch((err) => {
  console.error(err);
  site.close();
  desmontar(ws);
  process.exit(1);
});
