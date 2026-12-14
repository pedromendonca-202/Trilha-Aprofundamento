// A fila que não sai. Os envios falhavam e a sala só guardava a hora da última falha, então nem o site nem a máquina
// do aluno diziam por quê. Aqui: cada falha fica registrada com quem tentou e o motivo; quando a fila destrava depois de
// os envios falharem por meia hora ou mais, o site recebe o `envio.atrasado`; passado um dia parado, o começo de um chat
// novo manda o tutor tentar o `enviar` e, se não der, contar ao aluno; e o `enviar` pedido manda a fila inteira.
//
// O envio roda no próprio processo, contra um servidor de mentira que falha e volta. O comando e o hook de início do
// início rodam como processo, como na sala, e sem segurar este, onde o servidor de mentira mora.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const CREDENCIAIS = process.env.TRILHA_CREDENCIAIS;
const FILA = path.join(cwd, 'trilha', 'fila.jsonl');
const ESTADO = path.join(cwd, 'trilha', 'estado.json');

// Cada caso diz o seu servidor, pelo arquivo de credenciais: a variável que o `montar` deixa ganharia de tudo.
delete process.env.TRILHA_SERVIDOR;
const lib = (nome) => require(path.join(cwd, '.claude', 'scripts', 'lib', nome));
const { enviar } = lib('enviar');
const { avisoDaFila } = lib('resumo');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

const fila = () => { try { return fs.readFileSync(FILA, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const estado = () => JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
const gravarEstado = (e) => fs.writeFileSync(ESTADO, JSON.stringify(e, null, 2));
const horasAtras = (h) => new Date(Date.now() - h * 3600000).toISOString();
const atrasos = (lista) => lista.filter((x) => x.tipo === 'envio.atrasado');

function montarFila(quantidade) {
  const linhas = [];
  for (let i = 1; i <= quantidade; i += 1) {
    linhas.push(JSON.stringify({
      id: `ev-${String(i).padStart(5, '0')}`, seq: i, ts: new Date(Date.now() - (quantidade - i) * 1000).toISOString(), tipo: 'milestone',
      aula: '1.8', sessao: 's1', aluno: { email: null, id: null }, harness: '0.1.0', commit: null, sujo: false, dados: { aula: '1.8', milestone: `m${i}` },
    }));
  }
  fs.writeFileSync(FILA, linhas.join('\n') + '\n');
}

function salaConectada(servidor, extra = {}) {
  fs.writeFileSync(CREDENCIAIS, JSON.stringify({ token: TOKEN, servidor }));
  gravarEstado({
    versao: 1, aluno: { email: null, nome: 'Cobaia', id: null }, aula_atual: '1.8', aulas: {}, sessao_atual: null,
    sessoes: [], acesso: { conectado_em: horasAtras(100), verificado_em: horasAtras(100) }, ...extra,
  });
}

// Um processo da sala (o comando ou um hook), sem segurar este.
function rodar(arquivo, args = [], { env = {}, input = null } = {}) {
  return new Promise((ok) => {
    const p = spawn('node', [arquivo, ...args], { cwd, env: { ...process.env, ...env } });
    let stdout = '';
    p.stdout.on('data', (d) => { stdout += d; });
    p.on('close', (status) => ok({ status, stdout }));
    if (input != null) p.stdin.end(input); else p.stdin.end();
  });
}
const cli = (env) => rodar(path.join('.claude', 'scripts', 'trilha.js'), ['enviar'], { env });

// O servidor de mentira: guarda cada lote e responde conforme o modo.
const lotes = [];
let modo = 'ok';
let atrasoMs = 0;
const servidor = http.createServer((req, res) => {
  let corpo = '';
  req.on('data', (c) => { corpo += c; });
  req.on('end', () => {
    setTimeout(() => {
      if (modo === '401') { res.writeHead(401); res.end('{}'); return; }
      if (modo === '500') { res.writeHead(500); res.end('{}'); return; }
      try { lotes.push(JSON.parse(corpo)); } catch { /* corpo torto */ }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, aluno_id: 'site-1' }));
    }, atrasoMs);
  });
});
const recebidos = () => lotes.flatMap((l) => l.eventos);

