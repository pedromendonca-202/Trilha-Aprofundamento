'use strict';
const { ESTADO, idDaTrilha } = require('./paths');
const { lerJson, gravarJson, agora, minutosEntre } = require('./util');
const mapa = require('./mapa');
const { existsSync } = require('fs');
const fila = require('./fila');
const acesso = require('./acesso');
const { monoMs, bootMs } = require('./relogio');
const turnos = require('./turnos');
const quiz = require('./quiz');

// Sem sinal de vida por mais que isso, a sessão morreu junto com o terminal.
const MINUTOS_VIVA = 30;

function padrao() {
  return {
    versao: 1,
    criado_em: agora(),
    aluno: { email: null, nome: null, id: null },
    aula_atual: mapa.todas()[0].id,
    aulas: {},          // por id: { status, iniciada_em, concluida_em, milestones: {id: ts}, fluencia, resumo_em, sessoes }
    sessao_atual: null, // { id, inicio, ultima_atividade, aula, aulas?, turnos, n_base, fonte, contada, transcricao, turno_aberto, ultimo_turno_fim, trabalho_ms }
    sessoes: [],        // histórico: { id, inicio, fim, minutos, aula, aulas?, turnos, n_base?, fechada_por, transcricao }
  };
}

function carregar() {
  const e = lerJson(ESTADO, null);
  if (!e) {
    const novo = padrao();
    gravarJson(ESTADO, novo);
    return novo;
  }
  foraDoMapa(e);
  return e;
}

// O mapa lista também o que ainda não foi escrito, e a ementa pode mudar antes disso: se a unidade em que o aluno
// esperava saiu do mapa, a da vez é a primeira por fazer depois da última que ele concluiu. Sem isto todo comando
// falhava com "não existe no mapa", e a sala não abria mais.
function foraDoMapa(e) {
  let lista;
  try { lista = mapa.todas(); } catch { return; }
  if (!lista.length || lista.some((a) => a.id === e.aula_atual)) return;
  const ultima = lista.filter((a) => mapa.concluida(e, a.id)).pop();
  const prox = ultima ? mapa.seguinte(e, ultima.id) : lista[0];
  e.aula_atual = (prox || ultima).id;
  if (e.sessao_atual && !lista.some((a) => a.id === e.sessao_atual.aula)) e.sessao_atual.aula = e.aula_atual;
}

function salvar(e) {
  gravarJson(ESTADO, e);
}

// Garante o registro da aula no estado.
function registroAula(e, idAula) {
  if (!e.aulas[idAula]) {
    e.aulas[idAula] = {
      status: 'nao_iniciada',
      iniciada_em: null,
      concluida_em: null,
      milestones: {},
      fluencia: null,
      sessoes: 0,
    };
  }
  return e.aulas[idAula];
}

// Uma sessão só conta quando o aluno fala. O app desktop dispara SessionStart ao
// montar a janela, e janela aberta e abandonada não é aula: contava sessão, abria
// a aula e enfileirava sozinha. O início só cria o registro; contar, abrir a aula
// e enfileirar acontece no primeiro turno, e é dali que a aula começa a valer.
function contarSessao(e) {
  const s = e.sessao_atual;
  // Só quem nasceu com o campo espera ser contado aqui. Sessão sem `contada`
  // já foi contada no início: não se conta de novo.
  if (!s || s.contada !== false) return false;
  s.contada = true;
  s.inicio = agora();
  const reg = registroAula(e, s.aula);
  reg.sessoes = (reg.sessoes || 0) + 1;
  abrirAula(e, s.aula);
  // mono_ms e boot_ms ancoram o relógio monotônico dos turnos: o servidor liga a
  // contagem monotônica ao horário real desta sessão, e vê pelo boot se a máquina
  // reiniciou entre dois trechos (o monotônico recomeça do zero).
  fila.enfileirar('sessao.inicio', { fonte: s.fonte || 'startup', aula: s.aula, mono_ms: monoMs(), boot_ms: bootMs() }, e);
  return true;
}

// A aula começa a valer aqui, com o `aula.inicio` na fila. Sala fechada não abre
// aula: a conversa em que o aluno ainda está colando o token não é o começo da
// aula, e o `aula.inicio` sairia com a hora errada. Chamado no primeiro turno da
// sessão e, se a sessão já contava quando a sala abriu, pelo `conectar` — senão
// a aula dada no mesmo chat do token abria pelo primeiro milestone, sem evento.
function abrirAula(e, idAula) {
  const reg = registroAula(e, idAula);
  const a = mapa.aula(idAula);
  if (reg.status !== 'nao_iniciada' || !mapa.escrita(a) || !acesso.conectado(e)) return false;
  reg.status = 'em_andamento';
  reg.iniciada_em = agora();
  fila.enfileirar('aula.inicio', { aula: a.id }, e);
  return true;
}

