#!/usr/bin/env node
'use strict';
// O hub da raiz do repositório. A sessão na nuvem sempre começa na raiz, e não na
// pasta de uma trilha: o Claude Code lê o .claude/settings.json da raiz, cujos
// hooks chamam este arquivo. Ele descobre a trilha do aluno pelo token e chama o
// hook da sala dela (<trilha>/.claude/hooks/<evento>.js), com a mesma entrada.
//
//   node motor/hub.js inicio | turno | atividade [--interrompido] | fim | guarda   (os hooks da raiz)
//   node motor/hub.js conectar nome="<nome>" token=<token>                        (o primeiro chat, sem trilha ainda)
//
// De qual trilha é o token, quem diz é o site (GET /aluno). O hub guarda só a
// resposta, em ~/.trilha-aprofundamento/hub.json: a trilha e o hash do token, nunca
// o token, que fica onde a sala guarda (o `conectar` dela). Com TRILHA_TOKEN no
// ambiente (o jeito da nuvem), é ele que vale; sem ele, vale a trilha guardada.
//
// Vista da raiz, a sala é uma pasta: o texto que a sala manda ao tutor sai daqui
// com o caminho dela na frente (`node seguranca/.claude/scripts/trilha.js`), e a
// skill, que aqui não carrega pelo nome, com o caminho do arquivo dela.
//
// Como os hooks da sala, nada aqui trava a aula: erro vira aviso. A exceção é a
// guarda: o que ela não consegue conferir não roda.
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const TITULOS = { seguranca: 'Segurança', infraestrutura: 'Infraestrutura', arquitetura: 'Arquitetura', codebase: 'Codebase' };
const TRILHAS = Object.keys(TITULOS);
// A variável troca o lugar do arquivo (os testes usam, para não tocar no acesso de quem roda).
const HUB = process.env.TRILHA_HUB || path.join(os.homedir(), '.trilha-aprofundamento', 'hub.json');
const FORMATO_TOKEN = /^[A-Za-z0-9_-]{20,200}$/;

const sala = (t) => path.join(REPO, t);
const cliDa = (t) => path.join(sala(t), '.claude', 'scripts', 'trilha.js');
const existe = (t) => fs.existsSync(cliDa(t));
const marca = (token) => crypto.createHash('sha256').update(token).digest('hex');
const lerJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };

function lerHub() {
  const h = lerJson(HUB);
  return h && TRILHAS.includes(h.trilha) ? h : null;
}

