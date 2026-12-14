'use strict';
// PreToolUse. A sala é somente leitura e o tutor só conversa: o harness
// (skills, scripts, hooks, CLAUDE.md, mapa, referências) não se edita a
// partir de um chat, nem pelo tutor, nem por quem está testando, nem a pedido
// do aluno; e o tutor não escreve arquivo em lugar nenhum, oficina incluída.
// A única escrita permitida é em trilha/tmp (o rascunho que um comando do CLI
// consome) e o que o CLI faz por conta própria (estado, fila, memória).
//
// No terminal vale uma lista de permitidos: o CLI da trilha, um por chamada, e um
// punhado de comandos de descoberta em forma fixa. O que não é exatamente um
// deles não roda, e o que a guarda não sabe ler também não. O resto é na oficina,
// com o aluno. O painel só abre o material curado.
// Bloqueio é exit 2 com o motivo no stderr, que volta para o tutor.
//
// O que o hook não consegue entender ele bloqueia, inclusive o pedido que não
// chegou inteiro: o tutor repete a chamada. O settings.json repete por baixo o que
// não se lê nem se edita.
const path = require('path');
const { fileURLToPath } = require('url');
const paths = require('../scripts/lib/paths');
const { lerStdin } = require('../scripts/lib/util');

// Caminho real dos dois lados da comparação: um harness clonado atrás de link
// simbólico (o /tmp do macOS, uma pasta sincronizada) chegava aqui com o pedido
// num caminho e a sala em outro, e tudo caía como "fora da sala", inclusive a
// escrita em trilha/tmp que o resumo e a sugestão usam.
const fs = require('fs');
function real(p) {
  let base = p;
  let resto = [];
  while (!fs.existsSync(base)) {
    const pai = path.dirname(base);
    if (pai === base) return p;
    resto.unshift(path.basename(base));
    base = pai;
  }
  try { return path.join(fs.realpathSync(base), ...resto); } catch { return p; }
}
const RAIZ = real(paths.RAIZ);
const TMP = real(paths.TMP);
// A oficina é a pasta irmã da sala, oficina-<trilha>: é onde o aluno faz o
// laboratório, e é o único trabalho dele que o painel abre como arquivo.
const OFICINA = real(path.resolve(paths.RAIZ, '..', `oficina-${paths.idDaTrilha()}`));

function comoRegistrar() {
  return 'Se isso é feedback sobre a trilha (de quem está testando ou do aluno), registre em vez de editar: `node .claude/scripts/trilha.js registrar feedback texto="..."`. Se é o aluno pedindo mudança no material, explique em uma linha que ele não muda daqui e siga a aula.';
}

function bloquear(motivo, rodape = comoRegistrar()) {
  process.stderr.write(`Guarda da sala: ${motivo}\n${rodape}\n`);
  process.exit(2);
}

function dentro(base, alvo) {
  const rel = path.relative(base, alvo);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

// Ferramentas de arquivo: só trilha/tmp, e nada fora da sala. O tutor não
// escreve código, nem na oficina; quem escreve lá é o outro Claude, do aluno.
function conferirArquivo(entrada) {
  const ti = entrada.tool_input || {};
  const bruto = ti.file_path || ti.notebook_path || ti.path;
  if (!bruto) return;
  const abs = real(path.resolve(entrada.cwd || RAIZ, bruto));
  if (dentro(TMP, abs)) return;
  if (dentro(RAIZ, abs)) {
    bloquear(`\`${path.relative(RAIZ, abs) || '.'}\` faz parte do harness e não se edita a partir de um chat. Aqui só se escreve em trilha/tmp; estado, fila e memória são do CLI.`);
  }
  bloquear(`\`${abs}\` está fora da sala, e você não escreve arquivo em lugar nenhum: nem na oficina, nem em outra pasta. Quem constrói é o aluno, com o outro Claude, na janela dele.`, 'Diga o que ele precisa fazer na oficina, em uma linha, e a aula segue.');
}

// O caminho do CLI, já sem aspas, como o node o recebe: exatamente este, sem `..` nem desvio. `.\` e `./`: no Windows
// o tutor usa a ferramenta PowerShell, que escreve o caminho com barra invertida.
const SCRIPT_DO_CLI = /^(\.[/\\])?\.claude[/\\]scripts[/\\]trilha\.js$/;

// Os comandos de descoberta valem inteiros, letra por letra.
const DESCOBERTA = new Set(require('../scripts/lib/descoberta'));
// E os nomes do que há na oficina (ela ou uma pasta dela): sem glob, sem `..` depois do primeiro, sem outra opção.
const LISTA_OFICINA = new RegExp(`^(?:ls(?: -(?:l|a|la|al))?|dir|Get-ChildItem)(?: -Force)? \\.\\.[/\\\\]oficina-${paths.idDaTrilha()}((?:[/\\\\][\\w-][\\w.-]*)*)[/\\\\]?$`);

const PODE = `Daqui você roda só o comando da trilha (\`node .claude/scripts/trilha.js ...\`), um por chamada, e estes, escritos assim: ${[...DESCOBERTA].map((c) => `\`${c}\``).join(', ')} e \`ls ../oficina-${paths.idDaTrilha()}\`. Arquivo se lê com a ferramenta de leitura. O resto é na oficina, com o aluno, na janela dele.`;