// O aluno emendou outra aula no mesmo chat, depois do `concluir` (19/10). Os
// turnos depois do `concluir` ficam com a unidade que fechou (é o "obrigado"),
// e quem seguia direto para a aula nova tinha ela inteira contada para a
// anterior: uma 1.1 saiu com 0 minuto. O primeiro registro da aula nova neste
// chat (marco, quiz) leva o chat para ela, como um chat novo levaria. Só a aula
// da vez. Devolve se trocou.
function emendar(e, idAula) {
  const s = e.sessao_atual;
  if (!s || !s.contada || !s.aula || s.aula === idAula || idAula !== e.aula_atual) return false;
  if (((e.aulas || {})[s.aula] || {}).status !== 'concluida') return false;
  // O chat continua sendo também da que fechou: o tempo dele conta para as duas.
  s.aulas = [...new Set([...(s.aulas || [s.aula]), idAula])];
  s.aula = idAula;
  const reg = registroAula(e, idAula);
  reg.sessoes = (reg.sessoes || 0) + 1;
  abrirAula(e, idAula);
  return true;
}

// A unidade atual concluída, com outra depois dela, é material que chegou depois
// (o `concluir` da última unidade não tinha para onde avançar, e a atualização
// trouxe o módulo novo). Sem isto o resumo voltava a apresentar a unidade fechada
// como a da vez, e nenhum comando do tutor saía dela. Devolve se mudou.
function avancarSeConcluida(e) {
  const reg = (e.aulas || {})[e.aula_atual];
  if (!reg || reg.status !== 'concluida') return false;
  let prox;
  try { prox = mapa.seguinte(e, e.aula_atual); } catch { prox = null; }
  if (!prox) return false;
  e.aula_atual = prox.id;
  return true;
}

// Quando a sessão acabou de verdade. Silêncio longo é terminal esquecido aberto,
// não aula: passado o limite, ela fecha na última atividade. Sem isso uma P0 de
// duas horas fecha com 710 minutos.
function fimEfetivo(s) {
  const ultima = s.ultima_atividade || s.inicio;
  return minutosEntre(ultima, agora()) > MINUTOS_VIVA ? ultima : agora();
}

function localizarTranscricao(s) {
  return s.transcricao && existsSync(s.transcricao) ? s.transcricao : null;
}

// Fecha a sessão aberta. Sessão que nunca teve turno some sem deixar rastro: ela
// não chegou a ser contada, e um sessao.fim sem sessao.inicio é ruído no servidor.
function fecharSessao(e, fimIso, motivo) {
  const s = e.sessao_atual;
  if (!s) return null;
  if (s.contada === false) { e.sessao_atual = null; return null; }
  // Com turnos medidos, o fim é o último turno e os minutos são a soma do
  // trabalho, sem a espera entre um turno e outro: é o que impede uma sessão de
  // doze horas com vinte turnos de virar 733 minutos de aula, e uma sessão
  // recuperada de fechar com o fim igual ao início. Os dois vêm do estado, que
  // sobrevive ao envio da fila. Sem turnos medidos (harness antigo), vale o
  // relógio, como antes.
  // O sinal mais novo dos dois: numa sessão recuperada, o último que se observou
  // pode ser o envio que ficou sem resposta, e não o fim do turno anterior.
  const sinais = [s.ultimo_turno_fim, s.ultima_atividade].filter(Boolean).sort();
  const fim = s.turnos ? (sinais[sinais.length - 1] || fimIso) : fimIso;
  const registro = {
    id: s.id,
    inicio: s.inicio,
    fim,
    minutos: s.trabalho_ms ? Math.round(s.trabalho_ms / 60000) : Math.max(0, minutosEntre(s.inicio, fim)),
    aula: s.aula,
    turnos: s.turnos || 0,
    fechada_por: motivo,
    // O bruto, em milissegundos, para o servidor não depender do arredondamento.
    trabalho_ms: s.trabalho_ms || 0,
  };
  // O caminho da transcrição fica na máquina e não sobe: ele carrega o nome de
  // usuário do aluno, e o site não tem o que fazer com ele.
  e.sessoes.push({ ...registro, transcricao: localizarTranscricao(s), ...(s.n_base ? { n_base: s.n_base } : {}), ...(s.aulas ? { aulas: s.aulas } : {}) });
  fila.enfileirar('sessao.fim', registro, e);
  e.sessao_atual = null;
  return registro;
}