function gravarHub(trilha, token) {
  fs.mkdirSync(path.dirname(HUB), { recursive: true });
  // Legível só pelo dono desde que nasce, onde o sistema entende permissão (no Windows, não faz nada).
  const tmp = `${HUB}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ trilha, marca: marca(token), guardado_em: new Date().toISOString() }, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, HUB);
}

function lerStdin(timeoutMs = 500) {
  return new Promise((resolve) => {
    let dados = '';
    let fechado = false;
    let alarme = null;
    const fim = () => { if (!fechado) { fechado = true; clearTimeout(alarme); resolve(dados); } };
    if (process.stdin.isTTY) return fim();
    alarme = setTimeout(fim, timeoutMs);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { dados += c; });
    process.stdin.on('end', fim);
    process.stdin.on('error', fim);
  });
}

// O endereço do site: a variável, como nas salas, ou o do config.json de uma sala (as três apontam para o mesmo site).
function servidor() {
  let url = process.env.TRILHA_SERVIDOR;
  if (!url) for (const t of TRILHAS) { url = ((lerJson(path.join(sala(t), 'trilha', 'config.json')) || {}).servidor || {}).url; if (url) break; }
  url = String(url || '').trim().replace(/\/+$/, '');
  return /^https:\/\/[^\s/]+/.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url) ? url : null;
}

// De que trilha é o token, pelo site. { trilha } | { motivo: 'recusado' | 'sem-resposta' | 'sem-trilha' }.
async function perguntarAoSite(token, timeoutMs) {
  const url = servidor();
  if (!url) return { motivo: 'sem-resposta' };
  if (process.env.TRILHA_REDE === 'local' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url)) return { motivo: 'sem-resposta' };
  try {
    const r = await fetch(`${url}/aluno`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(timeoutMs) });
    if (r.status === 401) return { motivo: 'recusado' };
    if (!r.ok) return { motivo: 'sem-resposta' };
    const j = await r.json();
    // A trilha vem do site e vai parar num caminho e numa mensagem: só um id conhecido passa.
    return j && typeof j.trilha === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(j.trilha) ? { trilha: j.trilha } : { motivo: 'sem-trilha' };
  } catch {
    return { motivo: 'sem-resposta' };
  }
}

// A trilha desta sessão. Com o token no ambiente, ela é a dele: guardada se o hub já perguntou ao site por este mesmo
// token, e senão perguntada agora (só onde a espera cabe: o início e o conectar). Sem o token no ambiente, a guardada.
async function descobrir({ rede }) {
  const doAmbiente = String(process.env.TRILHA_TOKEN || '').trim();
  const salvo = lerHub();
  if (!doAmbiente) return salvo ? { trilha: salvo.trilha } : { motivo: 'sem-token' };
  if (salvo && salvo.marca === marca(doAmbiente)) return { trilha: salvo.trilha };
  if (!rede) return { motivo: 'sem-token' };
  const r = await perguntarAoSite(doAmbiente, 2500);
  if (r.trilha && TRILHAS.includes(r.trilha)) gravarHub(r.trilha, doAmbiente);
  return { ...r, ambiente: true };
}

// O texto da sala, visto da raiz: todo caminho .claude/ da sala ganha a pasta da trilha na frente, e toda skill citada
// pelo nome ganha o caminho do arquivo dela, que é como ela se carrega daqui. A oficina, irmã da sala, fica na raiz.
function prefixar(texto, t) {
  return String(texto || '')
    .replace(/(^|[^\w./\\-])\.claude\//g, `$1${t}/.claude/`)
    .replace(/\.\.\/(?=oficina-)/g, '')
    .replace(/skill `([a-z0-9][a-z0-9-]*)`/g, (m, nome) => `${m} (arquivo \`${t}/.claude/skills/${nome}/SKILL.md\`)`);
}

function cabecalho(t) {
  return [
    `# Sessão na raiz do repositório: trilha ${TITULOS[t]}`,
    '',
    `Esta sessão começou na raiz do repositório, e não na pasta da trilha. A trilha deste aluno é ${TITULOS[t]}, na pasta \`${t}/\`, e tudo o que vem abaixo e nas skills vale com o caminho dela na frente:`,
    `- os comandos da trilha rodam daqui com o prefixo: \`node ${t}/.claude/scripts/trilha.js <comando>\`. Onde uma skill ou a saída de um comando mostrar o comando sem a pasta na frente, rode com o prefixo;`,
    `- as skills da trilha não carregam pelo nome aqui: invocar uma skill é ler o arquivo dela, \`${t}/.claude/skills/<nome>/SKILL.md\`, e seguir como se ela tivesse sido invocada. As regras da sala estão em \`${t}/CLAUDE.md\` e valem aqui, com a mesma troca de caminho;`,
    `- o rascunho (o resumo da aula, a sugestão) se grava em \`${t}/trilha/tmp/\`; no argumento \`arquivo=\` do comando, o caminho continua \`trilha/tmp/...\`, relativo à pasta da trilha;`,
    `- a oficina do aluno, que nas skills é \`../oficina-${t}\`, daqui é \`oficina-${t}\`.`,
  ].join('\n');
}

const COMANDO_CONECTAR = 'node motor/hub.js conectar nome="<primeiro nome>" token=<token>';