// As palavras do comando, como o shell as entrega, ou o motivo por que a guarda não o lê. Fora de aspas só entram letra,
// número e `_ - . / = : , +` (e a barra invertida no PowerShell, onde ela é um caractere comum): tudo o que separa
// comandos, redireciona, expande ou escapa fica de fora por não estar na lista. Dentro de aspas, o texto é livre, menos
// o que o shell ainda troca nas duplas (`$variavel`, crase) e o que o Bash e o PowerShell leem de jeitos diferentes
// (aspas dobradas, barra invertida junto de aspa, aspas tipográficas).
const FORA_DE_ASPAS = /[\p{L}\p{N}_\-./=:,+]/u;
const SUBSTITUI = /`|\$(?=[^\s.,;!?])/;
function lerPalavras(comando, bash) {
  if (/[\u2018-\u201f]/.test(comando)) return { motivo: 'com aspas tipográficas' };
  const palavras = [];
  let atual = null;
  for (let i = 0; i < comando.length; i++) {
    const c = comando[i];
    if (c === ' ' || c === '\t') { if (atual !== null) palavras.push(atual); atual = null; continue; }
    if (c === '"' || c === "'") {
      const fim = comando.indexOf(c, i + 1);
      if (fim < 0) return { motivo: 'com aspas que não fecham' };
      const texto = comando.slice(i + 1, fim);
      if (!texto || /["']/.test(comando[fim + 1] || '') || /^\\|\\$/.test(texto)) return { motivo: 'com aspas dobradas ou barra invertida junto de aspa' };
      if (c === '"' && (SUBSTITUI.test(texto) || texto.includes('\\\\'))) return { motivo: 'com variável ou crase dentro de aspas duplas, que o shell troca antes' };
      atual = (atual || '') + texto;
      i = fim;
      continue;
    }
    if (!FORA_DE_ASPAS.test(c) && !(c === '\\' && !bash)) return { motivo: c === '\n' || c === '\r' ? 'em mais de uma linha' : `com \`${c}\` fora de aspas` };
    atual = (atual || '') + c;
  }
  if (atual !== null) palavras.push(atual);
  return { palavras };
}

// O comando inteiro é uma das formas permitidas, ou não roda.
function conferirComando(entrada) {
  const bash = entrada.tool_name !== 'PowerShell';
  const inteiro = String((entrada.tool_input || {}).command || '').replace(/^[ \t\n]+|[ \t\n]+$/g, '');
  // Os caminhos são relativos à sala: com outra pasta de trabalho, o mesmo texto seria outro arquivo.
  const naSala = real(path.resolve(entrada.cwd || RAIZ)) === RAIZ;
  if (DESCOBERTA.has(inteiro)) return;
  if (naSala && LISTA_OFICINA.test(inteiro)) return;

  // `& node ...` é o operador de chamada do PowerShell, e `2>&1` só junta as duas saídas do próprio comando.
  const comando = (bash ? inteiro : inteiro.replace(/^& /, '')).replace(/ 2>&1$/, '');
  const mostra = inteiro.length > 200 ? `${inteiro.slice(0, 200)}...` : inteiro;
  if (!/^node\s/.test(comando)) bloquear(`\`${mostra}\` não é um comando da sala.`, PODE);
  const { palavras, motivo } = lerPalavras(comando, bash);
  if (motivo) bloquear(`\`${mostra}\` está escrito ${motivo}. O comando da trilha vai sozinho na chamada; texto livre vai entre aspas simples, ou num arquivo em trilha/tmp.`, PODE);
  const [, script, sub, ...resto] = palavras;
  if (!naSala || !SCRIPT_DO_CLI.test(script || '')) bloquear(`\`${mostra}\` não é o comando da trilha.`, PODE);
  if (/^dev$/i.test(sub || '')) {
    bloquear('`dev` é comando de teste do harness e não existe para o tutor. Quem testa roda no próprio terminal. Não rode, não sugira, não cole para o aluno rodar. Leia .claude/guarda.md.', PODE);
  }
  // O segundo cadeado do `conectar` (o primeiro é o CLI): o token não vai para uma porta desta máquina.
  if (/^conectar$/i.test(sub || '') && resto.some((w) => /^(TRILHA_)?SERVIDOR=/i.test(w) && !/=https:/i.test(w))) {
    bloquear('`conectar` com servidor= levaria o token do aluno para outro endereço. A sala já sabe o endereço do site: rode sem ele.', PODE);
  }
}

