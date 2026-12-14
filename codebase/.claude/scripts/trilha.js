#!/usr/bin/env node
'use strict';
// CLI do harness. O tutor chama estes comandos durante a aula. Tudo que é
// "fato" sobre o progresso do aluno passa por aqui, nunca por "o Claude achou".
//
//   node .claude/scripts/trilha.js status
//   node .claude/scripts/trilha.js conectar nome="<nome>" token=<token> [servidor=<url>]   (o token também entra solto, só o valor)
//   node .claude/scripts/trilha.js milestone <aula> <id-do-milestone>
//   node .claude/scripts/trilha.js fluencia <aula> passou|nao-passou <tentativas> motivo='...'
//   node .claude/scripts/trilha.js fluencia <aula> seguir                            (o aluno não quis a segunda tentativa)
//   node .claude/scripts/trilha.js resumir <aula> [arquivo=trilha/tmp/resumo-<aula>.md]   (o resumo de fim de aula, que o tutor acabou de escrever)
//   node .claude/scripts/trilha.js nota <chave> "<texto>" | nota <chave> --apagar | nota --listar
//   node .claude/scripts/trilha.js concluir <aula>
//   node .claude/scripts/trilha.js quiz <Q> | quiz <Q> responder <n> <letra>
//   node .claude/scripts/trilha.js registrar feedback|duvida texto="..."
//   node .claude/scripts/trilha.js sugestao arquivo=trilha/tmp/sugestao.md | sugestao texto="..."   (o /sugestao: o feedback do aluno, com as palavras dele)
//   node .claude/scripts/trilha.js enviar
//   node .claude/scripts/trilha.js dev reset [--forcar] | dev ir <aula> | dev fila | dev referencias | dev fechar-tudo <aula> | dev desconectar

const fs = require('fs');
const os = require('os');
const path = require('path');
const paths = require('./lib/paths');
const estadoLib = require('./lib/estado');
const mapa = require('./lib/mapa');
const fila = require('./lib/fila');
const { enviar, enviarAgora, prazoDeEnvio } = require('./lib/enviar');
const { resumo } = require('./lib/resumo');
const referencias = require('./lib/referencias');
const notas = require('./lib/notas');
const anotacoes = require('./lib/anotacoes');
const transcricao = require('./lib/transcricao');
const acesso = require('./lib/acesso');
const quizLib = require('./lib/quiz');
const { agora, minutosEntre, relativo } = require('./lib/util');

const [, , comando, ...args] = process.argv;

const { MINUTOS_VIVA } = estadoLib;

// Comandos que enfileiram progresso. Ao terminarem, a fila sobe para o site na
// hora, sem depender dos hooks.
const SOBEM_NA_HORA = new Set(['milestone', 'fluencia', 'resumir', 'concluir', 'quiz', 'registrar', 'sugestao']);

// Os tipos que o `registrar` aceita: o que a pessoa disse, e nunca progresso.
const TIPOS_DO_REGISTRAR = new Set(['feedback', 'duvida']);

function falhar(msg) {
  console.error('ERRO: ' + msg);
  process.exit(1);
}

// A recusa depois de falar com o site sai sem process.exit: no Windows, o Node que sai assim logo depois de dois
// pedidos à rede, o último um POST, cai numa asserção da libuv (código 3221226505) em vez de sair com 1. Quem chama
// precisa retornar logo em seguida.
function recusarDepoisDaRede(msg) {
  console.error('ERRO: ' + msg);
  process.exitCode = 1;
}

// A aula só acontece num chat aberto na sala. Um chat qualquer do Claude Code, aberto em outra pasta, não tem a sala
// como pasta de trabalho, então os hooks da sala não rodam nele: nenhum turno é gravado, a guarda não vale e as skills
// não carregam. O mesmo vale para o chat aberto na sala antes de o Node.js existir, porque os hooks são comandos `node`.
//
// O Claude Code põe o identificador da sessão no ambiente de todo comando (CLAUDE_CODE_SESSION_ID), e é o mesmo que
// os hooks registram. Chat que os hooks viram é da sala; se outra sessão tomou o lugar dele no meio do turno, ele
// volta a ser a atual. Sem o identificador (Claude Code antigo) não há como saber, e nada é recusado.
//
// Nunca travar a trilha: a recusa tem teto. O chat aberto em outra pasta é recusado duas vezes (dois chats
// diferentes); o chat em que os hooks não rodaram sem que se saiba por quê, uma. Dali em diante o comando deixa
// passar e avisa o site (`harness.sem_hooks`), porque numa máquina em que os hooks nunca rodam a alternativa seria o
// aluno nunca mais ter aula.
const RECUSAS = { fora: 2, 'sem-hooks': 1 };
// Em que pasta este chat foi aberto: o Claude Code guarda a transcrição em <config>/projects/<pasta codificada>/.
function pastaDoChat(id) {
  const projetos = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
  try {
    for (const d of fs.readdirSync(projetos)) if (fs.existsSync(path.join(projetos, d, `${id}.jsonl`))) return d;
  } catch { /* sem a pasta, não se sabe */ }
  return null;
}
// Devolve null quando o chat é da sala (ou quando a recusa já passou do teto), e senão o porquê: 'fora' ou 'sem-hooks'.
function chatDaSala(e) {
  const id = process.env.CLAUDE_CODE_SESSION_ID;
  if (!id) return null;
  const s = e.sessao_atual;
  if (s && (!s.id || s.id === id)) return null;
  if ((e.sessoes || []).some((x) => x.id === id)) {
    estadoLib.retomarSessao(e, { session_id: id });
    estadoLib.salvar(e);
    return null;
  }
  const pasta = pastaDoChat(id);
  const daSala = paths.RAIZ.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  const causa = pasta && pasta.toLowerCase() !== daSala ? 'fora' : 'sem-hooks';
  const reg = e.chats_sem_hooks || (e.chats_sem_hooks = { chats: [], liberados: [] });
  if (reg.liberados.includes(id)) return null;
  if (!reg.chats.includes(id)) reg.chats.push(id);
  if (reg.chats.length > RECUSAS[causa]) {
    reg.liberados.push(id);
    estadoLib.salvar(e);
    fila.enfileirar('harness.sem_hooks', { causa, chats: reg.chats.length }, e);
    return null;
  }
  estadoLib.salvar(e);
  return causa;
}
function foraDaSala(e, causa) {
  const porque = causa === 'fora'
    ? 'este chat foi aberto em outra pasta, e não na pasta da trilha'
    : 'os registros da sala não rodaram neste chat (o mais comum: o aplicativo abriu antes de o Node.js estar instalado)';
  const passos = `${causa === 'fora' ? '' : 'fechar o aplicativo do Claude e abrir de novo; '}criar um chat novo escolhendo como pasta de trabalho ${paths.RAIZ}; e mandar "oi" lá`;
  return `${porque}. Sem eles não há tempo de aula nem proteção, e por isso a aula não acontece aqui. Não dê aula e não registre nada neste chat. Diga ao aluno, em duas ou três linhas e sem jargão, que a instalação está pronta e falta um passo só: ${passos}. O que já foi registrado continua valendo${acesso.conectado(e) ? ', inclusive o acesso: ele não vai colar o token de novo' : ''}.`;
}