// O resumo de antes do `conectar`: sem trilha, não há sala a chamar, e o tutor só pede o nome e o token.
function portaDoHub(d) {
  const linhas = ['# Estado da trilha (gerado pelo harness, não editado pelo aluno)', ''];
  linhas.push('Sessão na raiz do repositório, que tem quatro trilhas: Segurança, Infraestrutura, Arquitetura e Codebase. A trilha deste aluno ainda não foi conectada, e é o token de acesso que diz qual é.');
  if (d.ambiente && d.motivo === 'recusado') {
    linhas.push('O ambiente desta sessão tem um token (a variável TRILHA_TOKEN), e o site o recusou: ele não existe ou foi revogado. Diga isso em duas linhas, sem jargão: o token novo está no site, na aba "Comece aqui" da trilha, e ele troca o valor da variável no ambiente da sessão na nuvem e abre uma sessão nova. Nesta não há aula.');
  } else if (d.ambiente) {
    linhas.push('O ambiente desta sessão tem um token (a variável TRILHA_TOKEN), mas o site não respondeu agora, e é ele que diz de qual trilha o token é. Diga isso em duas linhas, sem jargão: se a sessão é na nuvem, o endereço do site precisa estar liberado na rede do ambiente, como o README do repositório explica. Peça o primeiro nome dele e tente conectar com:');
    linhas.push('  node motor/hub.js conectar nome="<primeiro nome>"');
  } else {
    linhas.push('Antes de qualquer conteúdo, apresente-se em duas linhas e peça duas coisas: o primeiro nome e o token de acesso da trilha, que está no site, na aba "Comece aqui" da trilha. Ele cola só o valor, do jeito que veio. Registre com:');
    linhas.push(`  ${COMANDO_CONECTAR}`);
  }
  linhas.push('');
  linhas.push('Enquanto a conexão não passar, não há aula: não carregue skill nenhuma, não ensine, não abra referência. Se ele não tem o token, diga que ele está no site, na aba "Comece aqui" da trilha, e pare aí. Se o `conectar` recusar, diga o que o comando disse, com as suas palavras. Quando ele passar, imprime o estado da trilha com a aula a carregar: siga dali, neste mesmo chat.');
  linhas.push('O token é dele e não volta ao chat: não repita, não mostre onde fica guardado, não escreva em arquivo. Quem guarda é o `conectar`, fora deste repositório.');
  return linhas.join('\n');
}

function rodarHook(t, nome, entrada, extra = [], timeout = 9000) {
  return spawnSync(process.execPath, [path.join(sala(t), '.claude', 'hooks', `${nome}.js`), ...extra], {
    input: entrada, encoding: 'utf8', timeout, windowsHide: true, cwd: process.cwd(),
  });
}

const contextoDe = (stdout) => { try { return JSON.parse(stdout).hookSpecificOutput.additionalContext || ''; } catch { return ''; } };
const injetar = (evento, texto) => process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: evento, additionalContext: texto } }));

async function inicio(bruto) {
  const d = await descobrir({ rede: true });
  if (!d.trilha) return injetar('SessionStart', portaDoHub(d));
  const t = d.trilha;
  if (!existe(t)) return injetar('SessionStart', `O token desta sessão é da trilha ${TITULOS[t] || t}, e a pasta dela (\`${t}/\`) não está neste repositório. Diga isso ao aluno em uma linha: falta atualizar o repositório. Nesta sessão não há aula.`);
  const r = rodarHook(t, 'inicio', bruto, [], 12000);
  const ctx = contextoDe(r.stdout) || `Harness: o hook de início da sala não respondeu. Siga a aula normalmente e, se puder, rode \`node .claude/scripts/trilha.js status\` para ver o estado.`;
  injetar('SessionStart', `${cabecalho(t)}\n\n${prefixar(ctx, t)}`);
}

// Turno, atividade e fim: sem trilha, nada a fazer; com ela, o hook da sala. Só o turno fala com o tutor.
async function repassar(nome, bruto, extra) {
  const d = await descobrir({ rede: false });
  if (!d.trilha || !existe(d.trilha)) return;
  const r = rodarHook(d.trilha, nome, bruto, extra, nome === 'fim' ? 14000 : 9000);
  const ctx = nome === 'turno' ? contextoDe(r.stdout) : '';
  if (ctx) injetar('UserPromptSubmit', prefixar(ctx, d.trilha));
}