// Uma porta alta que ninguém atende (a 1 o fetch recusa como "bad port", sem código).
const portaMorta = () => new Promise((r) => { const s = http.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

(async () => {
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  const URL_SITE = `http://127.0.0.1:${servidor.address().port}/api/trilha`;
  const MORTA = `http://127.0.0.1:${await portaMorta()}/api/trilha`;

  // 1. Cada falha fica registrada: desde quando, quantas, e por quem e por quê.
  salaConectada(MORTA);
  montarFila(3);
  const f1 = await enviar({ timeoutMs: 3000, origem: 'hook-turno' });
  const r1 = estado().envio_falhas || {};
  confere('a falha de rede fica registrada com quem tentou e o código', [f1.ok, r1.tentativas, Object.keys(r1.motivos || {})], [false, 1, ['hook-turno: ECONNREFUSED']]);
  confere('e o último diz quando, o quê e quem', [typeof (r1.ultimo || {}).em, (r1.ultimo || {}).motivo, (r1.ultimo || {}).origem], ['string', 'ECONNREFUSED', 'hook-turno']);
  confere('a hora da falha de antes continua (o envio depois de comando espera dois minutos por ela)', typeof estado().envio_falhou_em, 'string');
  const desde = r1.desde;

  salaConectada(URL_SITE, { envio_falhas: estado().envio_falhas });
  atrasoMs = 400;
  const lento = await enviar({ timeoutMs: 100, origem: 'hook-inicio' });
  atrasoMs = 0;
  modo = '500';
  await enviar({ timeoutMs: 3000, origem: 'milestone' });
  await enviar({ timeoutMs: 3000, origem: 'milestone' });
  modo = 'ok';
  const r2 = estado().envio_falhas;
  confere('o "desde" é o da primeira falha, e as tentativas somam', [r2.desde, r2.tentativas], [desde, 4]);
  confere('timeout e erro do servidor contam cada um na sua linha, o timeout sem o prazo', r2.motivos, { 'hook-turno: ECONNREFUSED': 1, 'hook-inicio: timeout': 1, 'milestone: servidor respondeu 500': 2 });
  confere('o motivo devolvido continua dizendo o prazo', lento.motivo, 'timeout de 100ms');

  // 2. O prazo encolhe para caber no limite de quem chamou (o teto de um hook).
  salaConectada(URL_SITE);
  montarFila(1);
  atrasoMs = 3000;
  const t0 = Date.now();
  const curto = await enviar({ timeoutMs: 8000, limiteEm: Date.now() + 600, origem: 'hook-inicio' });
  const levou = Date.now() - t0;
  atrasoMs = 0;
  confere('com o limite perto, o envio desiste antes do prazo cheio', [curto.ok, levou < 2000, /^timeout de \d+ms$/.test(curto.motivo)], [false, true, true]);

  // 4. Os motivos têm teto: depois de doze linhas, o resto soma em "outros".
  const muitos = {};
  for (let i = 0; i < 12; i += 1) muitos[`comando${i}: ECONNREFUSED`] = 1;
  salaConectada(MORTA, { envio_falhas: { desde, tentativas: 12, motivos: muitos } });
  await enviar({ timeoutMs: 3000, origem: 'outro-comando' });
  await enviar({ timeoutMs: 3000, origem: 'comando0' });
  const r4 = estado().envio_falhas.motivos;
  confere('a décima terceira causa vai para "outros", e as conhecidas seguem contando', [Object.keys(r4).length, r4.outros, r4['comando0: ECONNREFUSED']], [13, 1, 2]);

  // 5. O conectar confere um token que ainda não foi guardado: a falha é dele, não da fila.
  salaConectada(MORTA);
  await enviar({ timeoutMs: 3000, token: TOKEN, url: MORTA, origem: 'conectar' });
  confere('a falha do conectar não entra no registro', estado().envio_falhas, undefined);

  // 6. Token recusado não é falha de rede: fecha a sala, como antes, e não entra no registro.
  salaConectada(URL_SITE);
  modo = '401';
  await enviar({ timeoutMs: 3000, origem: 'hook-turno' });
  modo = 'ok';
  confere('o 401 marca o token recusado e não entra no registro', [typeof estado().acesso.recusado_em, estado().envio_falhas], ['string', undefined]);

  // 7. Falhando por menos de meia hora: o registro some no envio que dá certo, e nada novo sobe.
  salaConectada(URL_SITE, { envio_falhou_em: horasAtras(0.1), envio_falhas: { desde: horasAtras(0.4), tentativas: 3, motivos: { 'hook-turno: timeout': 3 }, ultimo: { em: horasAtras(0.1), motivo: 'timeout de 2000ms', origem: 'hook-turno' } } });
  montarFila(2);
  const cedo = await enviar({ timeoutMs: 3000, origem: 'hook-turno' });
  confere('falhou por minutos: o registro some e não vira evento', [cedo.ok, estado().envio_falhas, estado().envio_falhou_em, fila().length], [true, undefined, undefined, 0]);

  // 8. Uma falha antes de uma pausa não é fila travada: sem evento.
  salaConectada(URL_SITE, { envio_falhou_em: horasAtras(2), envio_falhas: { desde: horasAtras(2), tentativas: 1, motivos: { 'milestone: ENOTFOUND': 1 }, ultimo: { em: horasAtras(2), motivo: 'ENOTFOUND', origem: 'milestone' } } });
  montarFila(2);
  const pausa = await enviar({ timeoutMs: 3000, origem: 'hook-inicio' });
  confere('uma falha seguida de duas horas sem tentar: o registro some e não vira evento', [pausa.ok, estado().envio_falhas, atrasos(fila()).length], [true, undefined, 0]);

  // 9. Os envios falharam por dias: o site recebe o registro do atraso no envio seguinte, uma vez só.
  const parado = { desde: horasAtras(122), tentativas: 57, motivos: { 'hook-inicio: ENOTFOUND': 9, 'hook-turno: ENOTFOUND': 40, 'sugestao: ENOTFOUND': 8 }, ultimo: { em: horasAtras(1), motivo: 'ENOTFOUND', origem: 'hook-turno' } };
  salaConectada(URL_SITE, { envio_falhou_em: horasAtras(1), envio_falhas: parado });
  montarFila(5);
  lotes.length = 0;
  const velho = estado();
  const tarde = await enviar({ timeoutMs: 3000, estado: velho, origem: 'hook-turno' });
  const atraso = atrasos(fila())[0];
  confere('destravou: a fila sobe, e o registro do atraso entra na fila', [tarde.enviados, Boolean(atraso), estado().envio_falhas], [5, true, undefined]);
  confere('o registro diz desde quando, quanto tempo falhando, quantas tentativas e por quê', atraso && [atraso.dados.desde, Math.abs(atraso.dados.minutos - 121 * 60) <= 1, atraso.dados.tentativas, atraso.dados.motivos, atraso.dados.ultimo.origem, typeof atraso.dados.ate], [parado.desde, true, 57, parado.motivos, 'hook-turno', 'string']);
  // O fim do turno e o fim da sessão, juntos, com o estado lido antes da rede: o segundo não manda de novo.
  fs.appendFileSync(FILA, JSON.stringify({ id: 'ev-depois', seq: 99, ts: new Date().toISOString(), tipo: 'milestone', aula: '1.8', sessao: 's1', aluno: { email: null, id: null }, harness: '0.1.0', commit: null, sujo: false, dados: { aula: '1.8' } }) + '\n');
  await enviar({ timeoutMs: 3000, estado: velho, origem: 'hook-fim' });
  await enviar({ timeoutMs: 3000, origem: 'hook-turno' });
  confere('dois envios com o mesmo estado velho: o registro sobe uma vez só', [atrasos(recebidos()).length, fila().length], [1, 0]);

  // 11. O conectar que destrava a fila também leva o registro.
  salaConectada(URL_SITE, { envio_falhou_em: horasAtras(1), envio_falhas: { ...parado, desde: horasAtras(30) } });
  montarFila(1);
  await enviar({ timeoutMs: 3000, token: TOKEN, url: URL_SITE });
  confere('o conectar que destrava: o registro some e o atraso entra na fila', [estado().envio_falhas, atrasos(fila()).length], [undefined, 1]);
  await enviar({ timeoutMs: 3000, origem: 'enviar' });

  // 12. A fila vazia não tem nada parado: um registro que sobrou sai calado.
  salaConectada(URL_SITE, { envio_falhas: { desde: horasAtras(40), tentativas: 2, motivos: {}, ultimo: { em: horasAtras(39), motivo: 'ECONNREFUSED', origem: 'x' } } });
  fs.writeFileSync(FILA, '');
  const vaziaLib = await enviar({ timeoutMs: 3000, origem: 'milestone' });
  confere('fila vazia: o registro que sobrou sai, sem evento', [vaziaLib.motivo, estado().envio_falhas, fila().length], ['fila vazia', undefined, 0]);

  // 13. Um erro de disco depois do envio aceito: o motivo é o código, sem o caminho com o nome de usuário.
  salaConectada(URL_SITE);
  montarFila(1);
  fs.chmodSync(FILA, 0o444);
  const disco = await enviar({ timeoutMs: 3000, origem: 'hook-turno' });
  fs.chmodSync(FILA, 0o644);
  const rd = estado().envio_falhas;
  if (disco.ok) console.log('pass erro de disco: este sistema deixou gravar a fila somente leitura, o caso não se aplica');
  else confere('erro de disco: o motivo é o código, sem caminho', [/^E[A-Z]+$/.test(disco.motivo), JSON.stringify(rd).includes(':\\\\') || JSON.stringify(rd).includes(ws.split(path.sep).join('/'))], [true, false]);
  fs.writeFileSync(FILA, '');

  // 14. O aviso ao tutor no começo do chat.
  const falhou = { ok: false, pendentes: 18, motivo: 'timeout de 2500ms' };
  const comum = '\n(Fila local: 18 evento(s) aguardando envio; timeout de 2500ms. Isso não afeta a aula, não comente com o aluno.)';
  const conectado = () => ({ acesso: { conectado_em: horasAtras(100) } });
  salaConectada(URL_SITE);
  confere('envio que deu certo: sem aviso', avisoDaFila(conectado(), { ok: true, enviados: 3 }), '');
  confere('sala sem acesso: sem aviso', avisoDaFila({ acesso: null }, falhou), '');
  confere('parada há menos de um dia: o aviso de sempre, calado', avisoDaFila({ ...conectado(), envio_falhas: { desde: horasAtras(23) } }, falhou), comum);
  confere('sem registro (estado de antes desta versão): o aviso de sempre', avisoDaFila(conectado(), falhou), comum);
  confere('retomada ou compactação: o aviso de sempre, mesmo parada há dias', avisoDaFila({ ...conectado(), envio_falhas: { desde: horasAtras(48) } }, falhou, { chatNovo: false }), comum);
  const doDia = { ...conectado(), envio_falhas: { desde: '2026-10-29T22:39:16.270Z' } };
  const longo = avisoDaFila(doDia, falhou);
  confere('parada há mais de um dia, chat novo: o tutor tenta o enviar, e o aluno fica sabendo se não der', [longo.includes('não chega ao site desde 29/10'), longo.includes('rode `node .claude/scripts/trilha.js enviar`'), longo.includes('diga ao aluno'), longo.includes('não comente com o aluno')], [true, true, true, false]);
  confere('no mesmo dia, o segundo chat novo recebe o aviso de sempre', avisoDaFila(doDia, falhou), comum);

  // 15. O hook de início leva o aviso ao tutor, uma vez por dia.
  salaConectada(MORTA, { envio_falhou_em: horasAtras(2), envio_falhas: { desde: horasAtras(50), tentativas: 30, motivos: { 'hook-turno: ECONNREFUSED': 30 }, ultimo: { em: horasAtras(2), motivo: 'ECONNREFUSED', origem: 'hook-turno' } } });
  montarFila(4);
  const inicio = (id, source) => rodar(path.join('.claude', 'hooks', 'inicio.js'), [], { input: JSON.stringify({ session_id: id, source }) });
  const h1 = await inicio('chat-novo', 'startup');
  confere('o hook de início sai com 0 e o tutor lê o aviso da fila parada', [h1.status, /não chega ao site desde \d\d\/\d\d/.test(h1.stdout)], [0, true]);
  confere('e a tentativa do hook entra no registro, com o dia do aviso', [estado().envio_falhas.motivos['hook-inicio: ECONNREFUSED'], typeof estado().envio_falhas.avisado_dia], [1, 'string']);
  const h2 = await inicio('outro-chat', 'startup');
  confere('o segundo chat novo do dia recebe o aviso calado de sempre', [h2.status, /não chega ao site/.test(h2.stdout), h2.stdout.includes('Fila local:')], [0, false, true]);

  // 16. O `enviar` pedido manda a fila inteira, página por página.
  salaConectada(URL_SITE);
  montarFila(1200);
  lotes.length = 0;
  const tudo = await cli();
  confere('uma fila de três páginas sai num comando só', [tudo.stdout.trim(), fila().length, lotes.length], ['Enviado: 1200 evento(s). enviado.', 0, 3]);
  const vazia = await cli();
  confere('com a fila vazia, a resposta de sempre', vazia.stdout.trim(), 'Enviado: 0 evento(s). fila vazia.');
  salaConectada(URL_SITE, { envio_falhou_em: horasAtras(1), envio_falhas: { ...parado, desde: horasAtras(60) } });
  montarFila(3);
  lotes.length = 0;
  const comAtraso = await cli();
  confere('o registro do atraso que entra no meio sai no mesmo comando', [comAtraso.stdout.trim(), fila().length, atrasos(recebidos()).length], ['Enviado: 4 evento(s). enviado.', 0, 1]);

  // 17. O `enviar` que falha diz o que fazer, e nunca começa com "Enviado".
  salaConectada(MORTA);
  montarFila(2);
  const semRede = await cli();
  confere('o computador não falou com o site, e nada se perdeu', [semRede.stdout.startsWith('Não enviado (ECONNREFUSED). Pendentes: 2.'), semRede.stdout.includes('continua guardado'), semRede.stdout.includes('não conseguiu falar com o site')], [true, true, true]);
  confere('a tentativa do comando entra no registro', estado().envio_falhas.motivos['enviar: ECONNREFUSED'], 1);
  salaConectada(URL_SITE);
  montarFila(2);
  modo = '500';
  const erro500 = await cli();
  modo = 'ok';
  confere('o site respondeu com erro: o texto não diz que o computador não falou com ele', [erro500.stdout.startsWith('Não enviado (servidor respondeu 500)'), erro500.stdout.includes('O site respondeu com erro'), erro500.stdout.includes('não conseguiu falar')], [true, true, false]);

  servidor.close();
  desmontar(ws);
  if (falhas) { console.log(`\n${falhas} falha(s)`); process.exit(1); }
  console.log('\ntudo certo');
})().catch((err) => { console.error(err); servidor.close(); desmontar(ws); process.exit(1); });