// Outra sessão nasceu na sala com o chat da aula aberto: o `claude` que o aluno
// roda no terminal da própria sala, ou o `claude -p "oi"` de conferir. O início
// dela fechava o chat da aula como recuperado, e os turnos seguintes dele eram
// descartados: uma aula inteira saía com um minuto. Quem manda mensagem é o chat
// que está acontecendo, então ele volta a ser a sessão atual e a outra fecha. Se
// ele já tinha sido contado, retoma o registro dele (início, turnos, trabalho),
// sem `sessao.inicio` de novo e sem duplicar o histórico.
// Devolve se trocou.
function retomarSessao(e, entrada) {
  const id = entrada.session_id;
  const s = e.sessao_atual;
  if (!id || (s && (!s.id || s.id === id))) return false;
  if (s) {
    turnos.fechar(e, { interrompido: true, tarde: true });
    fecharSessao(e, s.ultima_atividade || s.inicio, 'outra-sessao');
  }
  // Antes de tirar o registro do histórico: o número segue do maior que o chat
  // usou, que pode ser de um pedaço anterior a este (turnos.ultimoNumero).
  const ultimo = turnos.ultimoNumero(e, id);
  const i = (e.sessoes || []).map((x) => x.id).lastIndexOf(id);
  const antiga = i >= 0 ? e.sessoes.splice(i, 1)[0] : null;
  const jaContados = antiga ? antiga.turnos || 0 : 0;
  e.sessao_atual = {
    id,
    inicio: antiga ? antiga.inicio : agora(),
    ultima_atividade: agora(),
    aula: antiga ? antiga.aula : e.aula_atual,
    turnos: jaContados,
    n_base: ultimo - jaContados,
    // O chat tinha fechado de verdade (o fim dele rodou depois do início da
    // retomada), e não só cedido a vez a outra sessão: o turno é uma retomada.
    retomada_pendente: Boolean(antiga) && !['recuperada', 'outra-sessao'].includes(antiga.fechada_por),
    fonte: 'retomada',
    contada: Boolean(antiga),
    transcricao: entrada.transcript_path || (antiga && antiga.transcricao) || null,
    turno_aberto: null,
    ultimo_turno_fim: antiga ? antiga.fim : null,
    trabalho_ms: antiga ? antiga.trabalho_ms || 0 : 0,
    ...(antiga && antiga.aulas ? { aulas: antiga.aulas } : {}),
  };
  return true;
}

// A aula de um chat retomado quando ela fechou depois do último sinal dele, em outro chat (ou no celular, pelo conector
// do site), e o tutor deste chat ainda não foi avisado. Só chat retomado, ou o mesmo chat voltando de uma pausa
// (`pausaDesde`, o último sinal dele antes dela): o que fecha a aula e segue para a seguinte no mesmo chat (`emendar`)
// viu o fechamento. O registro que o envio retoma traz a aula e o fim do chat; o que o início cria num `--resume` leva a
// aula da vez, e os dois vêm do último pedaço dele no histórico. O hook de envio marca `aviso_fechada` ao avisar, e o
// texto é o `avisoAulaFechada` do resumo.
function aulaFechadaDoChat(e, { pausaDesde = null } = {}) {
  const s = e.sessao_atual;
  const retomado = Boolean(s) && (s.fonte === 'retomada' || s.fonte === 'resume');
  if (!s || (!retomado && !pausaDesde)) return null;
  const antes = s.fonte === 'resume' ? (e.sessoes || []).filter((x) => x.id === s.id).pop() : null;
  const aula = antes ? antes.aula : s.aula;
  const desde = antes ? antes.fim : retomado ? s.ultimo_turno_fim : pausaDesde;
  const reg = aula && e.aulas ? e.aulas[aula] : null;
  if (!reg || reg.status !== 'concluida' || aula === e.aula_atual || s.aviso_fechada === aula) return null;
  if (!desde || !reg.concluida_em || reg.concluida_em <= desde) return null;
  return aula;
}

// O progresso também mora no site, que o devolve no GET /estado. Uma sala sem estado (a sessão na nuvem, a máquina
// nova) ou atrás do site (a aula fechou em outra máquina) se reconstrói daqui, para o aluno não recomeçar do zero.
// Só soma: o que o site traz e a sala não tem entra; o que a sala já tem fica, porque pode ser o que ainda está na
// fila, a caminho do site. Nada volta para a fila: o site já tem. O /estado de outra trilha não entra.
// A unidade da vez sai do progresso, por id: a primeira não concluída depois da última concluída, na ordem do mapa,
// e só anda para a frente. Devolve se mudou alguma coisa.
const ORDEM = { nao_iniciada: 0, em_andamento: 1, concluida: 2 };
const data = (v) => (typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : null);
const objeto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