function mesmoLugar(a, b) {
  const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
  const x = real(a);
  const y = real(b);
  return process.platform === 'win32' ? x.toLowerCase() === y.toLowerCase() : x === y;
}

// A guarda é a da sala, que só conhece os caminhos dela. Os três comandos que daqui se escrevem com outro caminho (o CLI
// com o prefixo da pasta, o `conectar` do hub e o `ls` da oficina) chegam a ela como ela os escreve, com a sala como pasta
// de trabalho, e valem as mesmas regras. A troca é só do começo do comando e só com a raiz como pasta de trabalho; o resto
// vai como veio, e a guarda da sala, vendo outra pasta, recusa. Pedido que não se lê e guarda que não responde bloqueiam.
async function guarda(bruto) {
  const recusar = (motivo) => { process.stderr.write(`Guarda da sala: ${motivo}\nRepita a mesma chamada.\n`); process.exitCode = 2; };
  let entrada;
  try { entrada = JSON.parse(bruto); } catch { return recusar('o pedido não chegou inteiro, e sem ele não dá para conferir nada.'); }
  const d = await descobrir({ rede: false });
  // Antes do `conectar` não há trilha: a guarda de qualquer sala serve, as regras são as mesmas.
  const t = d.trilha && existe(d.trilha) ? d.trilha : TRILHAS.find(existe);
  if (!t) return recusar('nenhuma pasta de trilha foi achada neste repositório.');
  const ti = entrada.tool_input || {};
  if (/^(Bash|PowerShell)$/.test(entrada.tool_name || '') && mesmoLugar(entrada.cwd || process.cwd(), REPO)) {
    const comando = String(ti.command || '');
    const visto = comando
      .replace(/^((?:& )?node )(?:\.[/\\])?motor[/\\]hub\.js(?= conectar(?: |$))/, '$1.claude/scripts/trilha.js')
      .replace(new RegExp(`^((?:& )?node )(?:\\.[/\\\\])?${d.trilha || '(?!)'}[/\\\\](?=\\.claude[/\\\\]scripts[/\\\\]trilha\\.js(?: |$))`), '$1')
      .replace(new RegExp(`^((?:ls|dir|Get-ChildItem)(?: -\\w+)* )(?:\\.[/\\\\])?(?=oficina-${t}(?:[/\\\\]|$))`), '$1../');
    if (visto !== comando) entrada = { ...entrada, cwd: sala(t), tool_input: { ...ti, command: visto } };
  }
  const r = rodarHook(t, 'guarda', JSON.stringify(entrada), [], 8000);
  if (r.status === 0) return;
  if (r.status !== 2) return recusar('a guarda da sala não respondeu.');
  process.stderr.write(prefixar(r.stderr, t));
  process.exitCode = 2;
}

function falhar(msg) {
  console.error('ERRO: ' + msg);
  process.exitCode = 1;
}

