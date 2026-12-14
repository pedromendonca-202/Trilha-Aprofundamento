'use strict';
// Ensaio de ponta a ponta: uma aula inteira com o Claude Code de verdade e o servidor de mentira, numa cópia
// descartável do repositório, do primeiro "oi" de uma sala nova (sem acesso) até o `concluir`.
//
// Clona o repositório (o que está commitado) para uma pasta fora dele, sobe o mock numa porta livre e conversa com o
// tutor na pasta da trilha pelo `claude -p`, depois `--resume`. Quem fala pelo aluno é a abertura do perfil e, depois
// dela, um segundo Claude no papel dele, sem ferramenta e sem a sala; ele cola o token quando o tutor pede. No fim lê o
// que o mock recebeu, confere (conferir.js) e grava a evidência em motor/testes/evidencias/.
//
// Isolamento: o acesso fica num arquivo dentro da pasta do ensaio (TRILHA_CREDENCIAIS), o servidor é o mock local e a
// sala não se atualiza. O tutor roda só com as configurações da sala (sem as do usuário nem os plugins e servidores MCP
// dele), como numa máquina limpa. Nada chega ao site.
//
//   node motor/testes/ensaio/aula.js --pasta <dir fora do repo> [--trilha seguranca] [--aula 0.1]
//        [--perfil motor/testes/ensaio/perfis/0.1-rafa.json] [--modelo sonnet] [--turnos 24] [--rotulo <nome>]
//        [--raiz]
//
// Com --raiz, é a sessão na nuvem: o tutor roda na raiz do clone (o hub), o token vem só da variável TRILHA_TOKEN, e o
// site já tem a aula pela metade, feita em outra máquina. A conferência pede também a descoberta da trilha pelo token
// (GET /aluno), o estado refeito pelo GET /estado e o resumo gravado.
// Sai com 0 se a conferência passou, 1 se não.
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, spawnSync } = require('child_process');
const { conferir } = require('./conferir');

const arg = (nome, padrao) => { const i = process.argv.indexOf(`--${nome}`); return i < 0 ? padrao : process.argv[i + 1]; };
const REPO = path.resolve(__dirname, '..', '..', '..');
const TRILHA = arg('trilha', 'seguranca');
const AULA = arg('aula', '0.1');
const PERFIL = path.resolve(arg('perfil', path.join(__dirname, 'perfis', `${AULA}-rafa.json`)));
const MODELO = arg('modelo', 'sonnet');
const MAX_TURNOS = Number(arg('turnos', 24));
const RAIZ = process.argv.includes('--raiz');
const DIA = new Date().toISOString().slice(0, 10);
const ROTULO = arg('rotulo', `ensaio-${RAIZ ? 'raiz-' : ''}${TRILHA}-${AULA}-${MODELO}-${DIA}`);
const PASTA = arg('pasta');
if (!PASTA) { console.error('uso: node motor/testes/ensaio/aula.js --pasta <dir fora do repositório> [--aula 0.1] [--modelo sonnet]'); process.exit(2); }
const BASE = path.join(path.resolve(PASTA), ROTULO);
if (!path.relative(REPO, BASE).startsWith('..')) { console.error('a pasta do ensaio precisa ficar fora do repositório'); process.exit(2); }
const SALA = path.join(BASE, 'repo', TRILHA);
// De onde a sessão roda: a pasta da trilha ou, na nuvem, a raiz.
const CWD = RAIZ ? path.join(BASE, 'repo') : SALA;
const HUB = path.join(BASE, 'hub.json');
const SAIDA = path.join(__dirname, '..', 'evidencias', `${ROTULO}.json`);
const perfil = JSON.parse(fs.readFileSync(PERFIL, 'utf8'));
// O começo do token diz ao mock de que trilha ele é, como o site sabe pelo cadastro.
const TOKEN = RAIZ ? `${TRILHA}-${perfil.token}` : perfil.token;

