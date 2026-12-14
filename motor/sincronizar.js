#!/usr/bin/env node
'use strict';
// O motor tem uma fonte só, esta pasta, e três cópias: uma em cada sala
// (<trilha>/.claude/hooks e <trilha>/.claude/scripts). A sala precisa da cópia
// porque o Claude Code só lê .claude/ da pasta onde a sessão começa, e o motor
// resolve tudo a partir do próprio arquivo. Este script refaz as cópias, gera o
// .claude/settings.json de cada sala e o da raiz (o hub da sessão na nuvem).
//
//   node motor/sincronizar.js             copia e gera
//   node motor/sincronizar.js --conferir  só confere: sai com 1 se alguma cópia está diferente do motor
//
// A cópia é espelho: arquivo que saiu do motor sai da sala também. Nada fora de
// .claude/hooks, .claude/scripts e dos dois settings.json é tocado.
const fs = require('fs');
const path = require('path');
const DESCOBERTA = require('./scripts/lib/descoberta');

const MOTOR = __dirname;
const REPO = path.resolve(MOTOR, '..');
const TRILHAS = ['seguranca', 'infraestrutura', 'arquitetura'];
const PASTAS = ['hooks', 'scripts'];

// Os arquivos de uma pasta, relativos a ela, em ordem.
function listar(dir, base = dir) {
  let itens;
  try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
  const out = [];
  for (const it of itens) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...listar(p, base));
    else out.push(path.relative(base, p));
  }
  return out.sort();
}

const ler = (p) => { try { return fs.readFileSync(p); } catch { return null; } };

// O que precisa mudar para `destino` ficar igual a `origem`: arquivos a copiar e a apagar.
function diferencas(origem, destino) {
  const daOrigem = listar(origem);
  const doDestino = listar(destino);
  const copiar = daOrigem.filter((r) => {
    const d = ler(path.join(destino, r));
    return !d || !d.equals(fs.readFileSync(path.join(origem, r)));
  });
  const apagar = doDestino.filter((r) => !daOrigem.includes(r));
  return { copiar, apagar };
}

function espelhar(origem, destino) {
  const { copiar, apagar } = diferencas(origem, destino);
  for (const r of copiar) {
    fs.mkdirSync(path.dirname(path.join(destino, r)), { recursive: true });
    fs.copyFileSync(path.join(origem, r), path.join(destino, r));
  }
  for (const r of apagar) fs.rmSync(path.join(destino, r), { force: true });
  // Pastas que ficaram vazias depois de apagar.
  const vazias = (dir) => {
    let itens;
    try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const it of itens) if (it.isDirectory()) vazias(path.join(dir, it.name));
    if (dir !== destino && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
  };
  vazias(destino);
  return copiar.length + apagar.length;
}

// Os hooks e as permissões de uma sala. Os comandos rodam com a pasta da trilha
// como pasta de trabalho, que é onde o aluno abriu a sessão.
const COMENTARIO_SALA = 'Gerado por `node motor/sincronizar.js`: não edite aqui, edite o gerador. Hooks da sala em Node, para rodar em Windows, Mac e Linux. Início, turno, atividade e fim nunca bloqueiam nada: se falharem, a aula segue. A guarda (PreToolUse) é a exceção: bloqueia escrita no harness a partir do chat; no terminal ela só deixa rodar o comando da trilha e uns poucos de descoberta, e o que não consegue conferir não roda. As permissões liberam o mínimo: os comandos do harness, a leitura do estado, o rascunho em trilha/tmp e as duas ferramentas que abrem uma referência no painel ao lado. Regra de caminho só é consultada para Edit e Read, por isso a lista de deny é toda em Edit; ela cobre Write, MultiEdit, NotebookEdit e redirecionamento de shell, vale em todo modo, e o bypass está desligado (`disableBypassPermissionsMode` só aceita a string "disable"). A fila não se lê do chat, o código do harness também não (o tutor não é engenheiro dele), e o banco de um quiz guarda o gabarito: só o comando `quiz` o abre, depois da resposta gravada. A memória automática do Claude Code está desligada: a única memória do tutor é trilha/aluno.md. Web aberta e o Chrome do aluno estão negados; do painel ficam só preview_start e navigate, e a guarda confere a URL. Do aplicativo, a única coisa liberada é renomear a própria sessão; ler outra sessão, trocar a pasta de trabalho e ler o terminal do aluno estão negados. O acesso do aluno mora em ~/.trilha-aprofundamento/, fora do repositório: quem escreve lá é o comando `conectar`, e do chat ele não se lê nem se edita. No Windows o tutor tem a ferramenta PowerShell além do Bash, e por isso ela está no matcher da guarda e no allow do CLI. As regras do CLI têm espaço antes do `*`: liberam o comando com os argumentos dele, e não outro arquivo cujo nome comece igual (`trilha.js.bak`).';

