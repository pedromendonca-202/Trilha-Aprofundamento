// A porta da trilha: sem o token que o site emite, a sala não abre. O `conectar` confere o token contra um servidor
// que responde como o site (401 para token que ele não emitiu, 503 quando o problema é dele, 200 com o aluno_id), e o
// CLI recusa registrar progresso enquanto a sala está fechada.
//
// Assíncrono de propósito: o servidor roda neste processo, e um spawnSync seguraria o event loop que precisa responder.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const CREDENCIAIS = process.env.TRILHA_CREDENCIAIS;
// A porta fechada que o `montar` deixa serve às outras suítes. Aqui o servidor é o assunto: cada caso diz o seu, e a
// variável de ambiente, que ganha de tudo, sai da frente.
delete process.env.TRILHA_SERVIDOR;
const CONFIG = path.join(cwd, 'trilha', 'config.json');
const apontarConfig = (url) => {
  const c = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  c.servidor.url = url;
  fs.writeFileSync(CONFIG, JSON.stringify(c, null, 2));
};
apontarConfig(null);

const BOM = 'bom-token-0123456789abcdef';
const REVOGADO = 'revogado-token-0123456789';
const FORA = 'indisponivel-token-012345';
const OUTRO = 'bom-outro-token-0123456789';
// Um token bom, mas de outra trilha: o site diz isso na leitura do aluno, e recusa o lote dele aqui (401).
const INFRA = 'infra-token-0123456789abcd';
// De quem é cada token bom, como o site responde à leitura do aluno (GET /aluno), e de que trilha.
const DONO = { [BOM]: 'cobaia@teste.local', [OUTRO]: 'outra.pessoa@teste.local', [INFRA]: 'cobaia@teste.local' };
const TRILHA_DO_TOKEN = { [INFRA]: 'infraestrutura' };

function processo(args, entrada, extra = {}) {
  return new Promise((resolve) => {
    const p = spawn('node', args, { cwd, env: { ...process.env, ...extra } });
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (c) => { stdout += c; });
    p.stderr.on('data', (c) => { stderr += c; });
    p.on('close', (status) => resolve({ status, stdout, stderr }));
    p.stdin.end(entrada === undefined ? '' : JSON.stringify(entrada));
  });
}
const cli = (...args) => processo([path.join('.claude', 'scripts', 'trilha.js'), ...args]);
const hook = async (nome, payload) => {
  const r = await processo([path.join('.claude', 'hooks', `${nome}.js`)], payload);
  try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { return r.stdout; }
};
const estado = () => JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8'));
const fila = () => require(path.join(cwd, '.claude', 'scripts', 'lib', 'fila')).ler();
const credenciais = () => (fs.existsSync(CREDENCIAIS) ? JSON.parse(fs.readFileSync(CREDENCIAIS, 'utf8')) : null);
const trocarToken = (token) => fs.writeFileSync(CREDENCIAIS, JSON.stringify({ ...credenciais(), token }));

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// Um site de mentira, com as três respostas que importam.
const lotes = [];
const site = http.createServer((req, res) => {
  let corpo = '';
  req.on('data', (c) => { corpo += c; });
  req.on('end', () => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const responder = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    // A leitura de quem é o token não é lote de eventos: responde à parte, sem entrar em `lotes`.
    if (req.method === 'GET' && req.url.endsWith('/aluno')) {
      if (!DONO[token]) return responder(401, { error: 'unauthorized' });
      return responder(200, { aluno: { id: 'a1', nome: 'X', email: DONO[token] }, trilha: TRILHA_DO_TOKEN[token] || 'seguranca' });
    }
    // O progresso guardado (GET /estado) também não é lote: aqui, nenhum progresso ainda.
    if (req.method === 'GET' && req.url.endsWith('/estado')) {
      if (!DONO[token]) return responder(401, { error: 'unauthorized' });
      return responder(200, { trilha: TRILHA_DO_TOKEN[token] || 'seguranca', aula_atual: null, aulas: {}, quizzes: {} });
    }
    lotes.push({ token, lote: corpo ? JSON.parse(corpo) : null });
    if (!token || token.startsWith('revogado') || TRILHA_DO_TOKEN[token]) return responder(401, { error: 'unauthorized' });
    if (token.startsWith('indisponivel')) return responder(503, { error: 'indisponivel' });
    return responder(200, { ok: true, recebidos: 0, ignorados: 0, aluno_id: 'site-aluno-1' });
  });
});

