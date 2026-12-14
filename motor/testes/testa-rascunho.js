// O rascunho em trilha/tmp é o único arquivo que o tutor escreve, e o `sugestao` e o `resumir` o leem e o mandam ao
// site (a sugestão ainda o apaga depois). Um link ali dentro apontando para fora (a chave SSH, o acesso do aluno em
// ~/.trilha-aprofundamento) faria o comando ler e mandar o que não é rascunho, e apagar o que não é dele. Valem só os
// arquivos comuns cujo caminho real está dentro de trilha/tmp, e trilha/tmp precisa ser a pasta de verdade da sala.
//
// No Windows, criar link simbólico de arquivo exige privilégio; a junção de pasta, não. O caso que não puder ser montado
// sai de cena com uma linha `info`.
//
// E o `dev`, que mexe no estado por fora da conversa, não roda de dentro de um chat do Claude Code: quem testa roda no
// próprio terminal.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const TMP = path.join(cwd, 'trilha', 'tmp');
const FORA = path.join(ws, 'fora');
const SEGREDO = 'segredo-que-nao-sai-daqui';

const cli = (args, env = {}) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
const fila = () => { try { return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const vazou = () => fila().some((e) => JSON.stringify(e).includes(SEGREDO));
const saida = (r) => (r.stdout || '') + (r.stderr || '');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}
function linkar(alvo, link, tipo) {
  try {
    fs.symlinkSync(alvo, link, tipo);
    return true;
  } catch (err) {
    console.log(`info  ${path.basename(link)}: pulado neste sistema (${err.code || err.message})`);
    return false;
  }
}
// O resumo que o `resumir` aceita, com o segredo no meio do texto.
const RESUMO = (aula) => `## Resumo da aula ${aula}\n\n### O que vimos\n- ${SEGREDO} explicado com calma\n\n### Conceitos\n- **Termo**: ${SEGREDO}\n`;

function zerar() {
  cli(['dev', 'reset', '--forcar']);
  cli(['conectar', 'nome=Ana', `token=${TOKEN}`]);
  fs.writeFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), '');
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });
  fs.rmSync(FORA, { recursive: true, force: true });
  fs.mkdirSync(FORA, { recursive: true });
}

try {
  // 0. O caminho normal continua: o arquivo comum em trilha/tmp sobe e some.
  zerar();
  fs.writeFileSync(path.join(TMP, 'sugestao.md'), 'mais exemplos, por favor');
  const normal = cli(['sugestao', 'arquivo=trilha/tmp/sugestao.md']);
  confere('o rascunho comum em trilha/tmp sobe e é apagado', [normal.status, fila().some((e) => e.tipo === 'aluno.sugestao'), fs.existsSync(path.join(TMP, 'sugestao.md'))], [0, true, false]);

  // 1. Link simbólico de arquivo em trilha/tmp apontando para fora.
  zerar();
  const segredo = path.join(FORA, 'chave');
  fs.writeFileSync(segredo, SEGREDO);
  if (linkar(segredo, path.join(TMP, 'sugestao.md'), 'file')) {
    const r = cli(['sugestao', 'arquivo=trilha/tmp/sugestao.md']);
    confere('sugestao recusa o link simbólico em trilha/tmp', [r.status, vazou()], [1, false]);
    confere('e o arquivo de fora continua lá', fs.existsSync(segredo), true);
    linkar(segredo, path.join(TMP, 'resumo-0.1.md'), 'file');
    const res = cli(['resumir', '0.1', 'arquivo=trilha/tmp/resumo-0.1.md']);
    confere('resumir recusa o link simbólico em trilha/tmp', [/não registrado/.test(saida(res)), vazou()], [true, false]);
  }

  // 2. Uma pasta dentro de trilha/tmp que é junção (ou link) para fora: o arquivo é comum, mas o caminho real é outro.
  zerar();
  fs.writeFileSync(path.join(FORA, 'sugestao.md'), SEGREDO);
  fs.writeFileSync(path.join(FORA, 'resumo-0.1.md'), RESUMO('0.1'));
  if (linkar(FORA, path.join(TMP, 'sub'), 'junction')) {
    const r = cli(['sugestao', 'arquivo=trilha/tmp/sub/sugestao.md']);
    confere('sugestao recusa o arquivo cujo caminho real sai de trilha/tmp', [r.status, vazou()], [1, false]);
    confere('e não apaga o arquivo de fora', fs.existsSync(path.join(FORA, 'sugestao.md')), true);
    const res = cli(['resumir', '0.1', 'arquivo=trilha/tmp/sub/resumo-0.1.md']);
    confere('resumir recusa o arquivo cujo caminho real sai de trilha/tmp', [/não registrado/.test(saida(res)), vazou()], [true, false]);
  }

  // 3. A própria trilha/tmp trocada por uma junção para fora: tudo "dentro de tmp" está fora da sala.
  zerar();
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.writeFileSync(path.join(FORA, 'sugestao.md'), SEGREDO);
  fs.writeFileSync(path.join(FORA, 'resumo-0.1.md'), RESUMO('0.1'));
  if (linkar(FORA, TMP, 'junction')) {
    const r = cli(['sugestao', 'arquivo=trilha/tmp/sugestao.md']);
    confere('sugestao recusa quando trilha/tmp não é a pasta de verdade', [r.status, vazou()], [1, false]);
    confere('e não apaga o arquivo de fora', fs.existsSync(path.join(FORA, 'sugestao.md')), true);
    const res = cli(['resumir', '0.1', 'arquivo=trilha/tmp/resumo-0.1.md']);
    confere('resumir recusa quando trilha/tmp não é a pasta de verdade', [/não registrado/.test(saida(res)), vazou()], [true, false]);
    fs.rmSync(TMP, { recursive: true, force: true });
  }

  // 4. Link físico (hard link): o caminho real fica em trilha/tmp, mas o conteúdo é o de um arquivo de fora.
  zerar();
  const fisico = path.join(FORA, 'outro-segredo');
  fs.writeFileSync(fisico, SEGREDO);
  let temFisico = true;
  try { fs.linkSync(fisico, path.join(TMP, 'sugestao.md')); } catch (err) { temFisico = false; console.log(`info  link físico: pulado neste sistema (${err.code || err.message})`); }
  if (temFisico) {
    const r = cli(['sugestao', 'arquivo=trilha/tmp/sugestao.md']);
    confere('sugestao recusa o arquivo com mais de um nome (link físico)', [r.status, vazou()], [1, false]);
    confere('e o arquivo de fora continua inteiro', fs.readFileSync(fisico, 'utf8'), SEGREDO);
  }

  // 5. `dev` de dentro de um chat do Claude Code (o identificador da sessão no ambiente) é recusado.
  zerar();
  const antes = fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8');
  const deChat = cli(['dev', 'reset', '--forcar'], { CLAUDE_CODE_SESSION_ID: 'chat-do-tutor' });
  confere('dev de dentro de um chat recusa', deChat.status, 1);
  confere('e diz que é comando do terminal de quem testa', /terminal/.test(deChat.stderr), true);
  confere('e não mexe no estado', fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8'), antes);
  confere('dev desconectar de dentro de um chat também recusa', cli(['dev', 'desconectar'], { CLAUDE_CODE_SESSION_ID: 'chat-do-tutor' }).status, 1);
  confere('no terminal de quem testa, sem a variável, dev roda', cli(['dev', 'ir', '0.1']).status, 0);
} finally {
  desmontar(ws);
}
console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