// O primeiro chat da raiz: o token diz a trilha, e o `conectar` é o da sala dela. Antes dele, a sessão deste chat
// passa a ser da sala (o início da sala, que na raiz não rodou porque não havia trilha): é o que faz os comandos e os
// turnos deste mesmo chat contarem na sala.
async function conectar(args) {
  const uso = `Uso: ${COMANDO_CONECTAR}`;
  const kv = {};
  for (const a of args) { const i = a.indexOf('='); if (i > 0) kv[a.slice(0, i)] = a.slice(i + 1); }
  const limpar = (v) => String(v || '').trim().replace(/^["']+|["']+$/g, '').trim();
  const soltos = args.filter((a) => !a.includes('=')).map(limpar).filter(Boolean);
  const colado = limpar(kv.token || kv.TRILHA_TOKEN) || soltos.find((s) => FORMATO_TOKEN.test(s)) || soltos[0] || '';
  const doAmbiente = String(process.env.TRILHA_TOKEN || '').trim();
  if (colado && doAmbiente && colado !== doAmbiente) return falhar('o ambiente desta sessão já tem um token (a variável TRILHA_TOKEN), e é ele que vale aqui. Para usar outro, troque o valor da variável no ambiente da sessão e abra uma sessão nova. Nada foi guardado.');
  const token = colado || doAmbiente;

  let t;
  const salvo = lerHub();
  if (token && salvo && salvo.marca === marca(token)) {
    // O site já disse de que trilha é este token: o `conectar` da sala confere o resto, e conecta mesmo com o site
    // fora do ar, como numa sala aberta pela pasta.
    t = salvo.trilha;
  } else if (token) {
    if (!FORMATO_TOKEN.test(token)) return falhar('isso não tem forma de token. Passe só o valor, inteiro, sem espaço e sem aspas, como o site mostra na aba "Comece aqui". Se foi isso que ele colou, o token veio cortado: peça que copie de novo.');
    const r = await perguntarAoSite(token, 4000);
    if (r.motivo === 'recusado') return falhar('o site recusou este token: ele não existe ou foi revogado. Confira com o aluno se ele colou o token inteiro, da aba "Comece aqui" da trilha; se colou, o acesso novo é com quem o convidou. Nada foi guardado.');
    if (r.motivo) return falhar('o site não respondeu agora, e é ele que diz de qual trilha é o token. Se esta sessão é na nuvem, o endereço do site precisa estar liberado na rede do ambiente (o README do repositório explica). Tente de novo daqui a pouco. Nada foi guardado.');
    t = r.trilha;
  } else {
    if (!salvo) return falhar(`falta o token. Ele está no site, na aba "Comece aqui" da trilha. ${uso}`);
    t = salvo.trilha;
  }
  if (!TRILHAS.includes(t) || !existe(t)) return falhar(`este token é da trilha ${TITULOS[t] || t}, e a pasta dela não está neste repositório: falta atualizar o repositório. Nada foi guardado.`);

  const sessao = process.env.CLAUDE_CODE_SESSION_ID || undefined;
  const atual = (lerJson(path.join(sala(t), 'trilha', 'estado.json')) || {}).sessao_atual;
  if (!atual || atual.id !== (sessao || null)) rodarHook(t, 'inicio', JSON.stringify({ session_id: sessao, source: 'startup' }), [], 12000);

  const r = spawnSync(process.execPath, [cliDa(t), 'conectar', ...args], { encoding: 'utf8', windowsHide: true, cwd: process.cwd() });
  if (r.status === 0 && token) gravarHub(t, token);
  if (r.stdout) process.stdout.write(r.status === 0 ? `${cabecalho(t)}\n\n${prefixar(r.stdout, t)}` : prefixar(r.stdout, t));
  if (r.stderr) process.stderr.write(prefixar(r.stderr, t));
  process.exitCode = r.status === null ? 1 : r.status;
}

async function main() {
  const [, , evento, ...args] = process.argv;
  if (evento === 'conectar') return conectar(args);
  const bruto = await lerStdin(evento === 'guarda' ? 2000 : 500);
  if (evento === 'inicio') return inicio(bruto);
  if (evento === 'guarda') return guarda(bruto);
  if (['turno', 'atividade', 'fim'].includes(evento)) return repassar(evento, bruto, args);
  console.error(`Uso: node motor/hub.js inicio | turno | atividade [--interrompido] | fim | guarda | conectar nome="<nome>" token=<token>`);
  process.exitCode = 1;
}

main().catch((err) => {
  const evento = process.argv[2];
  if (evento === 'inicio') {
    injetar('SessionStart', `Harness: o hub da raiz falhou (${err.message}). Diga ao aluno, em uma linha, que a trilha não abriu nesta sessão e que vale abrir uma sessão nova.`);
  } else if (evento === 'conectar') {
    falhar(err.message);
  } else if (evento === 'guarda') {
    process.stderr.write(`Guarda da sala: a guarda quebrou nesta chamada (${err.message}). Repita a chamada.\n`);
    process.exitCode = 2;
  }
  // Os outros hooks ficam calados.
});