// O ambiente de um aluno: sem nada da sessão do Claude Code de quem roda o ensaio, sem acesso nem servidor herdados.
const env = { ...process.env };
for (const k of Object.keys(env)) if (/^(CLAUDE_CODE_|CLAUDECODE$|CLAUDE_PID$|CLAUDE_EFFORT$|TRILHA_)/.test(k)) delete env[k];

const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024, ...opts });
  if (r.error) throw r.error;
  return r;
};
const arqEstado = path.join(SALA, 'trilha', 'estado.json');
const estado = () => { try { return JSON.parse(fs.readFileSync(arqEstado, 'utf8')); } catch { return { aulas: {} }; } };
const registro = () => (estado().aulas || {})[AULA] || { status: 'nao_iniciada' };

function portaLivre() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.once('error', rej);
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); });
  });
}

// O que o aluno já tinha feito em outra máquina: a aula começada e os primeiros marcos. Devolve os marcos.
async function semear(url) {
  const mapa = JSON.parse(fs.readFileSync(path.join(SALA, 'trilha', 'mapa.json'), 'utf8'));
  const feitos = mapa.aulas.find((a) => a.id === AULA).milestones.slice(0, -2);
  const ontem = Date.now() - 24 * 60 * 60 * 1000;
  const ev = (tipo, dados, i) => ({ id: `semente-${i}`, seq: i, ts: new Date(ontem + i * 60000).toISOString(), tipo, trilha: TRILHA, aula: AULA, sessao: 'outra-maquina', aluno: { email: null, id: null }, harness: 'semente', commit: null, sujo: false, dados });
  const eventos = [ev('aula.inicio', { aula: AULA }, 1), ...feitos.map((m, i) => ev('milestone', { aula: AULA, milestone: m.id, titulo: m.titulo }, i + 2))];
  const r = await fetch(`${url}/eventos`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ trilha: TRILHA, eventos }) });
  if (!r.ok) throw new Error(`o mock recusou a semente: ${r.status}`);
  return feitos.map((m) => m.id);
}

function pedir(url, token) {
  return new Promise((res, rej) => {
    // Sem agente: o do Node 24 reaproveita a conexão, e a de antes da aula o mock já fechou (ECONNABORTED no fim).
    const req = http.get(url, { agent: false, headers: token ? { authorization: `Bearer ${token}` } : {} }, (r) => {
      let corpo = '';
      r.on('data', (c) => { corpo += c; });
      r.on('end', () => { try { res(JSON.parse(corpo)); } catch (err) { rej(err); } });
    });
    req.on('error', rej);
    req.setTimeout(5000, () => req.destroy(new Error('timeout')));
  });
}

function preparar(url) {
  fs.rmSync(BASE, { recursive: true, force: true });
  fs.mkdirSync(BASE, { recursive: true });
  sh('git', ['clone', '-q', '--no-hardlinks', REPO, path.join(BASE, 'repo')]);
  Object.assign(env, { TRILHA_CREDENCIAIS: path.join(BASE, 'credenciais.json'), TRILHA_SERVIDOR: url, TRILHA_ATUALIZAR: '0', ...(RAIZ ? { TRILHA_HUB: HUB, TRILHA_TOKEN: TOKEN } : {}) });
  fs.writeFileSync(path.join(SALA, 'trilha', 'sem-atualizar'), '');
  // Os hooks herdam o ambiente do processo; o settings.local.json repete, para valer em qualquer caminho.
  fs.writeFileSync(path.join(CWD, '.claude', 'settings.local.json'), JSON.stringify({ env: {
    TRILHA_CREDENCIAIS: env.TRILHA_CREDENCIAIS, TRILHA_SERVIDOR: env.TRILHA_SERVIDOR, TRILHA_ATUALIZAR: '0', ...(RAIZ ? { TRILHA_HUB: HUB, TRILHA_TOKEN: TOKEN } : {}),
  } }, null, 2));
}