const NEGADOS_DO_APP = [
  'WebFetch',
  'WebSearch',
  'mcp__claude-in-chrome',
  'mcp__ccd_session_mgmt__list_sessions',
  'mcp__ccd_session_mgmt__get_session',
  'mcp__ccd_session_mgmt__list_events',
  'mcp__ccd_session_mgmt__search_session_transcripts',
  'mcp__ccd_session_mgmt__send_message',
  'mcp__ccd_session_mgmt__archive_session',
  'mcp__ccd_directory__change_directory',
  'mcp__ccd_directory__request_directory',
  'mcp__terminal__read_terminal',
  // Roda comando de shell por fora do Bash e do PowerShell, que são o que a guarda confere.
  'Monitor',
  'mcp__Claude_Browser__browser_batch',
  'mcp__Claude_Browser__computer',
  'mcp__Claude_Browser__find',
  'mcp__Claude_Browser__form_input',
  'mcp__Claude_Browser__get_page_text',
  'mcp__Claude_Browser__read_page',
  'mcp__Claude_Browser__javascript_tool',
  'mcp__Claude_Browser__read_console_messages',
  'mcp__Claude_Browser__read_network_requests',
  'mcp__Claude_Browser__resize_window',
  'mcp__Claude_Browser__tabs_create',
  'mcp__Claude_Browser__preview_logs',
  'mcp__Claude_Browser__preview_stop',
];

// O que não se lê nem se edita numa sala, vista de `base` (`.` na sala, `./<trilha>` no hub): a mesma lista nos dois.
const NEGADOS_NA_SALA = (base) => [
  `Read(${base}/trilha/fila.jsonl)`,
  `Read(${base}/quiz/**/banco)`,
  `Read(${base}/.claude/scripts/**)`,
  `Read(${base}/.claude/hooks/**)`,
  `Edit(${base}/.claude/**)`,
  `Edit(${base}/CLAUDE.md)`,
  `Edit(${base}/REFERENCIAS.md)`,
  `Edit(${base}/.gitignore)`,
  `Edit(${base}/trilha/mapa.json)`,
  `Edit(${base}/trilha/config.json)`,
  `Edit(${base}/trilha/estado.json)`,
  `Edit(${base}/trilha/fila.jsonl)`,
  `Edit(${base}/trilha/aluno.md)`,
  `Edit(${base}/quiz/**)`,
];

// O que não se lê de pasta nenhuma: o gabarito, a fila, o acesso do aluno e o ambiente dos processos, por onde o token
// chega na sessão na nuvem. As regras de caminho (`//` é a raiz do disco) valem também na sala irmã e com outra pasta
// de trabalho; as de shell ficam para o caso de a guarda não rodar.
const SEGREDOS = [
  'Read(//**/quiz/**/banco)',
  'Read(//**/trilha/fila.jsonl)',
  'Read(//**/.trilha-aprofundamento/**)',
  'Read(//proc/**/environ)',
  'Read(~/.trilha-aprofundamento/**)',
  'Edit(~/.trilha-aprofundamento/**)',
  ...['Bash', 'PowerShell'].flatMap((f) => [`${f}(*.trilha-aprofundamento*)`, `${f}(*quiz/*/banco*)`]),
  'PowerShell(*env:TRILHA*)',
  'Bash(env)',
  'Bash(printenv)',
  'Bash(printenv *)',
  'Bash(*/environ*)',
];

// O que a guarda deixa rodar além do CLI (lib/descoberta.js e o `ls` da oficina, `oficina` vista da pasta da sessão), sem
// pedido de aprovação: sem isto, o primeiro comando da aula 0.1 parava num.
const semAprovacao = (oficinas) => ['Bash', 'PowerShell'].flatMap((f) => [
  ...DESCOBERTA,
  ...oficinas.flatMap((o) => [`ls ${o}`, `ls -la ${o}`, ...(f === 'PowerShell' ? [`dir ${o}`, `Get-ChildItem ${o}`] : [])]),
].map((c) => `${f}(${c})`));

const MATCHER_GUARDA = 'Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell|mcp__Claude_Browser__navigate|mcp__Claude_Browser__preview_start';

function hooks(comando) {
  const h = (cmd, timeout, matcher) => [{ ...(matcher ? { matcher } : {}), hooks: [{ type: 'command', command: cmd, timeout }] }];
  return {
    SessionStart: h(comando('inicio'), 15),
    PreToolUse: h(comando('guarda'), 10, MATCHER_GUARDA),
    UserPromptSubmit: h(comando('turno'), 10),
    Stop: h(comando('atividade'), 10),
    StopFailure: h(comando('atividade', '--interrompido'), 10),
    SessionEnd: h(comando('fim'), 15),
  };
}