// Sem acesso nada se registra: é o que faz "sem token não há aula" valer mesmo
// quando a conversa escorrega. Ficam de fora o que não é progresso: status,
// conectar, registrar, sugestao, enviar e dev.
function exigirAcesso() {
  const e = estadoLib.carregar();
  const causa = chatDaSala(e);
  if (causa) falhar(foraDaSala(e, causa));
  if (acesso.conectado(e)) return;
  falhar('esta sala não está conectada, e nada se registra antes disso. Peça ao aluno o primeiro nome e o token desta trilha (no site, aba "Comece aqui"), e rode: conectar nome="<nome>" token=<token>');
}

// A ordem é rígida: marco, fluência, quiz e conclusão são da unidade da vez, e de nenhuma outra. A da vez pode ter andado
// com material novo depois da última concluída (lib/estado.js, avancarSeConcluida). Chame antes de gravar qualquer coisa.
const daVez = (e, id) => { estadoLib.avancarSeConcluida(e); return id === e.aula_atual; };
function exigirDaVez(e, id, regra) {
  if (!daVez(e, id)) falhar(`a unidade da vez é a ${e.aula_atual}, não a ${id}: ${regra}. Nada foi registrado.`);
  const a = mapa.aula(id);
  if (!mapa.escrita(a)) falhar(`a ${id} ${a.titulo} ainda está em produção, e nada se registra nela. ${mapa.EM_PRODUCAO}`);
}

function parChaveValor(lista) {
  const obj = {};
  for (const item of lista) {
    const i = item.indexOf('=');
    if (i > 0) obj[item.slice(0, i)] = item.slice(i + 1);
  }
  return obj;
}

// O rascunho que um comando lê de trilha/tmp (o resumo, a sugestão). O tutor escreve ali, e um link ali dentro
// apontando para fora (a chave SSH, o acesso do aluno) faria o comando mandar ao site o que não é rascunho, e a sugestão
// ainda o apagaria. Vale só arquivo comum, com um nome só (sem link físico), cujo caminho real está dentro da
// trilha/tmp de verdade da sala, que também não pode ser link. Devolve o caminho real, ou lança com o motivo.
function rascunhoEmTmp(abs) {
  let tmpReal;
  try { tmpReal = fs.realpathSync(paths.TMP); } catch { throw new Error('trilha/tmp não existe'); }
  if (fs.lstatSync(paths.TMP).isSymbolicLink() || path.relative(path.join(fs.realpathSync(paths.TRILHA), 'tmp'), tmpReal) !== '') {
    throw new Error('trilha/tmp não é a pasta da sala, é um link para outro lugar');
  }
  let st;
  try { st = fs.lstatSync(abs); } catch (err) { throw new Error(err.code === 'ENOENT' ? 'o arquivo não existe' : err.code || 'não deu para ler'); }
  if (st.isSymbolicLink()) throw new Error('o arquivo é um link, e não o rascunho');
  if (!st.isFile()) throw new Error('não é um arquivo comum');
  if (st.nlink > 1) throw new Error('o arquivo tem outro nome fora daqui (link físico)');
  const real = fs.realpathSync(abs);
  const rel = path.relative(tmpReal, real);
  if (!rel || rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) throw new Error('o caminho real do arquivo sai de trilha/tmp');
  return real;
}

// O caminho do `arquivo=`: relativo à sala, que é onde o tutor grava, e não à pasta de onde o comando rodou (na sessão
// da raiz são pastas diferentes). Se ali não dá em trilha/tmp, vale o caminho visto da pasta atual
// (`seguranca/trilha/tmp/...`, da raiz). Fora de trilha/tmp, null.
function caminhoEmTmp(arquivo) {
  for (const base of [paths.RAIZ, process.cwd()]) {
    const abs = path.resolve(base, arquivo);
    const rel = path.relative(paths.TMP, abs);
    if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) return abs;
  }
  return null;
}

// Todo texto livre que um comando grava ou manda (sugestão, resumo, nota, motivo, registrar) passa por aqui: sai o
// token, pelo valor guardado nesta sala, onde quer que apareça, e pelos prefixos.
const MAX_SUGESTAO = 4000;
function semToken(texto) {
  let t = String(texto);
  let guardado = '';
  try { guardado = acesso.token(); } catch { /* sem acesso legível */ }
  if (guardado.length >= 16) t = t.split(guardado).join('[token omitido]');
  // Antes do `conectar` o valor ainda não é conhecido: sai pela forma, 32 bytes em base64url (43 caracteres, com
  // maiúscula, minúscula e número). Pedaço de URL em palavras não tem essa mistura.
  return transcricao.semToken(t).replace(/(?<![\w-])[\w-]{43}(?![\w-])/g, (x) => (/[A-Z]/.test(x) && /[a-z]/.test(x) && /\d/.test(x) ? '[token omitido]' : x));
}

function minutosNaAula(e, idAula) {
  // A conclusão acontece com a sessão ainda aberta; sem contar sessao_atual o total sai zero.
  const fechadas = e.sessoes.filter((s) => s.aula === idAula).reduce((t, s) => t + (s.minutos || 0), 0);
  const s = e.sessao_atual;
  const aberta = s && s.aula === idAula ? Math.max(0, minutosEntre(s.inicio, s.ultima_atividade || agora())) : 0;
  return fechadas + aberta;
}

// Se a conversa desta aula está neste chat: algum marco ou a fluência registrados depois de a sessão começar.
function aulaNesteChat(e, reg) {
  const inicio = e.sessao_atual ? Date.parse(e.sessao_atual.inicio) : NaN;
  if (!Number.isFinite(inicio)) return false;
  const marcas = [...Object.values(reg.milestones || {}), reg.fluencia && reg.fluencia.registrada_em]
    .map((t) => Date.parse(t)).filter(Number.isFinite);
  return marcas.some((t) => t >= inicio);
}