function restaurar(e, remoto) {
  if (!objeto(remoto) || remoto.trilha !== idDaTrilha()) return false;
  const aulas = objeto(remoto.aulas) || {};
  const quizzes = objeto(remoto.quizzes) || {};
  let mudou = false;
  for (const a of mapa.todas()) {
    const r = objeto(aulas[a.id]) || {};
    const rq = a.tipo === 'quiz' ? objeto(quizzes[a.id]) : null;
    if (!objeto(aulas[a.id]) && !rq) continue;
    const antes = JSON.stringify(e.aulas[a.id] || null);
    const reg = registroAula(e, a.id);
    if ((ORDEM[r.status] || 0) > (ORDEM[reg.status] || 0)) reg.status = r.status;
    if (reg.status !== 'nao_iniciada' && !reg.iniciada_em) reg.iniciada_em = data(r.iniciada_em);
    if (reg.status === 'concluida' && !reg.concluida_em) reg.concluida_em = data(r.concluida_em);
    const marcos = objeto(r.marcos) || {};
    for (const m of a.milestones || []) if (!reg.milestones[m.id] && data(marcos[m.id])) reg.milestones[m.id] = marcos[m.id];
    // A fluência vem como o site a guarda: { passou, tentativas }, ou só se passou.
    if (a.fluencia && !reg.fluencia && r.fluencia != null && r.fluencia !== false) {
      const f = objeto(r.fluencia) || { passou: r.fluencia === true };
      const n = Number.isInteger(f.tentativas) && f.tentativas > 0 ? f.tentativas : 1;
      reg.fluencia = { passou: Boolean(f.passou), tentativas: n, registrada_em: data(f.registrada_em) };
    }
    if (!reg.resumo_em && r.resumida) reg.resumo_em = data(r.resumida) || reg.concluida_em || agora();
    if (rq) {
      // As respostas vêm só com a letra: o certo ou errado sai do banco desta sala.
      let banco = null;
      try { banco = quiz.carregar(a.id); } catch { /* sem banco: fica sem a correção */ }
      const q = quiz.registro(reg);
      for (const [n, letra] of Object.entries(objeto(rq.respostas) || {})) {
        if (q.respostas[n] || !quiz.LETRAS.includes(letra)) continue;
        const questao = banco ? banco.questoes.find((x) => String(x.n) === String(n)) : null;
        q.respostas[n] = { alternativa: letra, correta: questao ? questao.gabarito === letra : null, ts: reg.iniciada_em || agora() };
      }
      if (Object.keys(q.respostas).length) {
        if (reg.status === 'nao_iniciada') { reg.status = 'em_andamento'; reg.iniciada_em = reg.iniciada_em || agora(); }
        // Já começado e, se for o caso, já completo no site: o quiz.inicio e o quiz.completo não saem de novo.
        q.iniciado_em = q.iniciado_em || reg.iniciada_em;
        if (rq.completo === true && !q.completo_em) q.completo_em = agora();
      }
    }
    if (JSON.stringify(reg) !== antes) mudou = true;
  }
  const lista = mapa.todas();
  const pos = (id) => lista.findIndex((x) => x.id === id);
  let ultima = -1;
  lista.forEach((x, i) => { if (mapa.concluida(e, x.id)) ultima = i; });
  if (ultima >= 0) {
    const alvo = lista.slice(ultima + 1).find((x) => !mapa.concluida(e, x.id)) || lista[ultima];
    if (pos(e.aula_atual) < pos(alvo.id)) { e.aula_atual = alvo.id; mudou = true; }
  }
  if (mudou) e.restaurado_em = agora();
  return mudou;
}

// Pede o /estado ao site e soma ao estado local. Sala com o token recusado não pergunta: só um `conectar` reabre.
async function restaurarDoServidor(e, { timeoutMs = 2500 } = {}) {
  if (e.acesso && e.acesso.recusado_em) return false;
  return restaurar(e, await acesso.estadoRemoto(timeoutMs));
}

module.exports = { carregar, salvar, registroAula, padrao, contarSessao, abrirAula, emendar, fecharSessao, retomarSessao, aulaFechadaDoChat, fimEfetivo, avancarSeConcluida, restaurar, restaurarDoServidor, MINUTOS_VIVA };
