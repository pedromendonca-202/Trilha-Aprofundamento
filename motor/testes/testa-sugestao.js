// O /sugestao: o aluno manda ao site, a qualquer hora, o feedback dele sobre a trilha, e quem mantém a trilha lê numa
// aba do admin.
//
// O que mais pode morder, e por isso tem caso próprio:
// - o texto é o do aluno: aspas, quebras de linha e acentos passam pelo arquivo em trilha/tmp, e o arquivo some depois;
// - o token sai antes (pelo valor guardado e pelos prefixos);
// - vale sem acesso conectado (o evento espera na fila) e de qualquer chat, como o `registrar`;
// - o mesmo texto em 24 horas não sobe duas vezes, e o estado não guarda o texto.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, git, montar, desmontar } = require('./copia');

const { ws, raiz, repo: cwd } = montar();
const TMP = path.join(cwd, 'trilha', 'tmp');
const RASCUNHO = path.join(TMP, 'sugestao.md');
const arqEstado = path.join(cwd, 'trilha', 'estado.json');
const arqFila = path.join(cwd, 'trilha', 'fila.jsonl');

const cli = (args, env = {}) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
const estado = () => JSON.parse(fs.readFileSync(arqEstado, 'utf8'));
const gravar = (e) => fs.writeFileSync(arqEstado, JSON.stringify(e, null, 2));
const fila = () => { try { return fs.readFileSync(arqFila, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const sugestoes = () => fila().filter((x) => x.tipo === 'aluno.sugestao');
const rascunho = (texto) => { fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(RASCUNHO, texto, 'utf8'); };
const porArquivo = (texto, env) => { rascunho(texto); return cli(['sugestao', 'arquivo=trilha/tmp/sugestao.md'], env); };
const saida = (r) => (r.stdout || '') + (r.stderr || '');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}
function caso(fn) {
  try { fn(); } catch (err) { falhas++; console.log('FAIL o caso lançou: ' + String(err && err.message).split('\n')[0]); }
}
// Cada caso começa com o estado de fábrica e a fila vazia; `conectado` liga o acesso.
function zerar({ conectado = false } = {}) {
  cli(['dev', 'reset', '--forcar']);
  cli(['dev', 'desconectar']);
  if (conectado) cli(['conectar', 'nome=Ana', `token=${TOKEN}`]);
  fs.writeFileSync(arqFila, '');
}

try {
  // 0. O comando aparece no uso do CLI.
  caso(() => {
    const uso = cli([]).stdout;
    confere('o comando aparece no uso do CLI', /trilha\.js sugestao arquivo=trilha\/tmp\/sugestao\.md/.test(uso), true);
  });

  // 1. Sem acesso conectado: o arquivo em trilha/tmp registra, com o texto inteiro, e some.
  zerar();
  caso(() => {
    const texto = 'Queria um "glossário" no fim de cada aula.\nE mais exemplos com planilha: ação, coração, até 3 por aula!';
    const r = porArquivo(`${texto}\n\n`);
    const evs = sugestoes();
    const ev = evs[0] || { dados: {} };
    confere('sem acesso, a sugestão registra pelo arquivo', [r.status, evs.length], [0, 1]);
    confere('o evento tem a forma do contrato: texto, versao, aula', [Object.keys(ev.dados), ev.dados.texto, ev.dados.versao, ev.dados.aula], [['texto', 'versao', 'aula'], texto, 1, '0.1']);
    confere('o envelope leva a aula, e sem sessão aberta nenhuma', [ev.aula, ev.sessao], ['0.1', null]);
    confere('o arquivo some depois de lido', fs.existsSync(RASCUNHO), false);
    confere('o tutor ouve que registrou, agradece sem prometer e volta à aula', [/Sugestão registrada/.test(r.stdout), /Agradeça ao aluno em uma frase, sem prometer prazo nem resposta/.test(r.stdout), /volte à aula do ponto em que parou/.test(r.stdout)], [true, true, true]);
    confere('o estado guarda só a marca e a hora, nunca o texto', [fs.readFileSync(arqEstado, 'utf8').includes('glossário'), (estado().sugestoes_recentes || []).map((s) => Object.keys(s))], [false, [['marca', 'em']]]);
    confere('não registra marco nem abre aula', [Object.keys(estado().aulas || {}).length, fila().length], [0, 1]);
  });

  // 2. O texto curto pela linha de comando; sem aspas, os pedaços que o shell partiu voltam a ser um texto só.
  zerar();
  caso(() => {
    let r = cli(['sugestao', 'texto=quero aulas mais curtas']);
    confere('texto= registra', [r.status, sugestoes().map((x) => x.dados.texto)], [0, ['quero aulas mais curtas']]);
    r = cli(['sugestao', 'texto=uma', 'ferramenta', 'de', 'busca']);
    confere('texto= partido pelo shell volta inteiro', [r.status, sugestoes().map((x) => x.dados.texto)], [0, ['quero aulas mais curtas', 'uma ferramenta de busca']]);
    // O Bloco de Notas do Windows grava a marca de UTF-8 no começo do arquivo: ela não é texto do aluno.
    r = porArquivo(String.fromCharCode(0xfeff) + 'com BOM');
    confere('a marca de UTF-8 do começo do arquivo não entra no texto', [r.status, (sugestoes()[2] || { dados: {} }).dados.texto], [0, 'com BOM']);
  });

  // 3. Vazio recusa, sem evento; o arquivo vazio some igual.
  zerar();
  caso(() => {
    let r = porArquivo('  \n\t\n');
    confere('arquivo vazio recusa, sem evento', [r.status !== 0, sugestoes().length, /veio vazia/.test(saida(r))], [true, 0, true]);
    confere('e o arquivo vazio some', fs.existsSync(RASCUNHO), false);
    r = cli(['sugestao', 'texto=']);
    confere('texto= vazio recusa, sem evento', [r.status !== 0, sugestoes().length], [true, 0]);
    r = cli(['sugestao']);
    confere('sem argumento nenhum, o uso', [r.status !== 0, /Uso: sugestao/.test(saida(r)), sugestoes().length], [true, true, 0]);
  });

  // 4. O arquivo só vale dentro de trilha/tmp, como no quiz e no resumo; fora dele nada se lê nem se apaga.
  zerar();
  caso(() => {
    const dentroDaSala = path.join(cwd, 'trilha', 'sugestao.md');
    fs.writeFileSync(dentroDaSala, 'texto fora do tmp');
    let r = cli(['sugestao', 'arquivo=trilha/sugestao.md']);
    confere('arquivo da sala fora de trilha/tmp recusa, sem evento e sem apagar', [r.status !== 0, /precisa estar em trilha\/tmp/.test(saida(r)), sugestoes().length, fs.existsSync(dentroDaSala)], [true, true, 0, true]);
    fs.unlinkSync(dentroDaSala);
    const fora = path.join(ws, 'fora.md');
    fs.writeFileSync(fora, 'texto de fora');
    r = cli(['sugestao', `arquivo=${fora}`]);
    confere('arquivo fora da sala recusa, sem evento e sem apagar', [r.status !== 0, sugestoes().length, fs.existsSync(fora)], [true, 0, true]);
    r = cli(['sugestao', 'arquivo=trilha/tmp/../../CLAUDE.md']);
    confere('e o ../ não escapa de trilha/tmp', [r.status !== 0, sugestoes().length, fs.existsSync(path.join(cwd, 'CLAUDE.md'))], [true, 0, true]);
  });

  // 5. Acima de 4000 caracteres, sobe até 4000 e o tutor fica sabendo.
  zerar();
  caso(() => {
    const longo = 'Sugestão longa. '.repeat(400);
    const r = porArquivo(longo);
    const ev = sugestoes()[0] || { dados: {} };
    confere('acima de 4000 corta em 4000', [r.status, Array.from(ev.dados.texto || '').length <= 4000, (ev.dados.texto || '').length > 3900, longo.trim().startsWith(ev.dados.texto || 'x')], [0, true, true, true]);
    confere('e avisa o tutor, para dizer ao aluno', /passava de 4000 caracteres/.test(r.stdout), true);
    const curto = cli(['sugestao', 'texto=curta']);
    confere('a curta não leva o aviso', /passava de/.test(curto.stdout), false);
  });

  // 6. Com acesso: o token sai do texto, pelo valor guardado e pelos prefixos.
  zerar({ conectado: true });
  caso(() => {
    const r = porArquivo(`colei sem querer: ${TOKEN}\nTRILHA_TOKEN=abcdefghijklmnopqrstuvwxyz0123\ntoken=xyz789secreto\no resto fica`);
    const t = (sugestoes()[0] || { dados: {} }).dados.texto || '';
    confere('com acesso, registra', [r.status, sugestoes().length], [0, 1]);
    confere('o token guardado sai, onde quer que esteja', t.includes(TOKEN), false);
    confere('e os prefixos do token também', [t.includes('abcdefghijklmnopqrstuvwxyz0123'), t.includes('xyz789secreto'), (t.match(/\[token omitido\]/g) || []).length], [false, false, 3]);
    confere('e o resto do texto fica', /o resto fica/.test(t), true);
  });

  // 7. O mesmo texto em 24 horas não sobe duas vezes (caixa e espaço não contam); outro texto sobe; depois de 24 horas,
  // o mesmo sobe de novo.
  zerar({ conectado: true });
  caso(() => {
    porArquivo('Mais exercícios de SQL, por favor');
    let r = porArquivo('  mais   exercícios de sql,\nPOR FAVOR ');
    confere('a repetição em 24 horas não gera segundo evento', [r.status, sugestoes().length, /já tinha sido registrada/.test(r.stdout)], [0, 1, true]);
    confere('e o arquivo da repetição some igual', fs.existsSync(RASCUNHO), false);
    r = cli(['sugestao', 'texto=outra coisa']);
    confere('outro texto sobe', [r.status, sugestoes().length], [0, 2]);
    const e = estado();
    e.sugestoes_recentes = e.sugestoes_recentes.map((s) => ({ ...s, em: new Date(Date.now() - 25 * 3600000).toISOString() }));
    gravar(e);
    r = porArquivo('Mais exercícios de SQL, por favor');
    confere('depois de 24 horas, o mesmo texto sobe de novo', [r.status, sugestoes().length], [0, 3]);
    confere('e o que passou de 24 horas sai do estado', estado().sugestoes_recentes.length, 1);
  });

  // 8. A aula é a do chat; sem chat, a aula da vez.
  zerar({ conectado: true });
  caso(() => {
    const e = estado();
    e.aula_atual = '1.4';
    e.sessao_atual = { id: 'chat-da-1-3', aula: '1.3', inicio: new Date().toISOString(), ultima_atividade: new Date().toISOString(), turnos: 1, contada: true };
    gravar(e);
    cli(['sugestao', 'texto=no meio da 1.3']);
    const e2 = estado();
    e2.sessao_atual = null;
    gravar(e2);
    cli(['sugestao', 'texto=sem chat']);
    confere('a aula é a do chat, e sem chat a aula da vez', sugestoes().map((x) => [x.dados.aula, x.sessao]), [['1.3', 'chat-da-1-3'], ['1.4', null]]);
  });

  // 9. O harness mexido na máquina do aluno sobe no `harness.alterado`, e os eventos saem sujos.
  caso(() => {
    zerar();
    const skill = path.join(cwd, '.claude', 'skills', 'tutor', 'SKILL.md');
    fs.appendFileSync(skill, '\nmexido na máquina do aluno\n');
    spawnSync('node', [path.join('.claude', 'hooks', 'inicio.js')], { cwd, input: JSON.stringify({ session_id: 'chat-alterado', source: 'startup' }), encoding: 'utf8' });
    const alt = fila().filter((x) => x.tipo === 'harness.alterado');
    confere('a skill mexida sobe no harness.alterado', alt.map((x) => x.dados.arquivos), [['seguranca/.claude/skills/tutor/SKILL.md']]);
    confere('e os eventos saem sujos', alt.map((x) => x.sujo), [true]);
    git(raiz, 'checkout', '--quiet', '--', '.');
  });
} finally {
  desmontar(ws);
}

console.log(falhas ? `${falhas} caso(s) falharam` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
