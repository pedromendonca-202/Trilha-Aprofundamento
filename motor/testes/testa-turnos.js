// O tempo de estudo medido turno a turno: o aluno envia, o agente trabalha, o
// agente termina. O harness grava os dois instantes com o relógio monotônico e
// não soma nada — quem soma é o site.
//
// Os casos são os que um servidor erra sem esses dados: silêncio no meio da sessão,
// processo morto sem fechar, sessão sem marcos, troca de aula no meio e relógio
// do sistema errado.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();

const cli = (...args) => spawnSync('node', [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8' });
const hook = (nome, payload, ...args) => spawnSync('node', [path.join('.claude', 'hooks', `${nome}.js`), ...args], { cwd, input: JSON.stringify(payload), encoding: 'utf8' });
const estado = () => JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8'));
const gravarEstado = (e) => fs.writeFileSync(path.join(cwd, 'trilha', 'estado.json'), JSON.stringify(e, null, 2));
const fila = () => {
  try {
    return fs.readFileSync(path.join(cwd, 'trilha', 'fila.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  } catch { return []; }
};
const doTipo = (tipo) => fila().filter((x) => x.tipo === tipo);
const zerarFila = () => { try { fs.unlinkSync(path.join(cwd, 'trilha', 'fila.jsonl')); } catch { /* já não existia */ } };

// Um turno inteiro: envio e fim, como os dois hooks fazem.
const turno = (sessao) => { hook('turno', { session_id: sessao }); hook('atividade', { session_id: sessao }); };

// Sala conectada sem tocar na rede: é o que o `conectar` deixa gravado quando o
// servidor não respondeu. Aqui ele não é o assunto, e bater numa porta fechada a
// cada sala nova só deixaria a suíte lenta.
function conectar() {
  fs.writeFileSync(path.join(ws, 'credenciais.json'), JSON.stringify({ token: TOKEN }));
  const arquivo = path.join(cwd, 'trilha', 'estado.json');
  const e = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  e.aluno.nome = 'Cobaia';
  e.acesso = { conectado_em: new Date().toISOString(), verificado_em: null };
  fs.writeFileSync(arquivo, JSON.stringify(e, null, 2));
}

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}
const minAtras = (n) => new Date(Date.now() - n * 60000).toISOString();

function salaNova() {
  cli('dev', 'reset', '--forcar');
  conectar();
  zerarFila();
}

// 1. Silêncio no meio: cinco turnos, duas horas paradas entre o terceiro e o
// quarto. A sessão de 12 h com 733 minutos reportados nasceu daqui.
salaNova();
hook('inicio', { session_id: 's1', source: 'startup' });
for (let i = 0; i < 3; i++) turno('s1');
const comSilencio = estado();
comSilencio.sessao_atual.inicio = minAtras(180);
comSilencio.sessao_atual.ultimo_turno_fim = minAtras(120);
comSilencio.sessao_atual.ultima_atividade = minAtras(120);
gravarEstado(comSilencio);
for (let i = 0; i < 2; i++) turno('s1');
const envios = doTipo('turno.envio');
const fins = doTipo('turno.fim');
confere('cinco turnos rendem cinco envios e cinco fins', [envios.length, fins.length], [5, 5]);
confere('a numeração é contínua dentro da sessão', envios.map((x) => x.dados.n), [1, 2, 3, 4, 5]);
confere('cada turno fecha com o mesmo número do envio', fins.map((x) => x.dados.n), [1, 2, 3, 4, 5]);
confere('o monotônico anda para frente entre turnos', envios[4].dados.mono_ms > envios[0].dados.mono_ms, true);
hook('fim', { session_id: 's1', reason: 'exit' });
const s1 = estado().sessoes.at(-1);
confere('a sessão fecha no último turno, não no relógio do silêncio', s1.fim >= fins.at(-1).ts, true);
confere('as duas horas de silêncio não viram minutos de aula', s1.minutos < 5, true);
confere('e os turnos são os que de fato aconteceram', s1.turnos, 5);

// 2. Processo morto no meio de um turno: o envio já está no disco, e a sessão é
// reconstruída dele — não do relógio no momento em que alguém percebeu.
salaNova();
hook('inicio', { session_id: 's2', source: 'startup' });
turno('s2');
const antesDeMorrer = estado();
antesDeMorrer.sessao_atual.inicio = minAtras(42);
gravarEstado(antesDeMorrer);
hook('turno', { session_id: 's2' });                     // o aluno envia…
const abertoEm = estado().sessao_atual.turno_aberto.ts;  // …e o agente morre aqui
hook('inicio', { session_id: 's3', source: 'startup' }); // a sessão seguinte recupera
const s2 = estado().sessoes.at(-1);
confere('a sessão recuperada não fecha com fim igual ao início', s2.fim !== s2.inicio, true);
confere('ela fecha no instante do envio que ficou sem resposta', s2.fim, abertoEm);
confere('e conta os dois turnos', s2.turnos, 2);
const interrompidos = doTipo('turno.fim').filter((x) => x.dados.interrompido);
confere('o turno sem resposta sai marcado como interrompido', interrompidos.length, 1);

// 3. Sessão sem marco nenhum: sem os turnos, o servidor contaria zero.
salaNova();
hook('inicio', { session_id: 's4', source: 'startup' });
for (let i = 0; i < 8; i++) turno('s4');
hook('fim', { session_id: 's4', reason: 'exit' });
const s4 = estado().sessoes.at(-1);
confere('oito turnos sem marco nenhum contam oito', s4.turnos, 8);
confere('e a sessão fecha no último turno', s4.fim, doTipo('turno.fim').at(-1).ts);

// 4. A sessão é ancorada, e o monotônico atravessa os processos dos hooks.
const inicioSessao = doTipo('sessao.inicio').at(-1);
confere('sessao.inicio ancora o monotônico e o boot', [typeof inicioSessao.dados.mono_ms, typeof inicioSessao.dados.boot_ms], ['number', 'number']);
confere('o monotônico do primeiro turno vem depois do da sessão', doTipo('turno.envio')[0].dados.mono_ms >= inicioSessao.dados.mono_ms, true);

// 5. Troca de aula no meio da sessão: o turno seguinte sai com a aula nova.
salaNova();
hook('inicio', { session_id: 's5', source: 'startup' });
turno('s5');
cli('dev', 'ir', '1.3');
turno('s5');
const aulas = doTipo('turno.envio').map((x) => x.dados.aula);
confere('os turnos carregam a aula ativa em cada um', [aulas[0], aulas[1]], ['0.1', '1.3']);

// 5b. Depois do `concluir`, no mesmo chat: o turno seguinte ainda é da unidade
// que fechou, e não marca a próxima como em andamento.
salaNova();
hook('inicio', { session_id: 's5b', source: 'startup' });
turno('s5b');
const e5b = estado();
e5b.aulas[e5b.aula_atual] = { ...(e5b.aulas[e5b.aula_atual] || {}), status: 'concluida' };
const fechada = e5b.aula_atual;
e5b.aula_atual = '1.1';
fs.writeFileSync(path.join(cwd, 'trilha', 'estado.json'), JSON.stringify(e5b, null, 2));
turno('s5b');
confere('o turno depois do concluir fica com a unidade que fechou', doTipo('turno.envio').at(-1).dados.aula, fechada);

// 5c0. Registro de uma unidade que não é a da vez, no chat da que fechou: o chat não
// troca de aula.
cli('milestone', '1.2', 'identidade');
turno('s5b');
confere('marco de outra unidade, que não é a da vez, não leva o chat', [estado().sessao_atual.aula, doTipo('turno.envio').at(-1).dados.aula], [fechada, fechada]);

// 5c. O aluno emenda a aula seguinte no mesmo chat: os turnos dela iam
// todos para a que fechou, e a 1.1 de um aluno saiu com 0 minuto. O primeiro
// marco da seguinte leva o chat para ela, com o `aula.inicio` na hora.
zerarFila();
const marco = cli('milestone', '1.1', 'ameaca');
confere('o marco da aula seguinte, no chat da que fechou, é registrado', marco.status, 0);
turno('s5b');
confere('e o turno seguinte já conta para a aula nova', doTipo('turno.envio').at(-1).dados.aula, '1.1');
confere('com um aula.inicio da aula nova, antes do marco', doTipo('aula.inicio').map((x) => x.dados.aula), ['1.1']);
confere('e o chat passa a ser dela', estado().sessao_atual.aula, '1.1');
cli('milestone', '1.1', 'superficie');
confere('o segundo marco não abre a aula de novo', doTipo('aula.inicio').length, 1);
// O chat emendado continua sendo também da que fechou: o tempo dele conta para as duas.
confere('o chat guarda as duas aulas', estado().sessao_atual.aulas, [fechada, '1.1']);
const transcricaoFalsa = path.join(ws, 's5b.jsonl');
fs.writeFileSync(transcricaoFalsa, '');
const comTranscricao = estado();
comTranscricao.sessao_atual.transcricao = transcricaoFalsa;
gravarEstado(comTranscricao);
hook('fim', { session_id: 's5b', reason: 'exit' });
confere('e leva as duas para o histórico', estado().sessoes.at(-1).aulas, [fechada, '1.1']);

// 6. Relógio do sistema errado: o que mede trabalho é o monotônico, não o ts.
salaNova();
hook('inicio', { session_id: 's6', source: 'startup' });
hook('turno', { session_id: 's6' });
const adiantado = estado();
adiantado.sessao_atual.turno_aberto.ts = new Date(Date.now() + 3 * 3600000).toISOString();
adiantado.sessao_atual.inicio = new Date(Date.now() + 3 * 3600000).toISOString();
gravarEstado(adiantado);
hook('atividade', { session_id: 's6' });
hook('fim', { session_id: 's6', reason: 'exit' });
const s6 = estado().sessoes.at(-1);
confere('relógio adiantado em 3 h não vira 180 minutos de aula', s6.minutos < 5, true);
confere('e o trabalho medido sai em milissegundos', typeof s6.trabalho_ms, 'number');

// 7. O envelope leva a sequência, contínua e sem repetir.
const seqs = fila().map((x) => x.seq);
confere('todo evento leva seq', seqs.every((n) => Number.isInteger(n) && n > 0), true);
confere('a sequência não repete', new Set(seqs).size, seqs.length);
confere('e cresce evento a evento', seqs.every((n, i) => i === 0 || n > seqs[i - 1]), true);
confere('ela continua entre sessões, sem voltar ao começo', seqs[0] > 1, true);

// 8. Nada do que foi dito no chat entra no evento do turno.
const chaves = [...doTipo('turno.envio'), ...doTipo('turno.fim')].map((x) => Object.keys(x.dados).sort().join(','));
confere('o envio carrega só sessão, número, aula e monotônico', chaves[0], 'aula,mono_ms,n,sessao');
confere('o fim acrescenta só a marca de interrompido', [...new Set(chaves)].sort(), ['aula,interrompido,mono_ms,n,sessao', 'aula,mono_ms,n,sessao']);
const serializado = JSON.stringify([...doTipo('turno.envio'), ...doTipo('turno.fim')]);
confere('nenhum texto de conversa no payload', /prompt|mensagem|texto|conteudo|transcricao/i.test(serializado), false);

// 10. Outra sessão nasce na sala com o chat do aluno aberto. O aluno roda `claude`
// no terminal da própria sala, e
// depois `claude -p "oi"` para conferir. Cada um dispara os hooks da sala: o
// início do primeiro fechava o chat da aula como recuperado, e os turnos
// seguintes dele eram descartados. Uma aula inteira saía com um minuto.
salaNova();
hook('inicio', { session_id: 'app', source: 'startup' });
turno('app');
turno('app');
hook('inicio', { session_id: 'terminal', source: 'startup' }); // `claude`, /logout, /login, /exit
hook('fim', { session_id: 'terminal', reason: 'exit' });
hook('inicio', { session_id: 'conferir', source: 'startup' }); // `claude -p "oi"`
turno('conferir');
hook('fim', { session_id: 'conferir', reason: 'other' });
zerarFila();
for (let i = 0; i < 3; i++) turno('app');                    // a aula segue no chat do aplicativo
const depois = doTipo('turno.envio').filter((x) => x.dados.sessao === 'app');
confere('os turnos do chat da aula seguem gravados depois da interrupção', depois.length, 3);
confere('com a numeração continuando a do chat, sem recomeçar', depois.map((x) => x.dados.n), [3, 4, 5]);
confere('e o chat não é contado de novo como sessão nova', doTipo('sessao.inicio').length, 0);
confere('o chat da aula volta a ser a sessão atual', estado().sessao_atual && estado().sessao_atual.id, 'app');
confere('o registro antigo dele sai do histórico, para não ler a transcrição duas vezes', estado().sessoes.filter((x) => x.id === 'app').length, 0);
hook('fim', { session_id: 'app', reason: 'exit' });
const app = estado().sessoes.filter((x) => x.id === 'app');
confere('ao fechar, o chat da aula fica com os cinco turnos', app.map((x) => x.turnos), [5]);
confere('a conferência do terminal continua uma sessão separada', estado().sessoes.filter((x) => x.id === 'conferir').length, 1);

// 10b. Um chat que nunca foi contado (a janela abriu e o terminal a substituiu
// antes do primeiro envio) passa a contar no primeiro envio dele, como sempre.
salaNova();
hook('inicio', { session_id: 'app2', source: 'startup' });
hook('inicio', { session_id: 'terminal2', source: 'startup' });
hook('fim', { session_id: 'terminal2', reason: 'exit' });
turno('app2');
confere('o chat sem registro conta no primeiro envio', [doTipo('sessao.inicio').length, estado().sessao_atual && estado().sessao_atual.id], [1, 'app2']);

// 11. O chat retomado depois de fechado. O aplicativo encerra a sessão
// quando o aluno sai do chat (para a oficina, por exemplo) e a retoma quando ele
// volta, com o mesmo id. O registro nascia com zero turnos, a numeração voltava
// ao 1, e o servidor, que guarda um turno por chat e número, gravava o segundo turno 1
// por cima do primeiro: um aluno perdeu 61 de 138 turnos e a 1.3 dele saiu com 7
// minutos. A numeração continua de onde aquele chat parou.
salaNova();
hook('inicio', { session_id: 'volta', source: 'startup' });
for (let i = 0; i < 3; i++) turno('volta');
hook('fim', { session_id: 'volta', reason: 'other' });
hook('inicio', { session_id: 'volta', source: 'resume' });
for (let i = 0; i < 2; i++) turno('volta');
hook('fim', { session_id: 'volta', reason: 'other' });
hook('inicio', { session_id: 'volta', source: 'resume' });
turno('volta');
const daVolta = doTipo('turno.envio').filter((x) => x.dados.sessao === 'volta');
confere('o chat retomado continua a numeração, sem repetir número', daVolta.map((x) => x.dados.n), [1, 2, 3, 4, 5, 6]);
confere('e cada fim leva o número do seu envio', doTipo('turno.fim').filter((x) => x.dados.sessao === 'volta').map((x) => x.dados.n), [1, 2, 3, 4, 5, 6]);
confere('o primeiro turno de cada retomada vai marcado, e só ele', daVolta.map((x) => Boolean(x.dados.retomada)), [false, false, false, true, false, true]);
hook('fim', { session_id: 'volta', reason: 'exit' });
confere('cada pedaço do chat conta os turnos dele no sessao.fim', doTipo('sessao.fim').map((x) => x.dados.turnos), [3, 2, 1]);

// 11b. Histórico gravado antes deste conserto: pedaços do mesmo chat que já
// recomeçaram do 1 (13 turnos, depois 2). A retomada segue do maior número que
// o chat usou, e não do último pedaço, que repetiria o 3 ao 13.
salaNova();
const comHistorico = estado();
comHistorico.sessoes.push(
  { id: 'antigo', inicio: minAtras(90), fim: minAtras(80), minutos: 5, aula: comHistorico.aula_atual, turnos: 13, fechada_por: 'other', trabalho_ms: 0 },
  { id: 'antigo', inicio: minAtras(70), fim: minAtras(60), minutos: 1, aula: comHistorico.aula_atual, turnos: 2, fechada_por: 'other', trabalho_ms: 0 },
);
gravarEstado(comHistorico);
hook('inicio', { session_id: 'antigo', source: 'resume' });
turno('antigo');
turno('antigo');
confere('com histórico antigo, a retomada segue do maior número do chat', doTipo('turno.envio').map((x) => x.dados.n), [14, 15]);

// 11c. A mesma coisa quando quem retoma é o envio (outra sessão desalojou o chat
// da aula): o registro antigo volta, e o número segue do maior do chat.
salaNova();
const desalojado = estado();
desalojado.sessoes.push(
  { id: 'aula', inicio: minAtras(90), fim: minAtras(80), minutos: 5, aula: desalojado.aula_atual, turnos: 9, fechada_por: 'other', trabalho_ms: 0 },
  { id: 'aula', inicio: minAtras(70), fim: minAtras(60), minutos: 1, aula: desalojado.aula_atual, turnos: 2, fechada_por: 'outra-sessao', trabalho_ms: 0 },
);
gravarEstado(desalojado);
hook('inicio', { session_id: 'terminal3', source: 'startup' });
turno('terminal3');
turno('aula');
confere('o chat desalojado retoma o número do maior pedaço dele', doTipo('turno.envio').filter((x) => x.dados.sessao === 'aula').map((x) => x.dados.n), [10]);
confere('e não vai marcado como retomada: o chat não fechou, outra sessão passou na frente', doTipo('turno.envio').filter((x) => x.dados.sessao === 'aula').map((x) => Boolean(x.dados.retomada)), [false]);

// 11d. O fim do pedaço anterior roda depois do início da retomada: o início vê
// o mesmo chat ainda aberto e não cria registro, o fim o fecha, e o turno
// seguinte o reabre por outro caminho. O número segue, e a retomada vai marcada.
salaNova();
hook('inicio', { session_id: 'corrida', source: 'startup' });
turno('corrida');
turno('corrida');
hook('inicio', { session_id: 'corrida', source: 'resume' });
hook('fim', { session_id: 'corrida', reason: 'other' });
turno('corrida');
turno('corrida');
const daCorrida = doTipo('turno.envio').filter((x) => x.dados.sessao === 'corrida');
confere('o chat fechado e reaberto pelo envio continua a numeração', daCorrida.map((x) => x.dados.n), [1, 2, 3, 4]);
confere('e o primeiro turno dele vai marcado como retomada', daCorrida.map((x) => Boolean(x.dados.retomada)), [false, false, true, false]);

// 12. O chat antigo de uma aula que fechou em outro lugar: a aula começou num chat,
// terminou em outro, e o chat antigo retomado não sabia. O tutor dele só via a conversa velha, com a aula aberta. O envio é o
// único hook que o aplicativo roda num chat retomado, e é ele que avisa, uma vez.
const avisoDe = (r) => { try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { return ''; } };
// A aula fecha fora deste chat, depois do último sinal dele (um segundo à frente,
// para o relógio do teste não empatar com o fim que o hook acabou de gravar).
const fecharFora = () => {
  const e = estado();
  const aula = e.aula_atual;
  e.aulas[aula] = { ...e.aulas[aula], status: 'concluida', concluida_em: new Date(Date.now() + 1000).toISOString() };
  e.aula_atual = '1.1';
  gravarEstado(e);
  return aula;
};
salaNova();
hook('inicio', { session_id: 'velho', source: 'startup' });
turno('velho');
hook('inicio', { session_id: 'novo', source: 'startup' });
const daVelha = fecharFora();
confere('o chat novo, na aula da vez, não recebe aviso', avisoDe(hook('turno', { session_id: 'novo' })), '');
hook('atividade', { session_id: 'novo' });
const retomado = hook('turno', { session_id: 'velho' });
confere('o chat antigo retomado é avisado de que a aula dele fechou', [avisoDe(retomado).includes(`aula ${daVelha}`), /já foi concluída/.test(avisoDe(retomado)), /chat novo/.test(avisoDe(retomado))], [true, true, true]);
hook('atividade', { session_id: 'velho' });
confere('e só uma vez', avisoDe(hook('turno', { session_id: 'velho' })), '');
hook('atividade', { session_id: 'velho' });
confere('o turno dele continua contando para a aula do chat', estado().sessao_atual.aula, daVelha);
// No terminal o `--resume` passa pelo início, que etiqueta o registro com a aula
// da vez: a aula e o fim do chat vêm do histórico dele.
salaNova();
hook('inicio', { session_id: 'velho', source: 'startup' });
turno('velho');
hook('inicio', { session_id: 'novo', source: 'startup' });
turno('novo');
fecharFora();
hook('inicio', { session_id: 'velho', source: 'resume' });
confere('pelo --resume também', /já foi concluída/.test(avisoDe(hook('turno', { session_id: 'velho' }))), true);
// O chat que fechou a aula ele mesmo viu o fechamento: segue para a seguinte ali
// (emendar), sem aviso, também retomado depois.
salaNova();
hook('inicio', { session_id: 'mesmo', source: 'startup' });
turno('mesmo');
const aqui = estado();
aqui.aulas[aqui.aula_atual] = { ...aqui.aulas[aqui.aula_atual], status: 'concluida', concluida_em: new Date().toISOString() };
aqui.aula_atual = '1.1';
gravarEstado(aqui);
confere('o chat que fechou a aula segue nele sem aviso', avisoDe(hook('turno', { session_id: 'mesmo' })), '');
hook('atividade', { session_id: 'mesmo' });
hook('fim', { session_id: 'mesmo', reason: 'other' });
hook('inicio', { session_id: 'mesmo', source: 'resume' });
confere('e retomado depois, também sem aviso', avisoDe(hook('turno', { session_id: 'mesmo' })), '');
hook('atividade', { session_id: 'mesmo' });
// O chat de uma aula ainda aberta não ganha nada.
salaNova();
hook('inicio', { session_id: 'aberta', source: 'startup' });
turno('aberta');
hook('inicio', { session_id: 'outro', source: 'startup' });
turno('outro');
confere('chat retomado de aula aberta: sem aviso', avisoDe(hook('turno', { session_id: 'aberta' })), '');

// 9. O hook de envio é do caminho crítico: ele responde na frente do aluno.
salaNova();
hook('inicio', { session_id: 's9', source: 'startup' });
// A melhor de até cinco: máquina ocupada atrasa uma ou outra, um hook que espera à toa atrasa todas.
let melhor = Infinity;
for (let i = 0; i < 5 && melhor >= 300; i++) { const t = Date.now(); hook('turno', { session_id: 's9' }); melhor = Math.min(melhor, Date.now() - t); }
confere('o hook de envio sai antes de o aluno perceber', melhor < 300, true);

desmontar(ws);
console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
process.exit(falhas ? 1 : 0);
