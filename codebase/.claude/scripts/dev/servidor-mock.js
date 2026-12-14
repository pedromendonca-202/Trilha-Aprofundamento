'use strict';
// Servidor de mentira para testar a fila sem o site. Recebe POST /eventos,
// imprime os eventos e devolve um aluno_id. Uso:
//   node .claude/scripts/dev/servidor-mock.js            (porta 4300; PORTA=0 escolhe uma livre)
//   TRILHA_SERVIDOR=http://localhost:4300 claude
//
// O token imita o site: requisição sem `Authorization: Bearer` é 401, e um token que
// começa com "recusado" também, para testar a sala fechando. Qualquer outro passa.
// GET /aluno responde com um aluno de mentira e a trilha do token: a do último lote dele ou, antes do primeiro, a do
// começo dele (`seguranca-qualquer-coisa`). GET /eventos devolve o que chegou.
// GET /estado devolve o progresso do token, montado dos eventos que ele mandou, no
// formato do contrato com o site: { trilha, aula_atual, aulas: { <id>: { status,
// iniciada_em, concluida_em, marcos: { <id>: ts }, fluencia, resumida } }, quizzes:
// { <id>: { respostas: { <n>: <letra> }, completo } } }.
const http = require('http');
const porta = process.env.PORTA || 4300;
const recebidos = [];
// Os eventos de cada token, na ordem em que chegaram, e a trilha do último lote dele.
const porToken = new Map();

function tokenDe(req) {
  const auth = req.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

function recusar(res, token) {
  console.log(`401  ${token ? 'token recusado' : 'sem token'}`);
  res.writeHead(401, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'unauthorized' }));
}

const TRILHAS = ['seguranca', 'infraestrutura', 'arquitetura', 'codebase'];
function trilhaDe(token) {
  return (porToken.get(token) || {}).trilha || TRILHAS.find((t) => token.startsWith(`${t}-`)) || null;
}

// O progresso de um token, refeito dos eventos dele. O primeiro registro de cada coisa vale (marco, resposta do
// quiz), como no motor; a unidade da vez é a seguinte da última conclusão, ou a última que começou.
function estadoDe(token) {
  const dele = porToken.get(token) || { eventos: [] };
  const aulas = {};
  const quizzes = {};
  let atual = null;
  const aula = (id) => {
    if (!aulas[id]) aulas[id] = { status: 'nao_iniciada', iniciada_em: null, concluida_em: null, marcos: {}, fluencia: null, resumida: false };
    return aulas[id];
  };
  const comecar = (a, ts) => {
    if (a.status === 'nao_iniciada') a.status = 'em_andamento';
    if (!a.iniciada_em) a.iniciada_em = ts;
  };
  const quiz = (id) => {
    if (!quizzes[id]) quizzes[id] = { respostas: {}, completo: false };
    return quizzes[id];
  };
  for (const ev of dele.eventos) {
    const d = ev.dados || {};
    const id = d.aula || ev.aula;
    if (ev.tipo === 'aula.inicio' || ev.tipo === 'quiz.inicio') { comecar(aula(id), ev.ts); atual = id; }
    else if (ev.tipo === 'milestone') { const a = aula(id); comecar(a, ev.ts); if (d.milestone && !a.marcos[d.milestone]) a.marcos[d.milestone] = ev.ts; }
    else if (ev.tipo === 'fluencia') aula(id).fluencia = { passou: Boolean(d.passou), tentativas: d.tentativas || 1 };
    else if (ev.tipo === 'aula.resumo') aula(id).resumida = true;
    else if (ev.tipo === 'aula.conclusao') { const a = aula(id); comecar(a, ev.ts); a.status = 'concluida'; a.concluida_em = a.concluida_em || ev.ts; atual = d.proxima || id; }
    else if (ev.tipo === 'quiz.resposta' && d.quiz) { comecar(aula(d.quiz), ev.ts); const q = quiz(d.quiz); if (!q.respostas[d.n]) q.respostas[d.n] = d.resposta; }
    else if (ev.tipo === 'quiz.completo') quiz(id).completo = true;
  }
  return { trilha: trilhaDe(token), aula_atual: atual, aulas, quizzes };
}

const servidor = http.createServer((req, res) => {
  const token = tokenDe(req);
  if (req.method === 'POST' && req.url === '/eventos') {
    if (!token || token.startsWith('recusado')) return recusar(res, token);
    let corpo = '';
    req.on('data', (c) => { corpo += c; });
    req.on('end', () => {
      try {
        const lote = JSON.parse(corpo);
        const dele = porToken.get(token) || { trilha: null, eventos: [] };
        if (lote.trilha) dele.trilha = lote.trilha;
        porToken.set(token, dele);
        for (const ev of lote.eventos) {
          recebidos.push(ev);
          dele.eventos.push(ev);
          console.log(`${ev.ts}  ${(ev.aluno && ev.aluno.email) || '?'}  ${ev.tipo.padEnd(20)} ${ev.aula || ''}  ${JSON.stringify(ev.dados).slice(0, 160)}`);
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, recebidos: lote.eventos.length, ignorados: 0, aluno_id: 'mock-' + Buffer.from((lote.aluno && lote.aluno.email) || 'anon').toString('hex').slice(0, 8) }));
      } catch (err) {
        res.writeHead(400); res.end(err.message);
      }
    });
  } else if (req.method === 'GET' && req.url === '/aluno') {
    if (!token || token.startsWith('recusado')) return recusar(res, token);
    res.writeHead(200, { 'content-type': 'application/json' });
    const trilha = trilhaDe(token);
    console.log(`200  GET /aluno  trilha ${trilha || '?'}`);
    res.end(JSON.stringify({ aluno: { id: 'mock-aluno', nome: 'Aluno de teste', email: 'aluno@teste.local' }, ...(trilha ? { trilha } : {}) }));
  } else if (req.method === 'GET' && req.url === '/estado') {
    if (!token || token.startsWith('recusado')) return recusar(res, token);
    res.writeHead(200, { 'content-type': 'application/json' });
    const estado = estadoDe(token);
    console.log(`200  GET /estado  trilha ${estado.trilha || '?'}, unidade da vez ${estado.aula_atual || '?'}`);
    res.end(JSON.stringify(estado));
  } else if (req.method === 'GET' && req.url === '/eventos') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(recebidos, null, 2));
  } else {
    res.writeHead(404); res.end();
  }
});
servidor.listen(porta, () => console.log(`servidor mock em http://localhost:${servidor.address().port}  (POST /eventos, GET /aluno, GET /estado, GET /eventos)`));
