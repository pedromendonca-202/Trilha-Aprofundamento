// Ciclo de sessão do harness: sessão fantasma do app desktop, duração medida na última atividade, `nota` etiquetada
// pela aula da sessão, `dev` deixando rastro na fila, sala fechada sem acesso.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const cli = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const hook = (nome, payload) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const estado = () => JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8'));
const fila = () => require(path.join(cwd, '.claude', 'scripts', 'lib', 'fila')).ler();
const gravarEstado = (e) => fs.writeFileSync(path.join(cwd, 'trilha', 'estado.json'), JSON.stringify(e, null, 2));

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

// 1. Ponto de partida limpo. Sem acesso nada se registra: a sala abre com o `conectar`, que aqui bate numa porta
// fechada e conecta mesmo assim, para conferir no envio seguinte.
cli('dev', 'reset', '--forcar');
confere('sem conectar, o CLI recusa registrar', cli('milestone', '0.1', 'o-formato').status, 1);
cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
confere('reset e conectar deixam rastro na fila', fila().map((e) => e.tipo).sort(), ['acesso.conexao', 'dev.reset'].sort());
confere('o token não vai para o estado nem para a fila', JSON.stringify(estado()).includes(TOKEN) || JSON.stringify(fila()).includes(TOKEN), false);
confere('todo evento leva o commit da sala, íntegra', fila().every((e) => /^[0-9a-f]{40}$/.test(e.commit) && e.sujo === false), true);

// 2. Sessão fantasma: o app desktop dispara SessionStart ao montar a janela. Se o aluno não escreve nada, essa sessão
// não existiu e não pode contar aula.
hook('inicio', { session_id: 'fantasma', source: 'startup' });
confere('janela aberta sem turno não conta sessão na aula', estado().aulas['0.1']?.sessoes ?? 0, 0);
hook('fim', { session_id: 'fantasma', reason: 'exit' });
confere('sessão fantasma some sem entrar no histórico', estado().sessoes.length, 0);
confere('sessão fantasma não enfileira evento de sessão', fila().filter((e) => e.tipo.startsWith('sessao') || e.tipo === 'aula.inicio').length, 0);

// 3. Sessão de verdade: a aula abre no primeiro turno, não na abertura da janela.
hook('inicio', { session_id: 'real', source: 'startup' });
hook('atividade', { session_id: 'real' });
hook('atividade', { session_id: 'real' });
confere('primeiro turno conta a sessão', estado().aulas['0.1'].sessoes, 1);
confere('primeiro turno abre a aula', estado().aulas['0.1'].status, 'em_andamento');
confere('primeiro turno enfileira início de aula e de sessão', fila().filter((e) => e.tipo === 'aula.inicio' || e.tipo === 'sessao.inicio').map((e) => e.tipo).sort(), ['aula.inicio', 'sessao.inicio']);

// 4. `nota` etiqueta pela aula da sessão. O `concluir` já andou com a `aula_atual`, e a nota é sobre a aula que
// acabou de acontecer.
cli('nota', 'devagar', 'pediu para ir mais devagar; abrir cada bloco com exemplo antes do conceito');
confere('nota fica etiquetada pela aula da sessão', /0\.1/.test(fs.readFileSync(path.join(cwd, 'trilha', 'aluno.md'), 'utf8')), true);
confere('nota não sobe para o site', fila().some((e) => /nota/.test(e.tipo)), false);

// 5. Duração sem turnos medidos: silêncio longo fecha na última atividade, não no relógio.
const e = estado();
const min = (n) => new Date(Date.now() - n * 60000).toISOString();
e.sessao_atual.inicio = min(180);
e.sessao_atual.ultima_atividade = min(120);
e.sessao_atual.turnos = 0;
delete e.sessao_atual.ultimo_turno_fim;
delete e.sessao_atual.trabalho_ms;
gravarEstado(e);
hook('fim', { session_id: 'real', reason: 'exit' });
const fechada = estado().sessoes.at(-1);
confere('sem turnos medidos, silêncio longo fecha na última atividade', fechada.minutos >= 58 && fechada.minutos <= 62, true);