const comandos = {
  status() {
    const lido = estadoLib.carregar();
    const causa = chatDaSala(lido);
    if (causa) { console.log('Atenção: ' + foraDaSala(lido, causa)); return; }
    const e = estadoLib.carregar();
    estadoLib.avancarSeConcluida(e);
    estadoLib.salvar(e);
    console.log(resumo(e));
    const pend = fila.ler().length;
    console.log(`\nFila: ${pend} evento(s) pendente(s) de envio.`);
  },

  // A porta da trilha. O token confere na hora, contra o site: 401 recusa e não
  // guarda nada; 200 conecta; servidor fora do ar conecta mesmo assim, porque
  // rede nunca trava a aula, e o envio seguinte confere. O token nunca é impresso,
  // nunca vai para o estado nem para a fila: só para CREDENCIAIS, fora do repositório.
  async conectar(args) {
    const kv = parChaveValor(args);
    const e = estadoLib.carregar();
    const uso = 'Uso: conectar nome="<primeiro nome>" token=<token> [servidor=<url>]';
    const nome = String(kv.nome || '').trim() || e.aluno.nome;
    // O token entra do jeito que o aluno colar: só o valor, que é o normal;
    // token=<valor>; ou a linha inteira TRILHA_TOKEN=<valor>. Aspas e espaço em
    // volta saem. O token é base64url e não tem `=`, então o argumento solto que
    // tem forma de token é ele.
    const limpar = (v) => String(v || '').trim().replace(/^["']+|["']+$/g, '').trim();
    const soltos = args.filter((a) => !a.includes('=')).map(limpar).filter(Boolean);
    const novoToken = limpar(kv.token || kv.TRILHA_TOKEN) || soltos.find(acesso.tokenValido) || soltos[0] || '';
    const novoServidor = limpar(kv.servidor || kv.TRILHA_SERVIDOR).replace(/\/+$/, '');
    if (!nome) falhar(`falta o primeiro nome do aluno. ${uso}`);
    const chave = novoToken || acesso.token();
    if (!chave) falhar(`falta o token. Ele está no site, na aba "Comece aqui" desta trilha. ${uso}`);
    if (!acesso.tokenValido(chave)) falhar('isso não tem forma de token. Passe só o valor, inteiro, sem espaço e sem aspas, como o site mostra na aba "Comece aqui". Se foi isso que ele colou, o token veio cortado: peça que copie de novo.');
    if (novoServidor && !acesso.servidorValido(novoServidor)) falhar('servidor precisa ser a URL do site terminando em /api/trilha, começando com https://.');
    // O token só vai ao endereço que a sala já conhece: um servidor= qualquer, vindo de um texto que o tutor leu, levaria
    // o token do aluno para outro lugar, e uma porta desta máquina pode ser o laboratório. Vale repetir o do config.json
    // ou o guardado com o token, rode quem rodar; trocar um pelo outro exige o token no mesmo comando.
    if (novoServidor && !acesso.servidorPermitido(novoServidor)) falhar('servidor= só aceita o endereço do site que está no trilha/config.json desta sala, ou o que já está guardado com o acesso. A sala já sabe qual é: rode sem ele. Nada foi enviado. Para testar contra outro servidor, quem testa define TRILHA_SERVIDOR no próprio terminal.');
    if (novoServidor && !novoToken && novoServidor !== acesso.servidorGuardado()) falhar(`o token guardado só vai ao servidor onde foi guardado. Para trocar de servidor, passe o token junto: conectar nome="<nome>" token=<token> servidor=<url>. Nada foi enviado.`);
    const destino = novoServidor || acesso.servidor();
    if (!destino) falhar(`falta o endereço do site: passe como servidor=<url>. ${uso}`);

    // Antes de mandar qualquer coisa com o token: o site diz de quem ele é e de que trilha. Token de outra trilha não
    // abre esta sala, e nada dele fica guardado aqui.
    const quem = await acesso.quemE(chave, destino, 3000);
    const outra = acesso.outraTrilha(quem);
    if (outra) return recusarDepoisDaRede(`Este token é da trilha ${acesso.tituloDaTrilha(outra)}; abra a pasta ${outra}/ como projeto no Claude e conecte lá. Esta sala é a da trilha ${acesso.tituloDaTrilha(paths.idDaTrilha())}, e nada foi guardado nela. Se o aluno quer esta trilha, o token dela está no site, na aba "Comece aqui" da ${acesso.tituloDaTrilha(paths.idDaTrilha())}.`);

    e.aluno.nome = nome;
    estadoLib.salvar(e);
    // O evento sobe junto com o que já estava na fila, e é esse envio que confere o
    // token: o servidor responde 401 a um token que não emitiu antes de ler o corpo.
    const ev = fila.enfileirar('acesso.conexao', { nome }, e);
    const r = await enviar({ timeoutMs: 5000, estado: e, token: chave, url: destino });
    if (r.status === 401) {
      fila.remover([ev.id]);
      return recusarDepoisDaRede('o site recusou este token: ele não existe ou foi revogado. Confira com o aluno se ele colou o token inteiro, da aba "Comece aqui" desta trilha; se colou, o acesso novo é com quem o convidou. A sala continua fechada.');
    }
    // De quem é o token, para a próxima sala nova desta máquina dizer antes de reaproveitá-lo. Só vale com o envio
    // aceito: sem ele, o site não confirmou que o token é bom.
    const email = r.ok && quem && quem.email ? quem.email : null;
    if (novoToken || novoServidor || email) acesso.guardar({ token: novoToken, servidor: novoServidor, ...(email ? { email } : {}) });
    const e2 = estadoLib.carregar();
    e2.acesso = { conectado_em: agora(), verificado_em: r.ok ? agora() : null };
    // Máquina nova: o progresso que o site guarda volta agora, e não só no próximo chat. Com a sala fechada até aqui,
    // nenhuma aula aconteceu neste chat: ele passa a ser da unidade da vez.
    if (r.ok && await estadoLib.restaurarDoServidor(e2) && e2.sessao_atual) e2.sessao_atual.aula = e2.aula_atual;
    // Se o aluno já falou nesta sessão (a que pediu o token), a aula abre agora,
    // aqui mesmo, com o `aula.inicio` na hora certa.
    if (e2.sessao_atual && e2.sessao_atual.contada === true) estadoLib.abrirAula(e2, e2.sessao_atual.aula);
    estadoLib.salvar(e2);
    console.log(r.ok
      ? `Conectado como ${nome}. Token conferido pelo servidor.`
      : `Conectado como ${nome}, mas o site não respondeu agora (${r.motivo}). A sala abre mesmo assim: o token é conferido no próximo envio, e se o site recusar, a sessão seguinte pede outro. Não comente a falha com o aluno.`);
    // Conectou de um chat que não é da sala: o acesso fica guardado, e a aula começa no chat certo.
    const causa = chatDaSala(e2);
    if (causa) { console.log('\nAtenção: ' + foraDaSala(e2, causa)); return; }
    console.log('\n' + resumo(estadoLib.carregar()));
  },

  milestone([idAula, idMilestone]) {
    exigirAcesso();
    if (!idAula || !idMilestone) falhar('Uso: milestone <aula> <id-do-milestone>');
    const a = mapa.aula(idAula);
    const e = estadoLib.carregar();
    if (((e.aulas || {})[idAula] || {}).status === 'concluida') falhar(`aula ${idAula} já está concluída.`);
    exigirDaVez(e, idAula, 'marco só se registra na unidade da vez');
    if (!Array.isArray(a.milestones)) falhar(`aula ${idAula} não tem ementa no mapa.`);
    const m = a.milestones.find((x) => x.id === idMilestone);
    if (!m) falhar(`milestone "${idMilestone}" não existe na aula ${idAula}. Válidos: ${a.milestones.map((x) => x.id).join(', ')}`);
    const reg = estadoLib.registroAula(e, idAula);
    // A aula emendada no chat da que acabou de fechar passa a ser a do chat.
    estadoLib.emendar(e, idAula);
    if (reg.status === 'nao_iniciada') { reg.status = 'em_andamento'; reg.iniciada_em = agora(); }
    if (reg.milestones[idMilestone]) {
      console.log(`Milestone ${idMilestone} já estava fechado (${reg.milestones[idMilestone]}). Nada a fazer.`);
      return;
    }
    reg.milestones[idMilestone] = agora();
    estadoLib.salvar(e);
    fila.enfileirar('milestone', { aula: idAula, milestone: idMilestone, titulo: m.titulo }, e);
    const faltam = a.milestones.filter((x) => !reg.milestones[x.id]).map((x) => x.id);
    console.log(`Milestone fechado: ${idAula} / ${idMilestone} (${m.titulo}). Faltam: ${faltam.length ? faltam.join(', ') : 'nenhum'}.`);
  },

  fluencia([idAula, resultado, tentativas, ...resto]) {
    exigirAcesso();
    if (idAula && resultado === 'seguir') return fluenciaSeguir(idAula);
    if (!idAula || !['passou', 'nao-passou'].includes(resultado)) falhar('Uso: fluencia <aula> passou|nao-passou <tentativas> motivo="<cada parte da condição: cumpriu ou não, com o quê, e a ajuda que você deu>", ou fluencia <aula> seguir, quando ele não quis a segunda tentativa');
    const a = mapa.aula(idAula);
    if (!a.fluencia) falhar(`aula ${idAula} não tem teste de fluência.`);
    const n = parseInt(tentativas, 10);
    if (!Number.isInteger(n) || n < 1) falhar('informe o número de tentativas (inteiro >= 1).');
    const e = estadoLib.carregar();
    const reg = estadoLib.registroAula(e, idAula);
    if (reg.status === 'concluida') falhar(`aula ${idAula} já está concluída.`);
    exigirDaVez(e, idAula, 'a fluência só se registra na unidade da vez');
    const pend = a.milestones.filter((x) => !reg.milestones[x.id]);
    if (pend.length) falhar(`fluência só depois de fechar todos os milestones. Pendentes: ${pend.map((x) => x.id).join(', ')}`);
    const opcoes = parChaveValor(resto);
    // O motivo é o juízo do tutor por extenso: cada parte da condição "Passa se" da aula, cumprida ou não, com o quê,
    // e a ajuda que ele deu. Sobe para o site, ao lado do resultado.
    const motivo = semToken(opcoes.motivo || '').trim();
    if (motivo.length < 60) falhar('falta o motivo: motivo="<cada parte da condição \"Passa se\" da aula: cumpriu ou não, com o que ele fez; e a ajuda que você deu>".');
    if (motivo.length > 1500) falhar(`o motivo tem ${motivo.length} caracteres; o máximo é 1500. Uma linha por parte da condição.`);
    reg.fluencia = { passou: resultado === 'passou', tentativas: n, motivo, registrada_em: agora() };
    estadoLib.salvar(e);
    fila.enfileirar('fluencia', { aula: idAula, passou: reg.fluencia.passou, tentativas: n, motivo }, e);
    console.log(`Fluência registrada: ${idAula} ${resultado} em ${n} tentativa(s).`);
  },

  concluir([idAula]) {
    exigirAcesso();
    if (!idAula) falhar('Uso: concluir <aula>');
    const a = mapa.aula(idAula);
    const e = estadoLib.carregar();
    const reg = estadoLib.registroAula(e, idAula);
    if (reg.status === 'concluida') falhar(`aula ${idAula} já concluída em ${reg.concluida_em}.`);
    exigirDaVez(e, idAula, 'só ela se conclui');
    const problemas = [];
    const avisos = [];
    if (a.tipo === 'quiz') {
      // O quiz não tem milestones: fecha com todas as perguntas respondidas.
      let banco = null;
      try { banco = quizLib.carregar(idAula); } catch { /* sem banco */ }
      if (!banco) problemas.push('banco do quiz não encontrado nesta cópia do harness');
      else if (!quizLib.completo(banco, reg)) problemas.push(`perguntas respondidas: ${quizLib.respondidas(reg)} de ${banco.questoes.length}. O quiz fecha com todas (\`quiz ${idAula}\` imprime a da vez).`);
      if (banco && quizLib.completo(banco, reg)) fecharQuiz(e, reg, banco, idAula);
    } else if (!Array.isArray(a.milestones) || !a.milestones.length) problemas.push('aula sem ementa no mapa');
    else {
      const pend = a.milestones.filter((x) => !reg.milestones[x.id]);
      if (pend.length) problemas.push(`milestones pendentes: ${pend.map((x) => x.id).join(', ')}`);
    }
    if (a.fluencia && !reg.fluencia) problemas.push('fluência não registrada');
    // Fluência que não passou não segura a trilha: depois da segunda chance a aula fecha assim mesmo, e o resultado
    // fica registrado. A segunda chance é opcional: depois da primeira sem passar o aluno escolhe tentar de novo ou
    // seguir, e sem a escolha ainda não fecha.
    if (a.fluencia && reg.fluencia && !reg.fluencia.passou) {
      if (reg.fluencia.tentativas < 2 && !reg.fluencia.seguiu_em) problemas.push(`fluência não passou na primeira e ele ainda não escolheu: explique o que faltou, se ainda não explicou, e pergunte se quer tentar de novo ou seguir (\`fluencia ${idAula} seguir\`)`);
      else avisos.push('a fluência não passou: a aula fecha assim mesmo e o resultado fica registrado');
    }
    // O resumo de fim de aula em toda aula. Com o resto pronto, a aula sem resumo recusa uma vez, se a conversa dela
    // está neste chat; na segunda fecha assim mesmo, porque um `resumir` que não conseguiu registrar não pode trancar a
    // trilha. A marca é gravada antes de recusar, e nada mais do estado mudou até aqui.
    if (a.tipo === 'aula' && !problemas.length && !reg.resumo_em && !reg.resumo_cobrado_em
      && process.env.TRILHA_RESUMO_LIVRE !== '1' && aulaNesteChat(e, reg)) {
      reg.resumo_cobrado_em = agora();
      estadoLib.salvar(e);
      falhar(`não dá para concluir a aula ${idAula}: falta o resumo da aula. Escreva-o agora para o aluno, no formato da skill \`resumo-da-aula\` (a despedida que você já deu não se repete), e rode, um comando por chamada, \`resumir ${idAula}\`, a \`nota\` se houver e \`concluir ${idAula}\`. Se o resumo já está nesta conversa e o \`resumir\` não conseguiu registrá-lo, faça o que o \`resumir\` respondeu, sem mostrar o resumo de novo, e rode \`concluir ${idAula}\` de novo: com ou sem o registro, a aula fecha. Não comente esta recusa com o aluno.`);
    }
    if (problemas.length) falhar(`não dá para concluir a aula ${idAula}:\n  - ${problemas.join('\n  - ')}`);

    reg.status = 'concluida';
    reg.concluida_em = agora();
    const prox = mapa.seguinte(e, idAula);
    if (e.aula_atual === idAula && prox) e.aula_atual = prox.id;
    estadoLib.salvar(e);
    fila.enfileirar('aula.conclusao', { aula: idAula, proxima: prox ? prox.id : null, minutos_em_aula: minutosNaAula(e, idAula), ...(a.fluencia && reg.fluencia && reg.fluencia.seguiu_em ? { seguiu: true } : {}) }, e);
    const nome = { quiz: 'Quiz', projeto: 'Projeto' }[a.tipo] || 'Aula';
    console.log(`${nome} ${idAula} ${nome === 'Aula' ? 'concluída' : 'concluído'}.` + (prox ? ` Próxima: ${prox.id} ${prox.titulo}${mapa.escrita(prox) ? '. Ela abre em um chat novo.' : `, que ainda está em produção. ${mapa.EM_PRODUCAO}`}` : ' Era a última do mapa.')
      + (avisos.length ? `\n(${avisos.join('; ')}. Não comente com o aluno.)` : ''));
  },

  // O quiz de módulo. `quiz Q1` imprime a pergunta da vez, sem gabarito.
  // `quiz Q1 responder <n> <letra>` grava a resposta e só então imprime a
  // correção, já com a pergunta seguinte. Ordem fixa, uma de cada vez, sem
  // refazer: o que sobe é sempre a primeira resposta.
  quiz([idQuiz, sub, ...resto]) {
    exigirAcesso();
    const uso = 'Uso: quiz <Q> | quiz <Q> responder <n> <letra>';
    if (!idQuiz) falhar(uso);
    const a = mapa.aula(idQuiz);
    if (a.tipo !== 'quiz') falhar(`${idQuiz} não é quiz.`);
    if (!quizLib.bancoExiste(idQuiz)) falhar(`o banco do ${idQuiz} não existe nesta cópia do harness.`);
    let banco;
    try { banco = quizLib.carregar(idQuiz); } catch (err) { falhar(`não consegui ler o banco do ${idQuiz}: ${err.message}`); }
    const e = estadoLib.carregar();
    const reg = estadoLib.registroAula(e, idQuiz);
    // Antes de mostrar qualquer pergunta: a correção é o gabarito, e o quiz de um módulo futuro não é do aluno ainda.
    if (reg.status !== 'concluida') exigirDaVez(e, idQuiz, 'o quiz só abre na vez dele');
    // Como no `milestone`: o quiz emendado no chat da aula que fechou é do chat.
    if (reg.status !== 'concluida' && estadoLib.emendar(e, idQuiz)) estadoLib.salvar(e);
    const q = quizLib.registro(reg);
    if (reg.status === 'concluida' && sub === 'responder') falhar(`o ${idQuiz} já foi concluído.`);
    if (reg.status === 'concluida') { fecharQuiz(e, reg, banco, idQuiz); console.log(`O ${idQuiz} já foi concluído.`); return; }

    if (!sub || sub === 'proxima') {
      if (reg.status === 'nao_iniciada') { reg.status = 'em_andamento'; reg.iniciada_em = agora(); }
      const primeira = !q.iniciado_em;
      if (primeira) q.iniciado_em = agora();
      estadoLib.salvar(e);
      if (primeira) fila.enfileirar('quiz.inicio', { aula: idQuiz, questoes: banco.questoes.length }, e);
      const prox = quizLib.proximaPendente(banco, reg);
      if (!prox) fecharQuiz(e, reg, banco, idQuiz);
      console.log(prox ? quizLib.formatarPergunta(banco, prox) : fimDoQuiz(banco, reg, idQuiz));
      return;
    }
    if (sub !== 'responder') falhar(uso);

    const n = parseInt(resto[0], 10);
    const prox = quizLib.proximaPendente(banco, reg);
    if (!prox) falhar(`todas as ${banco.questoes.length} perguntas do ${idQuiz} já foram respondidas. Feche com a memória do aluno e \`concluir ${idQuiz}\`.`);
    if (!Number.isInteger(n)) falhar(uso);
    if (q.respostas[String(n)]) falhar(`a pergunta ${n} já foi respondida, e não há refazer: o que vale é a primeira resposta. A pergunta da vez é a ${prox.n}.`);
    if (n !== prox.n) falhar(`a pergunta da vez é a ${prox.n}, não a ${n}. Uma de cada vez, na ordem: \`quiz ${idQuiz}\` imprime a da vez.`);
    const questao = prox;
    const letra = String(resto[1] || '').trim().toLowerCase().replace(/[).]+$/, '');
    if (!quizLib.LETRAS.includes(letra)) falhar('a resposta é uma letra: a, b, c ou d. Se o aluno não deu uma letra clara, pergunte de novo antes de registrar; não escolha por ele.');
    const certa = letra === questao.gabarito;
    // Grava antes de mostrar: a correção só existe para resposta registrada.
    if (reg.status === 'nao_iniciada') { reg.status = 'em_andamento'; reg.iniciada_em = agora(); }
    q.respostas[String(n)] = { alternativa: letra, correta: certa, ts: agora() };
    estadoLib.salvar(e);
    // O contrato com o site: `{quiz, n, resposta, certa}`. O envelope leva o quiz como unidade.
    fila.enfileirar('quiz.resposta', { quiz: idQuiz, n, resposta: letra, certa }, e, { aula: idQuiz });
    console.log(quizLib.formatarCorrecao(questao, letra));

    const seguinte = quizLib.proximaPendente(banco, reg);
    console.log('');
    if (seguinte) {
      console.log(quizLib.formatarPergunta(banco, seguinte));
    } else {
      fecharQuiz(e, reg, banco, idQuiz);
      console.log(fimDoQuiz(banco, reg, idQuiz));
    }
  },

  nota([chave, ...resto]) {
    if (chave === '--listar' || (!chave && !resto.length)) {
      const lista = notas.ler();
      if (!lista.length) return console.log('Nenhuma nota sobre o aluno ainda.');
      for (const n of lista) console.log(`${n.chave} [${n.origem}]\n  ${n.texto}\n`);
      return console.log(`${lista.length} de ${notas.TETO} notas.`);
    }
    if (!chave) falhar('Uso: nota <chave> "<texto>" | nota <chave> --apagar | nota --listar');
    exigirAcesso();
    if (resto[0] === '--apagar') {
      const { total } = notas.apagar(chave);
      return console.log(`Nota "${chave}" apagada. Restam ${total} de ${notas.TETO}.`);
    }
    // A nota volta ao contexto em toda sessão: um token anotado voltaria junto.
    const texto = semToken(resto.join(' '));
    if (!texto) falhar(`Uso: nota ${chave} "<texto>" — a observação e o que você vai fazer por causa dela.`);
    const e = estadoLib.carregar();
    // A nota se escreve no fechamento, quando `concluir` já avançou aula_atual:
    // a etiqueta é a aula desta sessão, não a próxima, que o aluno nem começou.
    const aula = (e.sessao_atual && e.sessao_atual.aula) || e.aula_atual;
    const { acao, total } = notas.definir(chave, texto, aula, agora());
    console.log(`Nota "${chave}" ${acao}. ${total} de ${notas.TETO} notas. Ela fica em trilha/aluno.md e não sobe para o site.`);
  },

  // O resumo de fim de aula: o tutor o escreve no chat, para o aluno, e este comando o acha no que ele acabou de
  // escrever, separa as partes, guarda em trilha/anotacoes e manda ao site, de onde ele vai para a aba Anotações
  // (lib/anotacoes.js). Vem antes da `nota` e do `concluir`, no fechamento: por isso um resumo que não deu certo
  // nunca sai com erro, para o tutor não ler a falha como motivo de parar antes do `concluir`.
  resumir([idAula, ...resto]) {
    if (!idAula) falhar('Uso: resumir <aula> [arquivo=trilha/tmp/resumo-<aula>.md]');
    exigirAcesso();
    // Qualquer falha daqui em diante (o disco que não grava, um antivírus segurando o arquivo no Windows) vira recado,
    // e não erro: o fechamento não pode perder o `concluir` por causa de um resumo.
    try { registrarResumo(idAula, resto); }
    catch (err) { console.log(`Resumo da aula ${idAula} não registrado: ${err && err.message ? err.message : err}. Rode \`resumir ${idAula}\` de novo depois do fechamento, se quiser tentar. Nada travou: siga o fechamento.`); }
  },

  // Lista fechada: este comando roda do chat sem pedido de permissão, e um tipo livre deixaria um texto injetado (ou o
  // aluno pedindo) forjar `aula.conclusao` ou `milestone`, que o site conta como progresso e não desfaz. Progresso só
  // sai dos comandos que conferem a unidade da vez. A unidade do evento é a do estado, e não a que vier no argumento.
  registrar([tipo, ...resto]) {
    if (!tipo) falhar('Uso: registrar feedback|duvida texto="..."');
    if (!TIPOS_DO_REGISTRAR.has(tipo)) falhar(`o registrar só aceita ${[...TIPOS_DO_REGISTRAR].join(' ou ')} (recebi ${semToken(tipo).slice(0, 60)}). Progresso se registra pelo comando dele (milestone, fluencia, resumir, quiz, concluir), na unidade da vez. Nada foi registrado.`);
    const e = estadoLib.carregar();
    const dados = Object.fromEntries(Object.entries(parChaveValor(resto))
      .filter(([k]) => k !== 'aula' && /^[a-z][a-z0-9_]{0,30}$/.test(k)).map(([k, v]) => [k, semToken(v)]));
    fila.enfileirar(tipo, dados, e);
    console.log(`Evento "${tipo}" enfileirado.`);
  },

  // O /sugestao: o aluno manda, a qualquer hora, o feedback dele sobre a trilha, com as palavras dele, e ele aparece
  // no site, na aba de sugestões do admin. Como o `registrar`, vale sem acesso (o evento espera na fila) e de qualquer
  // chat. O caminho normal é o arquivo em trilha/tmp, que leva aspas, quebras de linha e acentos sem depender do shell.
  sugestao(resto) {
    const uso = 'Uso: sugestao arquivo=trilha/tmp/sugestao.md | sugestao texto="..."';
    const kv = parChaveValor(resto);
    let texto;
    let arquivo = null;
    if (kv.arquivo) {
      arquivo = caminhoEmTmp(kv.arquivo);
      if (!arquivo) falhar(`o arquivo da sugestão precisa estar em trilha/tmp (recebi ${kv.arquivo}). Grave a frase do aluno em trilha/tmp/sugestao.md e rode \`sugestao arquivo=trilha/tmp/sugestao.md\`.`);
      try { arquivo = rascunhoEmTmp(arquivo); } catch (err) { falhar(`não usei ${kv.arquivo}: ${err.message}. Nada foi enviado nem apagado. Grave a frase do aluno num arquivo novo, trilha/tmp/sugestao.md, e rode de novo.`); }
      try { texto = fs.readFileSync(arquivo, 'utf8'); } catch (err) { falhar(`não consegui ler ${kv.arquivo} (${err.code || err.message}). Grave a frase do aluno em trilha/tmp/sugestao.md e rode de novo.`); }
    } else {
      // Sem aspas, o shell parte o texto em pedaços: o que veio depois do `texto=` é dele também.
      const i = resto.findIndex((a) => String(a).startsWith('texto='));
      if (i === -1) falhar(uso);
      texto = [resto[i].slice('texto='.length), ...resto.slice(i + 1)].join(' ');
    }
    // Apaga só o que ainda é o rascunho: conferido de novo, na hora de apagar.
    const apagar = () => { if (arquivo) { try { fs.unlinkSync(rascunhoEmTmp(arquivo)); } catch { /* já foi, ou deixou de ser rascunho */ } } };

    const e = estadoLib.carregar();
    const limpo = semToken(String(texto || '')).trim();
    if (!limpo) {
      apagar();
      falhar('a sugestão veio vazia, e nada foi registrado. Se o aluno ainda quer mandar, pergunte o que é, grave a resposta dele em trilha/tmp/sugestao.md e rode de novo; se ele desistiu, volte à aula.');
    }
    const letras = Array.from(limpo);
    const cortada = letras.length > MAX_SUGESTAO;
    const final = cortada ? letras.slice(0, MAX_SUGESTAO).join('').trimEnd() : limpo;

    // O mesmo texto da mesma pessoa em 24 horas não sobe duas vezes. O estado guarda só um resumo dele e a hora, e só
    // das últimas 24 horas: o texto da sugestão não fica na máquina.
    const pessoa = (e.aluno && (e.aluno.email || e.aluno.id)) || '';
    const marca = require('crypto').createHash('sha256').update(`${pessoa}\n${final.toLowerCase().replace(/\s+/g, ' ').trim()}`).digest('hex').slice(0, 16);
    const desde = Date.now() - 24 * 60 * 60 * 1000;
    const recentes = (Array.isArray(e.sugestoes_recentes) ? e.sugestoes_recentes : []).filter((s) => s && Date.parse(s.em) > desde);
    if (recentes.some((s) => s.marca === marca)) {
      e.sugestoes_recentes = recentes;
      estadoLib.salvar(e);
      apagar();
      console.log('Esta sugestão já tinha sido registrada nas últimas 24 horas, com o mesmo texto, e não foi de novo. Diga ao aluno, em uma frase, que ela já chegou, e volte à aula do ponto em que parou.');
      return;
    }
    const aula = (e.sessao_atual && e.sessao_atual.aula) || e.aula_atual || null;
    fila.enfileirar('aluno.sugestao', { texto: final, versao: 1, aula }, e);
    e.sugestoes_recentes = [...recentes, { marca, em: agora() }];
    estadoLib.salvar(e);
    apagar();
    console.log('Sugestão registrada: ela vai para quem mantém a trilha. Agradeça ao aluno em uma frase, sem prometer prazo nem resposta, e volte à aula do ponto em que parou.'
      + (cortada ? `\n(O texto passava de ${MAX_SUGESTAO} caracteres e subiu só até aí. Diga isso ao aluno junto do agradecimento: se quiser mandar o resto, é só mandar outra sugestão.)` : ''));
  },

  // O envio pedido: a fila inteira, página por página, até esvaziar ou a primeira falha. Quem roda é o tutor (o
  // aviso de fila parada, no resumo) ou o aluno num terminal, e uma fila de dias tem mais de uma página. O prazo é
  // maior que o dos hooks, porque ninguém está esperando a aula andar, e o todo cabe em 105 s: o Claude Code corta um
  // comando aos dois minutos. Segue enquanto houver fila, porque o registro de um atraso entra nela no meio do caminho.
  // A resposta só começa com "Enviado" quando a fila saiu inteira, que é o que o aviso do resumo manda o tutor ler.
  async enviar() {
    const limite = Date.now() + 105000;
    let enviados = 0;
    let r = null;
    for (let i = 0; i < 20; i += 1) {
      r = await enviar({ timeoutMs: 15000, origem: 'enviar', limiteEm: limite });
      enviados += r.enviados || 0;
      // O 413 trocou um evento grande demais pelo registro dele: a fila andou, e a próxima página sai.
      if (!(r.ok || r.status === 413) || !fila.ler().length || Date.now() > limite - 5000) break;
    }
    const restam = fila.ler().length;
    if (r.ok && !restam) { console.log(`Enviado: ${enviados} evento(s). ${enviados ? 'enviado.' : 'fila vazia.'}`); return; }
    if (r.ok || r.status === 413) { console.log(`Ainda não saiu tudo: ${enviados} evento(s) enviados, ${restam} esperam. Rode o comando de novo.`); return; }
    const antes = enviados ? ` Antes de parar, ${enviados} evento(s) saíram.` : '';
    const dica = /recusado|sem token|não configurado/.test(r.motivo || '') ? ''
      : r.status ? '\nO site respondeu com erro. O progresso continua guardado no computador e sobe no próximo envio que der certo.'
        : '\nO computador não conseguiu falar com o site. O progresso continua guardado nele e sobe no próximo envio que der certo.';
    console.log(`Não enviado (${r.motivo}). Pendentes: ${r.pendentes}.${antes}${dica}`);
  },

  dev([sub, ...resto]) {
    // O Claude Code põe o identificador da sessão no ambiente de todo comando que o chat roda. Com ele, quem chamou é
    // o tutor (ou alguém pelo chat), e o `dev` não é para ele: a guarda barra o comando, e este é o segundo cadeado,
    // para o `dev` escrito de um jeito que a guarda não reconheça.
    if (process.env.CLAUDE_CODE_SESSION_ID) falhar('`dev` é comando de teste do harness e roda só no terminal de quem testa, fora do chat. Não rode, não sugira e não cole para o aluno rodar.');
    const e = estadoLib.carregar();
    // Comando dev manipula o estado por fora da conversa: apagar a fila, saltar
    // para outra aula, fechar milestone sem ter tratado o bloco. O servidor
    // precisa saber que isso aconteceu, senão lê o estado resultante como aula
    // dada. Cada subcomando enfileira dev.<sub> ao terminar. Fica de fora só
    // `referencias`, que gera conteúdo e não toca em nada do aluno.
    let anotar = null;
    if (sub === 'reset') {
      // Zerar com aula acontecendo apaga o trabalho de alguém no meio. Só com --forcar.
      // Sessão sem sinal de vida há mais de MINUTOS_VIVA está morta, não aberta.
      // Sessão sem turno nenhum é janela aberta, não aula: não segura o reset.
      const s = e.sessao_atual && e.sessao_atual.contada !== false ? e.sessao_atual : null;
      const paradaHa = s ? minutosEntre(s.ultima_atividade || s.inicio, agora()) : Infinity;
      if (s && paradaHa < MINUTOS_VIVA && !resto.includes('--forcar')) {
        falhar(`há uma aula acontecendo agora (${s.aula}, ativa ${relativo(s.ultima_atividade || s.inicio)}). Feche o chat antes, ou rode "dev reset --forcar" se tiver certeza.`);
      }
      const antes = { aluno: e.aluno.email, aula: e.aula_atual, sessoes: e.sessoes.length };
      for (const f of [paths.ESTADO, paths.FILA, paths.ALUNO]) { try { fs.unlinkSync(f); } catch { /* ok */ } }
      fs.rmSync(paths.TMP, { recursive: true, force: true });
      fs.rmSync(anotacoes.PASTA, { recursive: true, force: true });
      estadoLib.carregar();
      // Depois do apagão, senão o evento morre junto com a fila que ele denuncia.
      anotar = { estado: estadoLib.carregar(), dados: { apagou: antes } };
      console.log('Estado e fila zerados.');
    } else if (sub === 'ir') {
      const a = mapa.aula(resto[0]);
      anotar = { dados: { de: e.aula_atual, para: a.id } };
      e.aula_atual = a.id;
      estadoLib.salvar(e);
      console.log(`Aula atual: ${a.id} ${a.titulo}`);
    } else if (sub === 'fila') {
      const eventos = fila.ler();
      for (const ev of eventos) console.log(`${ev.ts}  ${ev.tipo.padEnd(20)} ${ev.aula || ''}  ${JSON.stringify(ev.dados).slice(0, 100)}`);
      anotar = { dados: { eventos: eventos.length } };
    } else if (sub === 'referencias') {
      // Gera o REFERENCIAS.md da sala a partir dos referencias.md das aulas.
      // É comando de quem escreve conteúdo, não do aluno nem do tutor.
      const { arquivo, lista } = referencias.gerar();
      const total = lista.reduce((t, x) => t + x.itens.length, 0);
      console.log(`${path.relative(paths.RAIZ, arquivo)} gerado: ${total} item(ns) de ${lista.filter((x) => x.itens.length).length} aula(s).`);
      for (const x of lista) {
        if (!x.itens.length) console.log(`  aviso: ${path.relative(paths.RAIZ, x.arquivo)} não rendeu nenhum item; confira o formato do bullet de três linhas.`);
      }
    } else if (sub === 'fechar-tudo') {
      // Atalho de teste: fecha milestones e fluência de uma aula sem passar pela conversa.
      const a = mapa.aula(resto[0]);
      const reg = estadoLib.registroAula(e, a.id);
      if (reg.status === 'nao_iniciada') { reg.status = 'em_andamento'; reg.iniciada_em = agora(); }
      for (const m of a.milestones || []) reg.milestones[m.id] = reg.milestones[m.id] || agora();
      if (a.fluencia) reg.fluencia = { passou: true, tentativas: 1, registrada_em: agora() };
      if (a.tipo === 'quiz') {
        // Responde tudo com o gabarito, marcado como teste: nada disso é resposta de aluno.
        const banco = quizLib.carregar(a.id);
        const q = quizLib.registro(reg);
        for (const x of banco.questoes) q.respostas[String(x.n)] = q.respostas[String(x.n)] || { alternativa: x.gabarito, correta: true, ts: agora(), teste: true };
        q.iniciado_em = q.iniciado_em || agora();
        q.completo_em = agora();
      }
      estadoLib.salvar(e);
      anotar = { dados: { aula: a.id, milestones: (a.milestones || []).map((m) => m.id), fluencia: Boolean(a.fluencia) } };
      console.log(`Milestones e fluência da ${a.id} marcados (teste). Falta só o resumo e o concluir.`);
    } else if (sub === 'desconectar') {
      // O `dev reset` zera a sala mas deixa o token na máquina, e a sessão seguinte
      // pede só o nome. Para ver o pedido de token de novo, é este.
      acesso.apagar();
      anotar = { dados: { tinha_acesso: Boolean(e.acesso) } };
      delete e.acesso;
      estadoLib.salvar(e);
      console.log('Acesso removido desta sala e desta máquina. A próxima sessão pede nome e token.' + (process.env.TRILHA_TOKEN ? ' A variável TRILHA_TOKEN continua definida neste terminal.' : ''));
    } else {
      falhar('Uso: dev reset [--forcar] | dev ir <aula> | dev fila | dev referencias | dev fechar-tudo <aula> | dev desconectar');
    }
    if (anotar) fila.enfileirar(`dev.${sub}`, anotar.dados, anotar.estado || e);
  },
};

// O resumo de fim de aula (o comando `resumir`): acha, separa, grava e enfileira. Erro de conteúdo vira recado; o
// que lançar daqui é pego pelo comando e também vira recado.
function registrarResumo(idAula, resto) {
  let a;
  try { a = mapa.aula(idAula); } catch (err) { return console.log(`Resumo não registrado: ${err.message} Siga o fechamento.`); }
  if (a.tipo !== 'aula') return console.log(`${idAula} não é aula: ${a.tipo === 'projeto' ? 'projeto' : 'quiz'} não tem resumo. Siga o fechamento.`);
  const kv = parChaveValor(resto);
  const e = estadoLib.carregar();
  const reg = estadoLib.registroAula(e, idAula);
  // O concluído pode ganhar o resumo que faltou; o que ainda não chegou, não. Recado, e não erro, como tudo aqui.
  if (reg.status !== 'concluida' && !daVez(e, idAula)) return console.log(`Resumo da aula ${idAula} não registrado: a unidade da vez é a ${e.aula_atual}. Siga nela.`);
  const arquivoSugerido = `trilha/tmp/resumo-${idAula}.md`;
  const semResumo = (motivo) => console.log(`Resumo da aula ${idAula} não registrado: ${motivo}. Se você ainda não o escreveu para o aluno, escreva-o (skill \`resumo-da-aula\`) e rode \`resumir ${idAula}\` de novo. Se ele já está no chat, grave o mesmo texto em ${arquivoSugerido} e rode \`resumir ${idAula} arquivo=${arquivoSugerido}\`, sem mostrá-lo de novo ao aluno. Nada travou: siga o fechamento.`);

  let texto = null;
  let fonte = 'conversa';
  if (kv.arquivo) {
    const abs = caminhoEmTmp(kv.arquivo);
    if (!abs) return semResumo(`o arquivo precisa estar em trilha/tmp (recebi ${kv.arquivo})`);
    let real;
    try { real = rascunhoEmTmp(abs); } catch (err) { return semResumo(`não usei ${kv.arquivo}: ${err.message}`); }
    try { texto = fs.readFileSync(real, 'utf8'); } catch { return semResumo(`não consegui ler ${kv.arquivo}`); }
    fonte = 'arquivo';
  } else {
    // O texto que o tutor escreveu antes desta chamada já está gravado na conversa quando o comando roda.
    try {
      const arq = transcricao.localizar(e.sessao_atual);
      if (arq) texto = anotacoes.ultimoResumo(anotacoes.textosDoClaude(fs.readFileSync(arq, 'utf8')), idAula);
    } catch (err) {
      if (err && (err.code === 'EPERM' || err.code === 'EACCES')) return semResumo(`não consegui ler a conversa deste chat (${err.code})`);
      texto = null;
    }
    if (!texto) return semResumo('não achei o cabeçalho "## Resumo da aula ' + idAula + '" no que você escreveu neste chat');
  }

  const analise = anotacoes.analisar(semToken(texto), { urlOk: anotacoes.urlCurada(anotacoes.urlsCuradas()) });
  if (analise.erro) return semResumo(analise.erro);
  const limpo = anotacoes.limparTudo(analise.resumo, semToken);
  const gerado = agora();
  anotacoes.gravar(idAula, { versao: anotacoes.VERSAO, aula: idAula, titulo: a.titulo, modulo: a.modulo, gerado_em: gerado, fonte, ...limpo, markdown: semToken(analise.markdown) });
  reg.resumo_em = gerado;
  estadoLib.salvar(e);
  fila.enfileirar('aula.resumo', { aula: idAula, versao: anotacoes.VERSAO, titulo: a.titulo, modulo: a.modulo, ...limpo }, e);
  const n = (k, um, varios) => `${limpo[k].length} ${limpo[k].length === 1 ? um : varios}`;
  console.log(`Resumo da aula ${idAula} registrado: ${n('topicos', 'tópico explicado', 'tópicos explicados')}, ${n('conceitos', 'conceito', 'conceitos')}, ${n('tropecos', 'tropeço', 'tropeços')}, ${n('melhorar', 'ponto a melhorar', 'pontos a melhorar')}, ${n('revisar', 'item', 'itens')} para revisar. Ele vai para a aba Anotações do site, onde o aluno marca, edita e revisa; se ele perguntar, é lá.`
    + (analise.avisos.length ? `\n(Ajustes no que foi guardado: ${analise.avisos.join('; ')}. Não comente com o aluno.)` : ''));
}

// A segunda chance da fluência é opcional: depois da primeira tentativa sem passar, o tutor explica o que faltou e
// pergunta se ele quer tentar de novo ou seguir; esta é a escolha de seguir, e com ela o `concluir` fecha a aula. Fica
// no registro da fluência (`seguiu_em`, como `registrada_em`) e sobe como campo na conclusão. Se ele mudar de ideia, a
// segunda tentativa registrada substitui o registro inteiro, e a escolha some junto.
function fluenciaSeguir(idAula) {
  const a = mapa.aula(idAula);
  if (!a.fluencia) falhar(`aula ${idAula} não tem teste de fluência.`);
  const e = estadoLib.carregar();
  const reg = estadoLib.registroAula(e, idAula);
  if (reg.status === 'concluida') falhar(`aula ${idAula} já está concluída.`);
  exigirDaVez(e, idAula, 'a fluência só se registra na unidade da vez');
  const f = reg.fluencia;
  if (!f) falhar(`a fluência da ${idAula} não foi registrada: seguir é a escolha dele depois de uma tentativa sem passar, registrada antes com \`fluencia ${idAula} nao-passou 1 motivo='...'\`.`);
  if (f.passou) falhar(`a fluência da ${idAula} passou: não há o que escolher. Feche a aula.`);
  if (f.tentativas !== 1) falhar(`a fluência da ${idAula} já tem ${f.tentativas} tentativas sem passar: a aula fecha assim mesmo, sem escolha. Feche a aula.`);
  f.seguiu_em = agora();
  estadoLib.salvar(e);
  console.log(`Escolha registrada: a ${idAula} fecha sem a segunda tentativa. Se ainda não fechou, feche como toda aula: o resumo e o \`resumir\`, \`nota\` se houver e \`concluir ${idAula}\`.`);
}

// O `quiz.completo` sai uma vez, quando a última resposta existe. Não só no `responder` que a gravou: um aluno que
// para o chat no meio mata o comando com a resposta gravada e sem o evento. Por isso o `quiz` e o `concluir`
// seguintes também fecham.
function fecharQuiz(e, reg, banco, idQuiz) {
  const q = quizLib.registro(reg);
  if (q.completo_em || !quizLib.completo(banco, reg)) return;
  q.completo_em = agora();
  estadoLib.salvar(e);
  const r = quizLib.resumoFinal(banco, reg);
  fila.enfileirar('quiz.completo', { aula: idQuiz, acertos: r.acertos, total_fechadas: r.total_fechadas, erradas: r.erradas, revisitar: r.revisitar }, e);
}

// O fechamento do quiz, para o tutor: o que ficou para revisitar não é placar.
function fimDoQuiz(banco, reg, idQuiz) {
  const r = quizLib.resumoFinal(banco, reg);
  return [
    `Quiz ${idQuiz} completo: as ${banco.questoes.length} perguntas têm resposta gravada.`,
    r.texto,
    'Isso não se anuncia como placar: o aluno já viu cada correção. Diga, com as suas palavras, o que ficou para revisitar e por quê (a aula, e quando ela volta a ser necessária). Depois grave a memória do aluno — uma nota com a chave `revisitar-m' + mapa.aula(idQuiz).modulo + '`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que aparecer — e feche com `concluir ' + idQuiz + '`.',
  ].join('\n');
}

(async () => {
  if (!comando || !comandos[comando]) {
    console.log(fs.readFileSync(__filename, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('//   node')).map((l) => l.slice(3)).join('\n'));
    process.exit(comando ? 1 : 0);
  }
  try {
    await comandos[comando](args);
    // O que acabou de ir para a fila sobe agora, sem esperar hook. `nota` fica de
    // fora porque não sobe (a memória do aluno é local), e `dev` é de quem testa.
    if (SOBEM_NA_HORA.has(comando)) await enviarAgora({ timeoutMs: prazoDeEnvio(comando), origem: comando });
  } catch (err) {
    falhar(err.message);
  }
})();