function settingsDaSala(trilha) {
  return {
    $comment: COMENTARIO_SALA,
    hooks: hooks((nome, extra) => `node .claude/hooks/${nome}.js${extra ? ' ' + extra : ''}`),
    autoMemoryEnabled: false,
    permissions: {
      disableBypassPermissionsMode: 'disable',
      allow: [
        'Bash(node .claude/scripts/trilha.js *)',
        'PowerShell(node .claude/scripts/trilha.js *)',
        'PowerShell(node .\\.claude\\scripts\\trilha.js *)',
        ...semAprovacao([`../oficina-${trilha}`]),
        'Read(./trilha/**)',
        'Edit(./trilha/tmp/**)',
        'mcp__Claude_Browser__preview_start',
        'mcp__Claude_Browser__navigate',
        'mcp__ccd_session_mgmt__set_session_title',
      ],
      deny: [
        ...NEGADOS_DO_APP,
        ...NEGADOS_NA_SALA('.'),
        ...SEGREDOS,
      ],
    },
  };
}

// A raiz é o hub da sessão na nuvem, que sempre começa ali: cada hook chama
// `node motor/hub.js <evento>`, que descobre a trilha pelo token e chama o hook
// dela. O que vale numa sala vale aqui para as três, pelos caminhos com prefixo.
function settingsDoHub() {
  const porTrilha = (f) => TRILHAS.map(f);
  return {
    $comment: 'Gerado por `node motor/sincronizar.js`: não edite aqui, edite o gerador. Hub da raiz, para a sessão na nuvem, que sempre começa na raiz do repositório: cada hook chama `node motor/hub.js <evento>`, que descobre a trilha pelo token e chama o hook da sala certa. As regras são as das salas, com o caminho de cada trilha na frente.',
    hooks: hooks((nome, extra) => `node motor/hub.js ${nome}${extra ? ' ' + extra : ''}`),
    autoMemoryEnabled: false,
    permissions: {
      disableBypassPermissionsMode: 'disable',
      allow: [
        'Bash(node motor/hub.js conectar *)',
        'PowerShell(node motor/hub.js conectar *)',
        ...porTrilha((t) => `Bash(node ${t}/.claude/scripts/trilha.js *)`),
        ...porTrilha((t) => `PowerShell(node ${t}/.claude/scripts/trilha.js *)`),
        ...semAprovacao(TRILHAS.map((t) => `oficina-${t}`)),
        ...porTrilha((t) => `Read(./${t}/trilha/**)`),
        ...porTrilha((t) => `Read(./${t}/.claude/skills/**)`),
        ...porTrilha((t) => `Edit(./${t}/trilha/tmp/**)`),
        'mcp__Claude_Browser__preview_start',
        'mcp__Claude_Browser__navigate',
        'mcp__ccd_session_mgmt__set_session_title',
      ],
      deny: [
        ...NEGADOS_DO_APP,
        ...TRILHAS.flatMap((t) => NEGADOS_NA_SALA(`./${t}`)),
        'Read(./motor/**)',
        'Edit(./motor/**)',
        'Edit(./.claude/**)',
        'Edit(./CLAUDE.md)',
        'Edit(./README.md)',
        'Edit(./.gitignore)',
        ...SEGREDOS,
      ],
    },
  };
}

const json = (obj) => JSON.stringify(obj, null, 2) + '\n';

// O que o repositório precisa ter, arquivo por arquivo gerado: [caminho, conteúdo].
function gerados() {
  return [
    ...TRILHAS.map((t) => [path.join(REPO, t, '.claude', 'settings.json'), json(settingsDaSala(t))]),
    [path.join(REPO, '.claude', 'settings.json'), json(settingsDoHub())],
  ];
}

function main() {
  const conferir = process.argv.includes('--conferir');
  const problemas = [];
  let mudou = 0;
  for (const t of TRILHAS) {
    for (const pasta of PASTAS) {
      const origem = path.join(MOTOR, pasta);
      const destino = path.join(REPO, t, '.claude', pasta);
      if (conferir) {
        const { copiar, apagar } = diferencas(origem, destino);
        for (const r of copiar) problemas.push(`${t}/.claude/${pasta}/${r.split(path.sep).join('/')} diferente do motor`);
        for (const r of apagar) problemas.push(`${t}/.claude/${pasta}/${r.split(path.sep).join('/')} não existe no motor`);
      } else {
        mudou += espelhar(origem, destino);
      }
    }
  }
  for (const [arquivo, conteudo] of gerados()) {
    const atual = ler(arquivo);
    if (atual && atual.toString('utf8') === conteudo) continue;
    if (conferir) { problemas.push(`${path.relative(REPO, arquivo).split(path.sep).join('/')} diferente do que o gerador escreve`); continue; }
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    fs.writeFileSync(arquivo, conteudo);
    mudou += 1;
  }
  if (conferir) {
    for (const p of problemas) console.log(`FAIL ${p}`);
    console.log(problemas.length ? `\n${problemas.length} diferença(s): rode node motor/sincronizar.js` : 'ok  as três salas estão iguais ao motor');
    process.exit(problemas.length ? 1 : 0);
  }
  console.log(`Salas sincronizadas com o motor (${TRILHAS.join(', ')}): ${mudou} arquivo(s) alterado(s).`);
}

if (require.main === module) main();

module.exports = { TRILHAS, settingsDaSala, settingsDoHub, diferencas };