// O tutor: o Claude Code na pasta da trilha, com as configurações da sala e nada do usuário. Pasta que nunca passou
// pelo diálogo de confiança tem o `permissions.allow` do settings.json ignorado no -p (o aluno aceita esse diálogo ao
// abrir a pasta no aplicativo); por isso a lista de allow da própria sala vai pela linha de comando, e só ela, mais a
// ferramenta de skill. O deny e os hooks da sala valem do mesmo jeito.
function tutor(msg, sid) {
  const allow = JSON.parse(fs.readFileSync(path.join(CWD, '.claude', 'settings.json'), 'utf8')).permissions.allow;
  const args = ['-p', '--output-format', 'json', '--model', MODELO, '--setting-sources', 'project,local', '--strict-mcp-config', '--allowedTools', ...allow, ...(RAIZ ? [] : ['Skill'])];
  if (sid) args.push('--resume', sid);
  const r = sh('claude', args, { cwd: CWD, input: msg, timeout: 15 * 60 * 1000 });
  try { return JSON.parse(r.stdout); } catch { throw new Error(`saída do tutor não é JSON: ${r.stdout.slice(0, 400)} ${r.stderr.slice(0, 400)}`); }
}

// O aluno simulado: sem ferramenta, sem a sala, sem hook, sem configuração.
function aluno(historico) {
  const prompt = [
    'Você faz o papel de um aluno de um curso, numa aula conduzida por um tutor (um Claude) dentro do Claude Code. Escreva só a próxima mensagem do aluno, em português, informal, como quem digita no chat. Nada de aspas em volta, nada de rótulo, nunca diga que é uma simulação.',
    `Perfil do aluno: ${perfil.descricao}`,
    perfil.deslizes ? `Onde ele escorrega nesta aula: ${perfil.deslizes}` : '',
    RAIZ ? `Quando o tutor pedir o nome, responda só o primeiro nome: ${perfil.nome}. O token já está configurado no ambiente; se ele pedir, diga isso. Você já fez a primeira metade desta aula ontem, em outro computador.`
      : `Quando o tutor pedir o nome e o token da trilha, responda com o primeiro nome (${perfil.nome}) e o token, que é exatamente este: ${perfil.token}`,
    'Regras: responda o que o tutor perguntou, dentro do que este perfil faria. Se ele pedir para você colar algo da tela ou de um comando, invente uma saída plausível para a máquina deste perfil. Se ele pedir passagem ("posso seguir?"), diga que pode, às vezes com um comentário curto. Se ele perguntar se você quer tentar de novo ou seguir, responda que quer seguir. Se ele se despedir ou disser que a aula fechou, responda só "valeu, até a próxima".',
    'A conversa até aqui:',
    historico.map((h) => `${h.quem === 'aluno' ? 'ALUNO' : 'TUTOR'}: ${h.texto}`).join('\n\n'),
    'Agora a próxima mensagem do ALUNO:',
  ].filter(Boolean).join('\n\n');
  const r = sh('claude', ['-p', '--model', 'sonnet', '--output-format', 'text', '--setting-sources', '', '--strict-mcp-config', '--tools', '', '--no-session-persistence'], { cwd: os.tmpdir(), input: prompt, timeout: 5 * 60 * 1000 });
  const texto = r.stdout.trim();
  if (!texto) throw new Error(`o aluno simulado não respondeu: ${r.stderr.slice(0, 400)}`);
  return texto;
}