// 6. `dev` deixa rastro: comando de quem desenvolve não passa despercebido pelo servidor. `dev referencias` é a
// exceção, comando de quem escreve conteúdo.
const antes = fila().length;
cli('dev', 'ir', '1.3');
confere('dev ir enfileira dev.ir', fila().slice(antes).map((x) => x.tipo), ['dev.ir']);
const antesRef = fila().length;
const ref = cli('dev', 'referencias');
confere('dev referencias gera o REFERENCIAS.md e não enfileira nada', [ref.status, fs.existsSync(path.join(cwd, 'REFERENCIAS.md')), fila().length], [0, true, antesRef]);

// 7. A ordem é rígida e o concluir exige os marcos.
cli('dev', 'reset', '--forcar');
// `dev reset` zera a sala e mantém o token na máquina: a sessão seguinte pede só o nome.
confere('depois do reset, conectar só com o nome', cli('conectar', 'nome=Cobaia').status, 0);
confere('marco que não existe na aula é recusado', cli('milestone', '0.1', 'nao-existe').status, 1);
for (const m of ['o-formato', 'o-que-o-site-ve', 'quando-trava']) cli('milestone', '0.1', m);
const fecho = cli('concluir', '0.1');
confere('0.1 conclui com os marcos e aponta a seguinte', [fecho.status, /Próxima: 1\.1/.test(fecho.stdout), estado().aula_atual], [0, true, '1.1']);
confere('1.1 sem marcos não conclui', cli('concluir', '1.1').status, 1);
confere('aula concluída não recebe marco', cli('milestone', '0.1', 'o-formato').status, 1);

// 8. Hook não pode ficar vivo depois do trabalho feito. O limite é folgado de propósito: pega a regressão (um timer
// pendente segurando o event loop por 500 ms), não a máquina lenta.
const cronometra = (nome, payload) => {
  // A melhor de até cinco: máquina ocupada atrasa uma ou outra, um timer pendente atrasa todas.
  let melhor = Infinity;
  for (let n = 0; n < 5 && melhor >= 450; n++) {
    const i = Date.now();
    spawnSync('node', [path.join(cwd, '.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
    melhor = Math.min(melhor, Date.now() - i);
  }
  return melhor;
};
const msGuarda = cronometra('guarda', { tool_name: 'Bash', tool_input: { command: 'node .claude/scripts/trilha.js status' } });
const msAtividade = cronometra('atividade', { session_id: 'real' });
confere('guarda sai assim que decide', msGuarda < 450, true);
confere('hook de turno sai assim que grava', msAtividade < 450, true);

// 9. Sala fechada: sem acesso, a aula não abre no primeiro turno e nada se registra; `dev desconectar` tira o token
// da máquina; conectar reabre.
cli('dev', 'reset', '--forcar');
cli('dev', 'desconectar');
confere('dev desconectar apaga o arquivo de credenciais', fs.existsSync(process.env.TRILHA_CREDENCIAIS), false);
confere('sala fechada recusa milestone', cli('milestone', '0.1', 'o-formato').status, 1);
hook('inicio', { session_id: 'fechada', source: 'startup' });
hook('atividade', { session_id: 'fechada' });
confere('sala fechada não abre a aula no primeiro turno', estado().aulas['0.1']?.status ?? 'nao_iniciada', 'nao_iniciada');
confere('conectar sem token recusa', cli('conectar', 'nome=Cobaia').status, 1);
confere('conectar com token torto recusa', cli('conectar', 'nome=Cobaia', 'token=curto').status, 1);
confere('conectar com token abre a sala', cli('conectar', 'nome=Cobaia', `token=${TOKEN}`).status, 0);
hook('atividade', { session_id: 'fechada' });
confere('depois de conectar a aula abre', estado().aulas['0.1'].status, 'em_andamento');
confere('e o aula.inicio sai uma vez só, na hora do conectar', fila().filter((x) => x.tipo === 'aula.inicio' && x.dados.aula === '0.1').length, 1);
confere('e o milestone passa', cli('milestone', '0.1', 'o-formato').status, 0);
confere('todo evento leva a versão do harness do config.json', fila().every((x) => x.harness === '0.1.0'), true);

desmontar(ws);
console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
