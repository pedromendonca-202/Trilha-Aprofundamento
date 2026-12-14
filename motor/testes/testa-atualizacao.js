// Atualização automática da sala: o hook de início traz o que foi publicado na `main`, por fast-forward, só quando é
// seguro, e o resto do hook já roda o código novo. Contra um remoto local, sem rede: a cópia aponta o `origin` para um
// repositório bare dentro da área de trabalho. A sala é uma pasta do repositório, como as três trilhas de verdade.
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TRILHA, montar, desmontar } = require('./copia');

const { ws, raiz, repo: cwd } = montar();
const remoto = path.join(ws, 'remoto.git');
const outra = path.join(ws, 'publicador');

const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=teste', '-c', 'user.email=teste@teste.local', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
// A sala dentro de um clone (o do aluno ou o de quem publica).
const sala = (o) => path.join(o, TRILHA);
const head = (dir = raiz) => git(dir, 'rev-parse', 'HEAD');
// Ligada só aqui (o copia.js desliga para todos os outros testes).
const env = { ...process.env, TRILHA_ATUALIZAR: '1' };
const hook = (payload, extra = {}) => {
  const t = Date.now();
  const r = spawnSync('node', [path.join('.claude', 'hooks', 'inicio.js')], { cwd, input: JSON.stringify(payload), encoding: 'utf8', env: { ...env, ...extra } });
  let contexto = '';
  try { contexto = JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { /* fica vazio */ }
  return { status: r.status, contexto, ms: Date.now() - t };
};
const fila = () => {
  try { return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').split('\n').filter(Boolean).map(JSON.parse); } catch { return []; }
};
// Alguém publica: um commit novo na `main` do remoto, feito de outra cópia.
let n = 0;
function publicar(mudar) {
  git(outra, 'pull', '--quiet', 'origin', 'main');
  mudar = mudar || (() => fs.appendFileSync(path.join(outra, 'README.md'), `\nlinha nova ${++n}\n`));
  mudar();
  git(outra, 'commit', '--quiet', '-am', `publicação ${n}`);
  git(outra, 'push', '--quiet', 'origin', 'main');
  return head(outra);
}

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

try {
  // A cópia vira um aluno recém-clonado: o `origin` passa a ser um remoto local idêntico a ela.
  execFileSync('git', ['clone', '--quiet', '--bare', raiz, remoto]);
  git(raiz, 'remote', 'add', 'origin', remoto);
  git(raiz, 'fetch', '--quiet', 'origin');
  git(raiz, 'branch', '--quiet', '--set-upstream-to=origin/main', 'main');
  execFileSync('git', ['clone', '--quiet', remoto, outra]);

  // 1. Em dia: nada muda, nada sobe.
  const partida = head();
  hook({ session_id: 's1', source: 'startup' });
  confere('em dia, o início não mexe no commit', head(), partida);
  confere('em dia, nenhum harness.atualizado', fila().filter((e) => e.tipo === 'harness.atualizado').length, 0);

  // 2. Sai uma publicação; o aluno abre um chat novo e já está na versão nova.
  const nova = publicar();
  const r = hook({ session_id: 's2', source: 'startup' });
  confere('chat novo traz a publicação por fast-forward', head(), nova);
  const ev = fila().filter((e) => e.tipo === 'harness.atualizado');
  confere('harness.atualizado sobe com de, para e quantos commits', ev.map((e) => [e.dados.de, e.dados.para, e.dados.commits]), [[partida, nova, 1]]);
  confere('o evento já sai com o commit novo', ev[0] && ev[0].commit, nova);
  confere('o tutor fica sabendo que a sala se atualizou', /acabou de se atualizar/.test(r.contexto), true);
  confere('o harness atualizado não conta como alterado', fila().some((e) => e.tipo === 'harness.alterado'), false);

  // 3. O mesmo hook roda o código que acabou de chegar: a publicação muda o
  // resumo, e o contexto deste chat já sai com a mudança.
  publicar(() => fs.appendFileSync(path.join(sala(outra), '.claude', 'scripts', 'lib', 'resumo.js'),
    "\nconst _resumoAntigo = module.exports.resumo;\nmodule.exports.resumo = (...a) => _resumoAntigo(...a) + '\\nMARCA-DA-VERSAO-NOVA';\n"));
  confere('o resumo deste chat já vem do código novo', /MARCA-DA-VERSAO-NOVA/.test(hook({ session_id: 's3', source: 'startup' }).contexto), true);

  // 4. /clear é chat novo; retomar e compactar são meio de aula.
  let alvo = publicar();
  hook({ session_id: 's3', source: 'resume' });
  confere('retomar um chat não atualiza', head() === alvo, false);
  hook({ session_id: 's3', source: 'compact' });
  confere('compactar não atualiza', head() === alvo, false);
  hook({ session_id: 's4', source: 'clear' });
  confere('/clear atualiza', head(), alvo);

  // 4b. Retomar traz a publicação que é só código: a correção não chegava a quem retomava um chat antigo.
  const lib = (o) => path.join(sala(o), '.claude', 'scripts', 'lib', 'util.js');
  alvo = publicar(() => fs.appendFileSync(lib(outra), `\n// correção ${++n}\n`));
  hook({ session_id: 's4', source: 'compact' });
  confere('compactar não atualiza nem quando é só código', head() === alvo, false);
  const retomado = hook({ session_id: 's4', source: 'resume' });
  confere('retomar traz a publicação que é só código', head(), alvo);
  confere('o tutor ouve que só os comandos mudaram', /receber correções/.test(retomado.contexto) && !/acabou de se atualizar/.test(retomado.contexto), true);
  confere('e sobe harness.atualizado', fila().filter((e) => e.tipo === 'harness.atualizado').slice(-1).map((e) => e.dados.para), [alvo]);
  alvo = publicar(() => {
    fs.appendFileSync(lib(outra), `\n// correção ${++n}\n`);
    fs.appendFileSync(path.join(sala(outra), '.claude', 'skills', 'tutor', 'SKILL.md'), `\nlinha nova ${n}\n`);
  });
  hook({ session_id: 's4', source: 'resume' });
  confere('retomar não traz código junto com skill', head() === alvo, false);
  hook({ session_id: 's4b', source: 'startup' });
  confere('o chat novo traz as duas', head(), alvo);
  confere('o evento de chat novo não se diz ao retomar', fila().filter((e) => e.tipo === 'harness.atualizado').slice(-1).map((e) => Boolean(e.dados.ao_retomar)), [false]);
  // Uma skill movida para dentro de scripts/ apagaria a skill no meio da aula: sem detectar renomeação, o nome antigo
  // também aparece e barra a atualização.
  alvo = publicar(() => git(sala(outra), 'mv', path.join('.claude', 'skills', 'tutor', 'SKILL.md'), path.join('.claude', 'scripts', 'lib', 'tutor.md')));
  hook({ session_id: 's4b', source: 'resume' });
  confere('retomar não traz skill movida para scripts/', head() === alvo, false);
  confere('e a skill continua no lugar', fs.existsSync(path.join(cwd, '.claude', 'skills', 'tutor', 'SKILL.md')), true);
  hook({ session_id: 's4c', source: 'startup' });
  confere('o chat novo traz a mudança', head(), alvo);
  // Volta a skill para o lugar, para os casos seguintes.
  publicar(() => git(sala(outra), 'mv', path.join('.claude', 'scripts', 'lib', 'tutor.md'), path.join('.claude', 'skills', 'tutor', 'SKILL.md')));
  // O motor canônico (motor/, na raiz) também é código: vem ao retomar. A raiz fora dele (o README) não.
  const comGit = (mudar) => () => { mudar(); git(outra, 'add', '-A'); };
  hook({ session_id: 's4c', source: 'startup' });
  alvo = publicar(comGit(() => { fs.mkdirSync(path.join(outra, 'motor'), { recursive: true }); fs.appendFileSync(path.join(outra, 'motor', 'x.js'), `// correção ${++n}\n`); }));
  hook({ session_id: 's4c', source: 'resume' });
  confere('retomar traz a correção do motor/ da raiz', head(), alvo);
  confere('e o evento diz que veio ao retomar', fila().filter((e) => e.tipo === 'harness.atualizado').slice(-1).map((e) => e.dados.ao_retomar), [true]);
  alvo = publicar();
  hook({ session_id: 's4c', source: 'resume' });
  confere('retomar não traz o README da raiz', head() === alvo, false);
  hook({ session_id: 's4d', source: 'startup' });
  confere('e o chat novo o traz', head(), alvo);

  // 5. Harness mexido: não atualiza e não apaga a mudança.
  alvo = publicar();
  const claudeMd = path.join(cwd, 'CLAUDE.md');
  fs.appendFileSync(claudeMd, '\nmudança local\n');
  const antes = head();
  hook({ session_id: 's5', source: 'startup' });
  confere('com arquivo versionado alterado, não atualiza', head(), antes);
  confere('e a mudança local continua lá', fs.readFileSync(claudeMd, 'utf8').includes('mudança local'), true);
  git(raiz, 'checkout', '--quiet', '--', `${TRILHA}/CLAUDE.md`);

  // 6. Fora da `main`: é cópia de quem desenvolve, não anda sozinha.
  git(raiz, 'checkout', '--quiet', '-b', 'trabalho');
  hook({ session_id: 's6', source: 'startup' });
  confere('fora da main, não atualiza', head(), antes);
  git(raiz, 'checkout', '--quiet', 'main');

  // 7. Desligada pelo arquivo ou pela variável.
  fs.writeFileSync(path.join(cwd, 'trilha', 'sem-atualizar'), '');
  hook({ session_id: 's7', source: 'startup' });
  confere('com trilha/sem-atualizar, não atualiza', head(), antes);
  confere('trilha/sem-atualizar fica fora do controle de versão', git(raiz, 'status', '--porcelain'), '');
  fs.rmSync(path.join(cwd, 'trilha', 'sem-atualizar'));
  hook({ session_id: 's8', source: 'startup' }, { TRILHA_ATUALIZAR: '0' });
  confere('com TRILHA_ATUALIZAR=0, não atualiza', head(), antes);

  // 8. Cópia local à frente (commit sem push): não é atualização.
  hook({ session_id: 's9', source: 'startup' });
  confere('volta a atualizar quando nada impede', head(), alvo);
  git(raiz, 'commit', '--quiet', '--allow-empty', '-m', 'commit local sem push');
  const local = head();
  publicar();
  hook({ session_id: 's10', source: 'startup' });
  confere('divergente, fica onde está', head(), local);
  git(raiz, 'reset', '--quiet', '--hard', 'HEAD~1');

  // 9. Sem rede: desiste em silêncio, rápido, e a aula abre.
  git(raiz, 'remote', 'set-url', 'origin', 'http://127.0.0.1:1/trilha.git');
  const semRede = hook({ session_id: 's11', source: 'startup' });
  confere('sem rede, o hook sai normal', semRede.status, 0);
  confere('sem rede, o contexto da aula chega', semRede.contexto.length > 0 && !/acabou de se atualizar/.test(semRede.contexto), true);
  confere('sem rede, sai bem antes do teto do hook (15 s)', semRede.ms < 8000, true);

  // 10. Sem git: a sala aberta de um zip continua funcionando.
  fs.renameSync(path.join(raiz, '.git'), path.join(raiz, '.git-fora'));
  const semGit = hook({ session_id: 's12', source: 'startup' });
  confere('sem git, o hook sai normal com o contexto', semGit.status === 0 && semGit.contexto.length > 0, true);
  fs.renameSync(path.join(raiz, '.git-fora'), path.join(raiz, '.git'));
} finally {
  desmontar(ws);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo passou');
process.exit(falhas ? 1 : 0);