// Painel: só abre o que está curado nos referencias.md das aulas, a oficina do
// aluno (a pasta irmã oficina-<trilha>, onde roda o laboratório) e localhost. Página
// aberta entra no contexto, e página desconhecida é o jeito mais fácil de
// alguém dar instrução ao tutor por fora. Link fora disso vai em texto: o
// aluno abre no navegador dele e a aula segue.
function semWww(host) {
  return String(host || '').toLowerCase().replace(/^www\./, '');
}

function urlsCuradas() {
  const urls = [];
  try {
    const referencias = require('../scripts/lib/referencias');
    for (const { itens } of referencias.porAula()) {
      for (const it of itens) { try { urls.push(new URL(it.url)); } catch { /* url torta */ } }
    }
  } catch { /* sem mapa ou sem referencias: só a entrega do aluno passa */ }
  return urls;
}

// Curar por host abriria o YouTube, o GitHub e o X inteiros, porque uma aula cita
// um link de cada um: qualquer vídeo, qualquer repositório, qualquer post. A
// comparação é por URL. O caminho abre o item e o que está abaixo dele; quando o
// link curado tem query (é o caso do YouTube, onde o vídeo mora no `v`), ela
// também precisa bater, senão o path sozinho liberaria o site todo.
function combina(pedida, curada) {
  if (semWww(pedida.hostname) !== semWww(curada.hostname)) return false;
  const p = pedida.pathname.replace(/\/+$/, '');
  const c = curada.pathname.replace(/\/+$/, '');
  if (p !== c && !p.startsWith(c + '/')) return false;
  for (const [k, v] of curada.searchParams) {
    if (k === 'hl' || k === 'persist_hl') continue; // idioma, não identidade
    if (pedida.searchParams.get(k) !== v) return false;
  }
  return true;
}

function conferirPainel(entrada) {
  const ti = entrada.tool_input || {};
  if (ti.name && !ti.url) {
    bloquear('o painel não sobe servidor a partir da sala. Se o laboratório precisa de servidor, o aluno sobe na oficina e você abre a URL local.', 'Peça a URL ao aluno e a aula segue.');
  }
  const bruto = String(ti.url || '').trim();
  if (!bruto || bruto === 'back' || bruto === 'forward') return;

  let url;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(bruto) ? bruto : `https://${bruto}`); } catch {
    bloquear(`\`${bruto}\` não é uma URL que o painel entenda.`, 'Mande o link em texto e a aula segue.');
  }

  if (url.protocol === 'file:') {
    // fileURLToPath e não o pathname: no Windows `file:///C:/x` tem pathname
    // `/C:/x`, que o path.resolve virava `C:\C:\x`, fora de qualquer pasta.
    let alvo;
    try { alvo = real(path.resolve(fileURLToPath(url))); } catch { alvo = real(path.resolve(decodeURIComponent(url.pathname))); }
    if (dentro(OFICINA, alvo)) return;
    bloquear(`\`${bruto}\` está fora da oficina. No painel só abre o trabalho do aluno, na pasta ${OFICINA}.`, 'Se é o trabalho dele, ele move para a oficina e você abre de novo.');
  }

  const host = semWww(url.hostname);
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return;
  if (urlsCuradas().some((c) => combina(url, c))) return;

  bloquear(`\`${bruto}\` não está no material curado da trilha. O painel só abre os links que estão nos referencias.md das aulas, a oficina do aluno e localhost.`, 'Se o aluno quer ver esse link, mande em texto; ele abre no navegador dele.');
}

async function main() {
  const entrada = await lerStdin(2000);
  const tool = entrada.tool_name || '';
  if (!tool) bloquear('o pedido não chegou inteiro, e sem ele não dá para conferir nada.', 'Repita a mesma chamada.');
  // No Windows o tutor tem a ferramenta PowerShell além do Bash, e um matcher só
  // de Bash não a intercepta: a guarda não via nenhum comando dele.
  if (tool === 'Bash' || tool === 'PowerShell') return conferirComando(entrada);
  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) return conferirArquivo(entrada);
  if (/^mcp__Claude_Browser__(navigate|preview_start)$/.test(tool)) return conferirPainel(entrada);
}

main().catch((err) => bloquear(`a guarda quebrou nesta chamada (${err && err.message}).`, 'Repita a chamada; se quebrar de novo, siga a aula sem ela.'));