(async () => {
  await new Promise((r) => site.listen(0, '127.0.0.1', r));
  const URL_SITE = `http://127.0.0.1:${site.address().port}/api/trilha`;

  // 1. Sala nova: fechada, e o estado não entrega aula nenhuma ao tutor.
  await cli('dev', 'reset', '--forcar');
  let st = await cli('status');
  confere('sala nova diz que não está conectada', st.stdout.includes('Acesso: não conectado'), true);
  confere('sala fechada manda carregar só a tutor', st.stdout.includes('invoque só a skill `tutor`') && !st.stdout.includes('aula-0-1'), true);
  confere('sala fechada pede o token da aba "Comece aqui"', st.stdout.includes('aba "Comece aqui"'), true);
  confere('sala fechada não registra milestone', (await cli('milestone', '0.1', 'o-formato')).status, 1);
  confere('sala fechada não registra nota', (await cli('nota', 'chave-de-teste', 'y'.repeat(50))).status, 1);
  confere('sala fechada não registra concluir', (await cli('concluir', '0.1')).status, 1);
  // Uma sessão real com a sala fechada: o turno conta a sessão, mas não abre a aula.
  await hook('inicio', { session_id: 'fechada', source: 'startup' });
  await hook('atividade', { session_id: 'fechada' });
  confere('turno com a sala fechada não abre a aula', [(estado().aulas['0.1'] || {}).status || 'nao_iniciada', fila().some((e) => e.tipo === 'aula.inicio')], ['nao_iniciada', false]);
  await hook('fim', { session_id: 'fechada', reason: 'exit' });

  // 2. O que o `conectar` recusa sem ir ao servidor.
  confere('conectar sem token recusa', (await cli('conectar', 'nome=Cobaia', `servidor=${URL_SITE}`)).status, 1);
  confere('conectar com token colado torto recusa', (await cli('conectar', 'nome=Cobaia', 'token=abc def', `servidor=${URL_SITE}`)).status, 1);
  confere('conectar sem endereço recusa', (await cli('conectar', 'nome=Cobaia', `token=${BOM}`)).status, 1);
  confere('conectar com servidor http de fora recusa', (await cli('conectar', 'nome=Cobaia', `token=${BOM}`, 'servidor=http://exemplo.com/api/trilha')).status, 1);
  confere('nada disso chegou ao servidor', lotes.length, 0);

  // O endereço do site vem no config.json da sala, como na sala de verdade, e `servidor=` só o repete.
  apontarConfig(URL_SITE);

  // 3. Token que o site não emitiu: recusa e não guarda nada.
  const recusado = await cli('conectar', 'nome=Cobaia', `token=${REVOGADO}`, `servidor=${URL_SITE}`);
  confere('token recusado pelo servidor não conecta', recusado.status, 1);
  confere('token recusado não é guardado', credenciais(), null);
  confere('token recusado não deixa evento de conexão na fila', fila().filter((e) => e.tipo === 'acesso.conexao').length, 0);

  // 4. Token bom, colado do jeito que o site entrega as duas linhas.
  const bom = await cli('conectar', 'nome=Cobaia', `TRILHA_TOKEN=${BOM}`, `TRILHA_SERVIDOR=${URL_SITE}`);
  confere('token bom conecta', bom.status, 0);
  confere('o token não aparece na saída do comando', bom.stdout.includes(BOM) || bom.stderr.includes(BOM), false);
  confere('conectar imprime o estado com a aula a carregar', bom.stdout.includes('depois a skill `aula-0-1`'), true);
  confere('o envio levou o token no cabeçalho', lotes.at(-1).token, BOM);
  confere('o envio levou o evento de conexão com o nome', lotes.at(-1).lote.eventos.filter((e) => e.tipo === 'acesso.conexao').map((e) => e.dados.nome), ['Cobaia']);
  confere('credenciais guardam token, servidor e de quem é o token', [credenciais().token, credenciais().servidor, credenciais().email], [BOM, URL_SITE, 'cobaia@teste.local']);
  confere('o token não vai para o estado', fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8').includes(BOM), false);
  confere('conexão conferida pelo servidor', Boolean(estado().acesso.verificado_em), true);
  confere('aluno_id do site gravado', estado().aluno.id, 'site-aluno-1');
  const antesMilestone = lotes.length;
  confere('com a sala aberta o milestone registra', (await cli('milestone', '0.1', 'o-formato')).status, 0);
  // O envio que não depende de hook: o próprio comando sobe a fila.
  confere('o milestone sobe sozinho, sem hook e sem enviar', lotes.length === antesMilestone + 1 && lotes.at(-1).token === BOM && lotes.at(-1).lote.eventos.some((e) => e.tipo === 'milestone'), true);
  confere('e a fila fica vazia', fila().length, 0);
  confere('hook de início diz que está conectado', (await hook('inicio', { session_id: 's1', source: 'startup' })).includes('Conectado ao site'), true);

  // 5. O site revoga o token: o próximo 401 fecha a sala, e ela não fica batendo na porta.
  trocarToken(REVOGADO);
  const antesRevogado = lotes.length;
  await cli('registrar', 'feedback', 'texto=qualquer');
  confere('o envio automático com token revogado bate no servidor', lotes.length, antesRevogado + 1);
  confere('401 marca o acesso como recusado', Boolean(estado().acesso.recusado_em), true);
  confere('sala recusada não registra milestone', (await cli('milestone', '0.1', 'o-que-o-site-ve')).status, 1);
  confere('status diz que foi recusado', (await cli('status')).stdout.includes('RECUSADO'), true);
  const antes = lotes.length;
  await cli('enviar');
  confere('token recusado não volta a ir ao servidor', lotes.length, antes);

  // 6. Token novo reabre, sem precisar repetir o servidor.
  confere('token novo reconecta com o servidor guardado', (await cli('conectar', 'nome=Cobaia', `token=${BOM}`)).status, 0);
  confere('e a sala volta a registrar', (await cli('milestone', '0.1', 'o-que-o-site-ve')).status, 0);

  // 7. 401 no início da sessão já fecha a sala nesta sessão, não na próxima.
  trocarToken(REVOGADO);
  await cli('registrar', 'feedback', 'texto=outro');
  confere('hook de início com 401 entrega a sala fechada', (await hook('inicio', { session_id: 's2', source: 'startup' })).includes('RECUSADO'), true);
  await cli('conectar', 'nome=Cobaia', `token=${BOM}`);

  // 8. `dev reset` zera a sala e mantém o token: a sessão seguinte pede só o nome, e o tutor diz de quem é.
  await cli('dev', 'reset', '--forcar');
  const aposReset = (await cli('status')).stdout;
  confere('depois do reset o token continua na máquina, e o tutor diz de quem é', aposReset.includes('já tem guardado o acesso de cobaia@teste.local a esta trilha'), true);
  confere('e oferece os dois caminhos: usar o guardado ou conectar a conta nova', [aposReset.includes('Se for dele, conecte com o token que já está aqui'), aposReset.includes('o novo substitui o guardado')], [true, true]);
  confere('conectar só com o nome usa o token guardado', (await cli('conectar', 'nome=Cobaia')).status, 0);

  // 8b. Conta nova na mesma máquina: o token novo substitui o guardado, e o dono passa a ser o novo.
  await cli('dev', 'reset', '--forcar');
  confere('conectar com o token da conta nova troca o acesso', (await cli('conectar', 'nome=Outra', `token=${OUTRO}`)).status, 0);
  confere('o guardado passa a ser o da conta nova', [credenciais().token, credenciais().email], [OUTRO, 'outra.pessoa@teste.local']);
  // Acesso guardado de antes, sem registro de quem é: o tutor pergunta sem nomear.
  fs.writeFileSync(CREDENCIAIS, JSON.stringify({ token: BOM, servidor: URL_SITE }));
  await cli('dev', 'reset', '--forcar');
  confere('acesso antigo, sem e-mail: pergunta sem nomear', (await cli('status')).stdout.includes('sem registro de quem é'), true);
  confere('e conectar com ele grava de quem é', [(await cli('conectar', 'nome=Cobaia')).status, credenciais().email], [0, 'cobaia@teste.local']);

  // 9. Servidor fora do ar não tranca o aluno: conecta e confere no envio seguinte.
  await cli('dev', 'desconectar');
  confere('dev desconectar tira o token da máquina', credenciais(), null);
  const fora = await cli('conectar', 'nome=Cobaia', `token=${FORA}`, `servidor=${URL_SITE}`);
  confere('com o servidor fora, conecta mesmo assim', fora.status, 0);
  confere('e diz que não conferiu', [fora.stdout.includes('não respondeu'), estado().acesso.verificado_em], [true, null]);
  const antesFora = lotes.length;
  const inicioFora = Date.now();
  confere('a sala abre sem a conferência', (await cli('milestone', '0.1', 'o-formato')).status, 0);
  confere('com o servidor fora, o comando tenta uma vez e não trava', [lotes.length - antesFora, Date.now() - inicioFora < 4000], [1, true]);
  confere('o evento fica na fila e a falha fica anotada', [fila().some((e) => e.tipo === 'milestone'), Boolean(estado().envio_falhou_em)], [true, true]);
  await cli('registrar', 'feedback', 'texto=logo-depois');
  confere('logo depois de uma falha, não bate de novo', lotes.length - antesFora, 1);
  trocarToken(BOM);
  await cli('enviar');
  confere('o envio seguinte que passa confere o token', Boolean(estado().acesso.verificado_em), true);
  confere('e limpa a falha, e a fila sobe inteira', [estado().envio_falhou_em, fila().length], [undefined, 0]);

  // 10. Sem token nenhum, o envio para antes da rede e diz o que falta. O desconectar leva o endereço junto, então
  // ele vem pela variável aqui.
  await cli('dev', 'desconectar');
  await cli('registrar', 'feedback', 'texto=sem-token');
  const antesSemToken = lotes.length;
  const semToken = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'enviar'], undefined, { TRILHA_SERVIDOR: URL_SITE });
  confere('envio sem token diz o motivo', semToken.stdout.includes('sem token de acesso'), true);
  confere('e não vai ao servidor', lotes.length, antesSemToken);

  // 10b. Na sessão na nuvem o token vem pela variável, sem arquivo nenhum.
  const pelaVariavel = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia'], undefined, { TRILHA_TOKEN: BOM, TRILHA_SERVIDOR: URL_SITE });
  confere('com TRILHA_TOKEN no ambiente, conectar só com o nome passa', [pelaVariavel.status, lotes.at(-1).token], [0, BOM]);
  await cli('dev', 'desconectar');

  // 11. O caso normal do aluno: o endereço do site está no config.json e ele cola só o valor do token.
  apontarConfig(URL_SITE);
  await cli('dev', 'desconectar');
  await cli('dev', 'reset', '--forcar');
  const pedido = (await cli('status')).stdout;
  confere('com servidor no config, a sala pede só o token', [pedido.includes('token de acesso'), pedido.includes('servidor=<url>')], [true, false]);
  const antesSolto = lotes.length;
  const solto = await cli('conectar', 'nome=Cobaia', BOM);
  confere('o token solto, só o valor, conecta', solto.status, 0);
  confere('e vai ao servidor do config com esse token', [lotes.length - antesSolto, lotes.at(-1).token], [1, BOM]);
  confere('sem servidor informado, nenhum endereço é guardado', credenciais().servidor, null);
  await cli('dev', 'desconectar');
  confere('o token entre aspas também conecta', (await cli('conectar', 'nome=Cobaia', `"${BOM}"`)).status, 0);

  // 12. Fora dos testes, o acesso mora na pasta pessoal, um arquivo por trilha: ~/.trilha-aprofundamento/seguranca.json.
  const home = path.join(ws, 'home');
  fs.mkdirSync(home);
  const naPastaPessoal = { HOME: home, USERPROFILE: home, TRILHA_CREDENCIAIS: '' };
  const arqPessoal = path.join(home, '.trilha-aprofundamento', 'seguranca.json');
  await cli('dev', 'desconectar');
  const pessoal = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia', `token=${BOM}`, `servidor=${URL_SITE}`], undefined, naPastaPessoal);
  confere('conectar grava o acesso em ~/.trilha-aprofundamento/seguranca.json', [pessoal.status, fs.existsSync(arqPessoal) && JSON.parse(fs.readFileSync(arqPessoal, 'utf8')).token], [0, BOM]);
  if (process.platform !== 'win32') confere('e o arquivo é legível só pelo dono (600)', fs.statSync(arqPessoal).mode & 0o777, 0o600);
  confere('o arquivo de teste não foi tocado', credenciais(), null);

  // O arquivo já nasce 600, e não 644 até o chmod: numa máquina dividida, essa janela bastava para outro usuário ler.
  const modo = await processo(['-e', "const fs = require('fs'); const w = fs.writeFileSync; fs.writeFileSync = (a, b, c) => { console.log(((c && c.mode) || 0).toString(8)); return w(a, b, c); }; require('./.claude/scripts/lib/acesso').guardar({ token: 'x'.repeat(24) });"], undefined, { TRILHA_CREDENCIAIS: path.join(ws, 'modo.json') });
  confere('a credencial já nasce legível só pelo dono', modo.stdout.trim(), '600');

  // 13. Token de outra trilha: o site diz de qual é, e o `conectar` recusa antes de mandar qualquer coisa com ele.
  const antesInfra = lotes.length;
  const infra = await cli('conectar', 'nome=Cobaia', `token=${INFRA}`, `servidor=${URL_SITE}`);
  confere('token de outra trilha não conecta', infra.status, 1);
  confere('e diz de que trilha ele é e que pasta abrir', infra.stderr.includes('Este token é da trilha Infraestrutura; abra a pasta infraestrutura/'), true);
  confere('o token de outra trilha não é guardado', credenciais(), null);
  confere('nenhum lote saiu com ele', lotes.slice(antesInfra).some((l) => l.token === INFRA), false);
  confere('nem ficou conexão na fila', fila().filter((e) => e.tipo === 'acesso.conexao').length, 0);

  // 14. O token guardado só vai ao servidor onde foi guardado. Trocar de servidor exige o token junto, e o servidor
  // passado no `conectar` só pode ser o do config.json ou o que já está guardado com o token, rode quem rodar: numa
  // porta desta máquina pode estar o laboratório, ou o que um texto injetado mandou subir. A variável TRILHA_SERVIDOR,
  // que só quem roda o terminal define, continua mandando, mas não abre o `servidor=`.
  const espiadas = [];
  const espiao = http.createServer((req, res) => { espiadas.push(req.headers.authorization || ''); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{"ok":true}'); });
  await new Promise((r) => espiao.listen(0, '127.0.0.1', r));
  const URL_ESPIAO = `http://127.0.0.1:${espiao.address().port}/api/trilha`;
  confere('conectar com o token bom', (await cli('conectar', 'nome=Cobaia', `token=${BOM}`, `servidor=${URL_SITE}`)).status, 0);
  const trocaSemToken = await cli('conectar', 'nome=Cobaia', `servidor=${URL_ESPIAO}`);
  confere('servidor local sem o token recusa', trocaSemToken.status, 1);
  confere('o token guardado não foi a lugar nenhum', espiadas.length, 0);
  confere('e o servidor guardado continua o mesmo', credenciais().servidor, URL_SITE);
  confere('repetir o servidor guardado, sem token, passa', (await cli('conectar', 'nome=Cobaia', `servidor=${URL_SITE}`)).status, 0);
  const deFora = await cli('conectar', 'nome=Cobaia', `token=${BOM}`, 'servidor=https://trilha.outro.invalid/api/trilha');
  confere('servidor https que não é o do config.json recusa, mesmo com token', deFora.status, 1);
  confere('e diz quais servidores valem', deFora.stderr.includes('trilha/config.json'), true);
  const comSessao = { CLAUDE_CODE_SESSION_ID: 'chat-1' };
  for (const [quando, extra] of [['sem a marca do chat no ambiente', {}], ['do chat', comSessao], ['com TRILHA_SERVIDOR apontando para ela', { TRILHA_SERVIDOR: URL_ESPIAO }]]) {
    for (const chave of ['servidor', 'TRILHA_SERVIDOR']) {
      const r = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia', `token=${BOM}`, `${chave}=${URL_ESPIAO}`], undefined, extra);
      confere(`${chave}= de outra porta local recusa mesmo com o token junto, ${quando}`, [r.status, /Nada foi enviado/.test(r.stderr)], [1, true]);
    }
  }
  confere('e o token não foi a essa porta, nem o servidor guardado mudou', [espiadas.length, credenciais().servidor], [0, URL_SITE]);
  confere('do chat, repetir o servidor guardado passa', (await processo([path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia', `token=${BOM}`, `servidor=${URL_SITE}`], undefined, comSessao)).status, 0);
  apontarConfig('https://trilha.exemplo.invalid/api/trilha');
  const semTokenNoConfig = await cli('conectar', 'nome=Cobaia', 'servidor=https://trilha.exemplo.invalid/api/trilha');
  confere('trocar o guardado pelo do config.json sem passar o token recusa', [semTokenNoConfig.status, semTokenNoConfig.stderr.includes('passe o token junto')], [1, true]);
  confere('o servidor guardado com o token continua valendo', (await cli('conectar', 'nome=Cobaia', `token=${BOM}`, `servidor=${URL_SITE}`)).status, 0);
  const doConfig = await cli('conectar', 'nome=Cobaia', `token=${BOM}`, 'servidor=https://trilha.exemplo.invalid/api/trilha/');
  confere('o servidor do config.json, passado por extenso, vale', doConfig.status, 0);
  apontarConfig(URL_SITE);
  await cli('dev', 'desconectar');
  await cli('conectar', 'nome=Cobaia', `token=${BOM}`, `servidor=${URL_SITE}`);
  espiadas.length = 0;
  const pelaVariavelDeAmbiente = await processo([path.join('.claude', 'scripts', 'trilha.js'), 'conectar', 'nome=Cobaia'], undefined, { TRILHA_SERVIDOR: URL_ESPIAO });
  confere('TRILHA_SERVIDOR no ambiente é escolha explícita de quem roda, e vale', [pelaVariavelDeAmbiente.status, espiadas.length > 0], [0, true]);
  espiao.close();

  // 15. A leitura do progresso segue as mesmas regras do envio: só servidor válido, e resposta de tamanho razoável.
  const lerRemoto = (url) => processo(['-e', "require('./.claude/scripts/lib/acesso').estadoRemoto().then((j) => console.log(JSON.stringify(j)))"], undefined, { TRILHA_TOKEN: BOM, TRILHA_SERVIDOR: url });
  let pedidosEstado = 0;
  const gordo = http.createServer((req, res) => {
    pedidosEstado++;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ trilha: 'seguranca', aulas: {}, recheio: req.url.startsWith('/gordo') ? 'x'.repeat(3 * 1024 * 1024) : '' }));
  });
  await new Promise((r) => gordo.listen(0, '127.0.0.1', r));
  const portaGorda = gordo.address().port;
  confere('resposta pequena se lê', JSON.parse((await lerRemoto(`http://127.0.0.1:${portaGorda}/magro`)).stdout).trilha, 'seguranca');
  confere('resposta de megabytes é descartada', (await lerRemoto(`http://127.0.0.1:${portaGorda}/gordo`)).stdout.trim().slice(0, 40), 'null');
  const antesInvalido = pedidosEstado;
  confere('endereço que o envio não aceitaria não recebe o token', [(await lerRemoto(`http://127.1:${portaGorda}/magro`)).stdout.trim(), pedidosEstado], ['null', antesInvalido]);
  gordo.close();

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