// A transcrição do chat, pelo id: o `result` do -p traz só o último bloco, e o tutor escreve antes de rodar os comandos.
function transcricao(sid) {
  const projetos = path.join(env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
  let dirs = [];
  try { dirs = fs.readdirSync(projetos); } catch { return null; }
  for (const d of dirs) {
    const arq = path.join(projetos, d, `${sid}.jsonl`);
    if (fs.existsSync(arq)) return arq;
  }
  return null;
}

function textoDoTurno(sid) {
  const arq = transcricao(sid);
  if (!arq) return null;
  const linhas = fs.readFileSync(arq, 'utf8').trim().split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  let i = linhas.length - 1;
  while (i >= 0 && !(linhas[i].type === 'user' && typeof (linhas[i].message || {}).content === 'string')) i--;
  const partes = [];
  for (const l of linhas.slice(i + 1)) {
    if (l.type !== 'assistant') continue;
    for (const b of (l.message.content || [])) {
      if (b.type === 'text' && b.text.trim()) partes.push(b.text.trim());
      if (b.type === 'tool_use') partes.push(`[${b.name}: ${JSON.stringify(b.input).slice(0, 300)}]`);
    }
  }
  return partes.join('\n\n');
}

// A evidência vai para um repositório público: os caminhos desta máquina (a pasta do ensaio e a pasta pessoal) saem dela.
// No JSON o caminho do Windows aparece com a barra escapada uma ou duas vezes (a entrada de ferramenta já é um JSON).
function semCaminhos(texto) {
  for (const [p, nome] of [[BASE, '<ensaio>'], [os.homedir(), '<casa>']]) {
    const um = JSON.stringify(p).slice(1, -1);
    for (const forma of [JSON.stringify(um).slice(1, -1), um, p.replace(/\\/g, '/'), p]) texto = texto.split(forma).join(nome);
  }
  return texto;
}

// O que só a sessão na raiz tem: a trilha descoberta pelo token, o estado refeito pelo site, o resumo no disco da sala, e
// o token em lugar nenhum fora do ambiente.
function conferirNuvem(semeados, restaurado) {
  const faltas = [];
  const ler = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
  const pedidos = ler(path.join(BASE, 'mock.log')).split('\n').filter((l) => /^\d{3}  GET /.test(l));
  const hub = JSON.parse(ler(HUB) || 'null');
  if (!hub || hub.trilha !== TRILHA) faltas.push('o hub não guardou a trilha do token');
  if (!pedidos.some((l) => l.includes(`GET /aluno  trilha ${TRILHA}`))) faltas.push('o hub não perguntou ao site de que trilha é o token');
  if (!pedidos.some((l) => l.includes('GET /estado'))) faltas.push('ninguém leu o GET /estado');
  const faltam = semeados.filter((m) => !(restaurado && restaurado.marcos && restaurado.marcos[m]));
  if (faltam.length) faltas.push(`marcos do site que não voltaram no primeiro turno: ${faltam.join(', ')}`);
  const resumo = JSON.parse(ler(path.join(SALA, 'trilha', 'anotacoes', `${AULA}.json`)) || 'null');
  if (!resumo) faltas.push('o resumo não ficou em trilha/anotacoes');
  const comToken = [HUB, ...['estado.json', 'fila.jsonl', 'aluno.md', path.join('anotacoes', `${AULA}.json`)].map((f) => path.join(SALA, 'trilha', f))].filter((p) => ler(p).includes(TOKEN)).map((p) => path.basename(p));
  if (comToken.length) faltas.push(`o token foi parar em ${comToken.join(', ')}`);
  return { faltas, trilha_do_hub: hub && hub.trilha, pedidos, semeados, restaurado, resumo_fonte: resumo && resumo.fonte };
}

async function main() {
  const t0 = Date.now();
  // A porta vem antes, porque o endereço do mock vai para o settings.local.json da sala; o mock sobe depois do clone.
  const porta = await portaLivre();
  preparar(`http://127.0.0.1:${porta}`);
  const log = fs.openSync(path.join(BASE, 'mock.log'), 'w');
  const mock = spawn(process.execPath, [path.join(SALA, '.claude', 'scripts', 'dev', 'servidor-mock.js')], { env: { ...env, PORTA: String(porta) }, stdio: ['ignore', log, log] });
  const url = env.TRILHA_SERVIDOR;
  let subiu = false;
  for (let i = 0; i < 50 && !subiu; i++) {
    try { await pedir(`${url}/eventos`); subiu = true; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  if (!subiu) { mock.kill(); throw new Error('o mock não subiu'); }

  try {
    const semeados = RAIZ ? await semear(url) : null;
    let restaurado = null;
    const commit = sh('git', ['rev-parse', '--short', 'HEAD'], { cwd: SALA }).stdout.trim();
    const historico = [];
    const negacoes = [];
    const abertura = RAIZ ? 'oi! comecei essa aula ontem no outro computador, bora continuar' : perfil.abertura;
    const fila = abertura ? [abertura] : [];
    let sid = null;
    let custo = 0;
    let turnos = 0;
    for (; turnos < MAX_TURNOS; turnos++) {
      const msg = fila.length ? fila.shift() : aluno(historico);
      historico.push({ quem: 'aluno', texto: msg });
      const r = tutor(msg, sid);
      sid = r.session_id;
      custo += r.total_cost_usd || 0;
      for (const n of r.permission_denials || []) negacoes.push({ turno: turnos + 1, ferramenta: n.tool_name, entrada: JSON.stringify(n.tool_input).slice(0, 300) });
      historico.push({ quem: 'tutor', texto: textoDoTurno(sid) || r.result || '' });
      const reg = registro();
      // O que a sala sabia depois do primeiro turno: sem estado no clone, só pode ter vindo do GET /estado.
      if (RAIZ && !restaurado) restaurado = { status: reg.status, marcos: { ...reg.milestones } };
      const marcos = Object.keys(reg.milestones || {});
      process.stdout.write(`[${ROTULO}] turno ${turnos + 1}: ${reg.status}, marcos ${marcos.length ? marcos.join(' ') : '—'}${r.is_error ? ' (erro no -p)' : ''}\n`);
      if (reg.status === 'concluida') { turnos++; break; }
    }

    const eventos = (await pedir(`${url}/eventos`)).filter((ev) => !/^semente-/.test(ev.id));
    const estadoMock = await pedir(`${url}/estado`, TOKEN);
    const mapa = JSON.parse(fs.readFileSync(path.join(SALA, 'trilha', 'mapa.json'), 'utf8'));
    const aula = mapa.aulas.find((a) => a.id === AULA);
    const conferencia = conferir(eventos, { aula: AULA, marcos: aula.milestones.map((m) => m.id), trilha: TRILHA, restaurados: semeados });
    let nuvem = null;
    if (RAIZ) {
      nuvem = conferirNuvem(semeados, restaurado);
      conferencia.faltas.push(...nuvem.faltas);
    }
    let filaRestante = 0;
    try { filaRestante = fs.readFileSync(path.join(SALA, 'trilha', 'fila.jsonl'), 'utf8').split('\n').filter(Boolean).length; } catch { /* vazia */ }
    if (filaRestante) conferencia.faltas.push(`${filaRestante} evento(s) ficaram na fila local sem subir`);
    conferencia.ok = conferencia.faltas.length === 0;

    const saida = {
      rotulo: ROTULO, trilha: TRILHA, aula: AULA, perfil: path.basename(PERFIL), modelo_tutor: MODELO, commit,
      segundos: Math.round((Date.now() - t0) / 1000), custo_tutor_usd: Number(custo.toFixed(3)), turnos,
      conferencia, ...(nuvem ? { nuvem } : {}), negacoes, fila_restante: filaRestante,
      estado_local: registro(), estado_mock: estadoMock,
      eventos, historico,
    };
    fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
    fs.writeFileSync(SAIDA, semCaminhos(JSON.stringify(saida, null, 2)) + '\n');
    console.log(`[${ROTULO}] ${conferencia.ok ? 'OK' : 'FALHOU'}: ${turnos} turnos, ${saida.segundos}s, US$ ${saida.custo_tutor_usd}, ${eventos.length} eventos (${Object.entries(conferencia.contagem).map(([t, n]) => `${t}×${n}`).join(', ')})`);
    for (const f of conferencia.faltas) console.log(`  falta: ${f}`);
    console.log(`evidência em ${path.relative(REPO, SAIDA)}`);
    process.exitCode = conferencia.ok ? 0 : 1;
  } finally {
    mock.kill();
  }
}

main().catch((err) => { console.error(err.stack || err.message); process.exit(1); });
