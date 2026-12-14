// Área de trabalho descartável para os testes: um repositório de mentira com uma sala montada do motor (as cópias de
// motor/hooks e motor/scripts, o settings.json que o `sincronizar` gera) e do conteúdo de fixtures/sala, e a oficina
// ao lado dela, como o aluno tem na máquina. Nenhum teste toca o repositório real nem as salas de verdade.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { settingsDaSala } = require('../sincronizar');

const MOTOR = path.resolve(__dirname, '..');
const REPO = path.resolve(MOTOR, '..');
const FIXTURE = path.join(__dirname, 'fixtures', 'sala');
const TRILHA = 'seguranca';
const PREFIXO = 'trilha-teste-';

const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=teste', '-c', 'user.email=teste@teste.local', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function montar() {
  // realpath porque no macOS /var é link para /private/var, e a guarda compara o caminho pedido com a sala resolvida.
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), PREFIXO)));
  // O acesso fica num arquivo dentro da área de trabalho, nunca no ~/.trilha-aprofundamento de quem roda os testes; e
  // o servidor é uma porta fechada da própria máquina, para o `conectar` falhar rápido e abrir a sala mesmo assim, e
  // para nenhum evento de teste chegar ao site de verdade.
  process.env.TRILHA_CREDENCIAIS = path.join(ws, 'credenciais.json');
  process.env.TRILHA_SERVIDOR = 'http://127.0.0.1:1';
  delete process.env.TRILHA_TOKEN;
  delete process.env.TRILHA_REDE;
  // A atualização automática faria fetch a cada hook de início: só o testa-atualizacao.js a liga, contra um remoto local.
  process.env.TRILHA_ATUALIZAR = '0';
  // O comando da sala recusa aula em chat que os hooks não viram, e sabe de que chat veio por esta variável, que o
  // Claude Code de quem roda a suíte deixa no ambiente. Só o testa-fora-da-sala.js a define.
  delete process.env.CLAUDE_CODE_SESSION_ID;
  // O `concluir` de uma aula sem resumo recusa uma vez. Os testes que fecham aula sem escrever resumo medem outra
  // coisa: para eles a cobrança fica desligada. Só o testa-resumo-obrigatorio.js a liga.
  process.env.TRILHA_RESUMO_LIVRE = '1';

  const raiz = path.join(ws, 'repo');
  const repo = path.join(raiz, TRILHA);
  const oficina = path.join(raiz, `oficina-${TRILHA}`);
  fs.cpSync(FIXTURE, repo, { recursive: true });
  for (const pasta of ['hooks', 'scripts']) fs.cpSync(path.join(MOTOR, pasta), path.join(repo, '.claude', pasta), { recursive: true });
  fs.writeFileSync(path.join(repo, '.claude', 'settings.json'), JSON.stringify(settingsDaSala(TRILHA), null, 2) + '\n');
  fs.copyFileSync(path.join(REPO, TRILHA, '.gitignore'), path.join(repo, '.gitignore'));
  fs.copyFileSync(path.join(REPO, '.gitignore'), path.join(raiz, '.gitignore'));
  fs.writeFileSync(path.join(raiz, 'README.md'), '# Repositório de teste\n');
  fs.mkdirSync(oficina);
  fs.writeFileSync(path.join(oficina, 'index.html'), '<h1>oficina de teste</h1>\n');
  // Repositório de verdade, com tudo commitado na `main`: `lib/git.js` calcula `commit` e `sujo` de cada evento.
  git(raiz, 'init', '--quiet', '-b', 'main');
  git(raiz, 'add', '-A');
  git(raiz, 'commit', '--quiet', '-m', 'sala de teste');
  return { ws, raiz, repo, oficina };
}

function desmontar(ws) {
  if (ws && path.basename(ws).startsWith(PREFIXO)) fs.rmSync(ws, { recursive: true, force: true });
}

// Token com forma de token (base64url, 20+ caracteres). A porta fechada aceita qualquer um.
const TOKEN = 'token-de-teste-0123456789';

module.exports = { TOKEN, TRILHA, git, montar, desmontar };
