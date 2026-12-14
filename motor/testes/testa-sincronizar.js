// O motor tem uma fonte só (motor/) e três cópias, uma por sala. O `sincronizar` refaz as cópias como espelho
// (arquivo que saiu do motor sai da sala), gera o settings.json de cada sala e o do hub da raiz, e o `--conferir` diz
// se alguma cópia ficou para trás. Roda numa cópia descartável do repositório: o de verdade não é tocado.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..');
const TRILHAS = ['seguranca', 'infraestrutura', 'arquitetura'];
const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'trilha-teste-')));
const copia = path.join(ws, 'repo');
fs.mkdirSync(copia);
fs.cpSync(path.join(REPO, 'motor'), path.join(copia, 'motor'), { recursive: true });

const rodar = (...args) => spawnSync('node', [path.join(copia, 'motor', 'sincronizar.js'), ...args], { encoding: 'utf8' });
const lerJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${titulo}${ok ? '' : `\n     esperado: ${JSON.stringify(esperado)}\n     obtido:   ${JSON.stringify(obtido)}`}`);
}

try {
  confere('antes de sincronizar, o --conferir acusa as salas vazias', rodar('--conferir').status, 1);

  const r = rodar();
  confere('o sincronizar roda sem erro', r.status, 0);
  confere('depois dele, o --conferir passa', rodar('--conferir').status, 0);

  for (const t of TRILHAS) {
    for (const rel of ['hooks/inicio.js', 'hooks/guarda.js', 'scripts/trilha.js', 'scripts/lib/estado.js', 'scripts/dev/servidor-mock.js']) {
      const igual = fs.readFileSync(path.join(copia, t, '.claude', ...rel.split('/')), 'utf8') === fs.readFileSync(path.join(copia, 'motor', ...rel.split('/')), 'utf8');
      confere(`${t}/.claude/${rel} é cópia do motor`, igual, true);
    }
    const s = lerJson(path.join(copia, t, '.claude', 'settings.json'));
    confere(`${t}: o SessionStart chama o hook da sala`, s.hooks.SessionStart[0].hooks[0].command, 'node .claude/hooks/inicio.js');
    confere(`${t}: a guarda vê PowerShell e o painel`, /PowerShell/.test(s.hooks.PreToolUse[0].matcher) && /preview_start/.test(s.hooks.PreToolUse[0].matcher), true);
    confere(`${t}: o bypass está desligado com a string que o Claude Code aceita`, s.permissions.disableBypassPermissionsMode, 'disable');
    confere(`${t}: o CLI está liberado`, s.permissions.allow.includes('Bash(node .claude/scripts/trilha.js *)'), true);
    // Com espaço antes do `*`: sem ele, a regra liberava também `node .claude/scripts/trilha.js.bak` e afins.
    confere(`${t}: toda regra que libera um script termina com espaço antes do *`, s.permissions.allow.filter((x) => /\.js/.test(x) && !/\.js \*\)$/.test(x)), []);
    confere(`${t}: o banco do quiz e o código do harness não se leem`, ['Read(./quiz/**/banco)', 'Read(./.claude/scripts/**)', 'Read(./.claude/hooks/**)'].every((x) => s.permissions.deny.includes(x)), true);
    confere(`${t}: o acesso guardado não se lê`, s.permissions.deny.includes('Read(~/.trilha-aprofundamento/**)'), true);
  }

  const hub = lerJson(path.join(copia, '.claude', 'settings.json'));
  confere('hub: o SessionStart da raiz chama o hub', hub.hooks.SessionStart[0].hooks[0].command, 'node motor/hub.js inicio');
  confere('hub: o StopFailure passa o --interrompido', hub.hooks.StopFailure[0].hooks[0].command, 'node motor/hub.js atividade --interrompido');
  confere('hub: o CLI de cada trilha, pelo caminho com prefixo, está liberado', TRILHAS.every((t) => hub.permissions.allow.includes(`Bash(node ${t}/.claude/scripts/trilha.js *)`)), true);
  confere('hub: toda regra que libera um script termina com espaço antes do *', hub.permissions.allow.filter((x) => /\.js/.test(x) && !/\.js( conectar)? \*\)$/.test(x)), []);
  confere('hub: o harness das salas não se edita da raiz', TRILHAS.every((t) => hub.permissions.deny.includes(`Edit(./${t}/.claude/**)`)), true);

  // O que vale nas salas e no hub: o que não se lê é negado por caminho em qualquer pasta (a sala irmã, outro `cwd`), e
  // pelo nome no shell, que é o que sobra se a guarda quebrar. E os comandos de descoberta da aula 0.1 não pedem aprovação.
  const SEGREDOS = ['Read(//**/quiz/**/banco)', 'Read(//**/trilha/fila.jsonl)', 'Read(//**/.trilha-aprofundamento/**)', 'Read(//proc/**/environ)', 'Read(~/.trilha-aprofundamento/**)',
    ...['Bash', 'PowerShell'].flatMap((f) => [`${f}(*.trilha-aprofundamento*)`, `${f}(*quiz/*/banco*)`]), 'PowerShell(*env:TRILHA*)', 'Bash(env)', 'Bash(printenv)', 'Bash(printenv *)', 'Bash(*/environ*)'];
  for (const [nome, s] of [...TRILHAS.map((t) => [t, lerJson(path.join(copia, t, '.claude', 'settings.json'))]), ['hub', hub]]) {
    confere(`${nome}: banco, fila, acesso e ambiente negados também fora da pasta e pelo shell`, SEGREDOS.filter((x) => !s.permissions.deny.includes(x)), []);
    const DESCOBERTA = ['claude --version', 'node --version', 'git --version', 'docker --version', 'docker info', 'docker ps', 'docker compose version'];
    const oficinas = nome === 'hub' ? TRILHAS.map((t) => `oficina-${t}`) : [`../oficina-${nome}`];
    confere(`${nome}: a descoberta da máquina e o ls da oficina não pedem aprovação`, ['Bash', 'PowerShell'].flatMap((f) => [...DESCOBERTA, ...oficinas.map((o) => `ls ${o}`)].map((c) => `${f}(${c})`)).filter((x) => !s.permissions.allow.includes(x)), []);
    confere(`${nome}: no terminal, só o CLI tem argumento livre`, s.permissions.allow.filter((x) => /^(Bash|PowerShell)\(.*\*/.test(x) && !/trilha\.js \*\)$|motor\/hub\.js conectar \*\)$/.test(x)), []);
    confere(`${nome}: nenhuma outra ferramenta roda comando`, s.permissions.deny.includes('Monitor'), true);
  }
  // Toda regra de caminho negada numa sala é negada no hub, com a pasta da trilha na frente.
  const daSala = lerJson(path.join(copia, 'seguranca', '.claude', 'settings.json')).permissions.deny.filter((x) => x.includes('(./'));
  confere('hub: nega tudo o que a sala nega, nas três', TRILHAS.flatMap((t) => daSala.map((x) => x.replace('(./', `(./${t}/`))).filter((x) => !hub.permissions.deny.includes(x)), []);

  // Espelho: o que sobra na sala e não existe no motor sai; o que mudou na sala volta a ser o do motor.
  const sobra = path.join(copia, 'seguranca', '.claude', 'scripts', 'lib', 'velho.js');
  fs.writeFileSync(sobra, '// saiu do motor\n');
  const mexido = path.join(copia, 'infraestrutura', '.claude', 'hooks', 'fim.js');
  fs.appendFileSync(mexido, '// mexido na sala\n');
  const conferido = rodar('--conferir');
  confere('o --conferir acusa o arquivo que não existe no motor', /seguranca\/\.claude\/scripts\/lib\/velho\.js não existe no motor/.test(conferido.stdout), true);
  confere('o --conferir acusa a cópia mexida', /infraestrutura\/\.claude\/hooks\/fim\.js diferente do motor/.test(conferido.stdout), true);
  confere('o --conferir não mexe em nada', fs.existsSync(sobra), true);
  rodar();
  confere('o sincronizar apaga o que saiu do motor', fs.existsSync(sobra), false);
  confere('o sincronizar desfaz a mudança feita na sala', fs.readFileSync(mexido, 'utf8') === fs.readFileSync(path.join(copia, 'motor', 'hooks', 'fim.js'), 'utf8'), true);

  // Um settings.json editado à mão volta ao do gerador.
  const arqSettings = path.join(copia, 'arquitetura', '.claude', 'settings.json');
  fs.writeFileSync(arqSettings, '{}\n');
  confere('o --conferir acusa o settings.json editado à mão', /arquitetura\/\.claude\/settings\.json diferente/.test(rodar('--conferir').stdout), true);
  rodar();
  confere('o sincronizar regera o settings.json', lerJson(arqSettings).hooks.SessionStart[0].hooks[0].command, 'node .claude/hooks/inicio.js');

  const segunda = rodar();
  confere('rodar de novo não muda nada', /: 0 arquivo\(s\) alterado\(s\)/.test(segunda.stdout), true);
} finally {
  fs.rmSync(ws, { recursive: true, force: true });
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exit(falhas ? 1 : 0);
