// A fila sobe em páginas. Mandada inteira, uma fila acumulada (dias sem
// conexão, sem token, servidor fora) passa do tamanho que o servidor aceita, é
// recusada inteira e volta a ser mandada inteira no envio seguinte, para
// sempre: nada daquele aluno chega mais.
//
// Roda no próprio processo, chamando a biblioteca da cópia: aqui o assunto é o
// que sai pela rede, e um servidor de mentira neste processo responde na hora.
const fs = require('fs');
const http = require('http');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const CREDENCIAIS = process.env.TRILHA_CREDENCIAIS;
const FILA = path.join(cwd, 'trilha', 'fila.jsonl');
const ESTADO = path.join(cwd, 'trilha', 'estado.json');
const CONFIG = path.join(cwd, 'trilha', 'config.json');

// A porta fechada que o `montar` deixa no ambiente atrapalha aqui: cada caso diz
// o seu servidor.
delete process.env.TRILHA_SERVIDOR;
const { enviar, enviarAgora, prazoDeEnvio } = require(path.join(cwd, '.claude', 'scripts', 'lib', 'enviar'));

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

const fila = () => {
  try {
    return fs.readFileSync(FILA, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  } catch { return []; }
};

// Uma fila montada no disco, do tamanho que o caso precisa. `tamanhoTexto` enche
// o payload para medir a página por bytes.
function montarFila(quantidade, tamanhoTexto = 0) {
  const linhas = [];
  for (let i = 1; i <= quantidade; i += 1) {
    const ev = {
      id: `ev-${String(i).padStart(5, '0')}`,
      seq: i,
      ts: new Date(Date.now() - (quantidade - i) * 1000).toISOString(),
      tipo: 'milestone',
      aula: '1.1',
      sessao: 's1',
      aluno: { email: null, id: null },
      harness: '0.1.0',
      commit: null,
      sujo: false,
      dados: { aula: '1.1', milestone: `m${i}`, enchimento: tamanhoTexto ? 'x'.repeat(tamanhoTexto) : undefined },
    };
    linhas.push(JSON.stringify(ev));
  }
  fs.writeFileSync(FILA, linhas.join('\n') + '\n');
}

function salaConectada(servidor) {
  fs.writeFileSync(CREDENCIAIS, JSON.stringify({ token: TOKEN, servidor }));
  fs.writeFileSync(ESTADO, JSON.stringify({
    versao: 1,
    aluno: { email: null, nome: 'Cobaia', id: null },
    aula_atual: '1.1',
    aulas: {},
    sessao_atual: null,
    sessoes: [],
    acesso: { conectado_em: new Date().toISOString(), verificado_em: new Date().toISOString() },
  }, null, 2));
}

function apontarConfig(url) {
  const c = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  c.servidor.url = url;
  fs.writeFileSync(CONFIG, JSON.stringify(c, null, 2));
}

// O servidor de mentira: guarda cada lote e responde o que o caso mandar.
const lotes = [];
let resposta = { status: 200, corpo: { ok: true, aluno_id: 'site-1' } };
let atrasoMs = 0;
const servidor = http.createServer((req, res) => {
  let corpo = '';
  req.on('data', (c) => { corpo += c; });
  req.on('end', () => {
    lotes.push(JSON.parse(corpo));
    setTimeout(() => {
      res.writeHead(resposta.status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(resposta.corpo));
    }, atrasoMs);
  });
});

(async () => {
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  const URL_SITE = `http://127.0.0.1:${servidor.address().port}/api/trilha`;
  salaConectada(URL_SITE);
  apontarConfig(null);

  // 1. A fila grande sai em páginas, na ordem, e nada se perde no caminho.
  montarFila(1200);
  const r1 = await enviar({ timeoutMs: 5000 });
  confere('o primeiro envio leva uma página de 500', [r1.ok, r1.enviados], [true, 500]);
  confere('e diz quantos ficaram para o próximo', r1.pendentes, 700);
  confere('a página confirmada sai da fila', fila().length, 700);
  const r2 = await enviar({ timeoutMs: 5000 });
  const r3 = await enviar({ timeoutMs: 5000 });
  confere('os envios seguintes esvaziam a fila', [r2.enviados, r3.enviados, fila().length], [500, 200, 0]);
  const recebidos = lotes.flatMap((l) => l.eventos.map((e) => e.id));
  confere('os 1.200 eventos chegaram, sem repetir e sem furo', [recebidos.length, new Set(recebidos).size, recebidos[0], recebidos.at(-1)], [1200, 1200, 'ev-00001', 'ev-01200']);
  confere('o contrato com o servidor: o lote diz de que trilha é', [Object.keys(lotes[0]).sort(), lotes[0].trilha], [['aluno', 'enviado_em', 'eventos', 'harness', 'trilha'], 'seguranca']);

  // 2. Um evento maior que a página sai sozinho, e não tranca os seguintes.
  lotes.length = 0;
  montarFila(3);
  const grande = fila();
  grande[1].dados.enchimento = 'x'.repeat(1100000);
  fs.writeFileSync(FILA, grande.map((e) => JSON.stringify(e)).join('\n') + '\n');
  const g1 = await enviar({ timeoutMs: 10000 });
  const g2 = await enviar({ timeoutMs: 10000 });
  const g3 = await enviar({ timeoutMs: 10000 });
  confere('o evento gigante não leva os vizinhos junto', [g1.enviados, g2.enviados, g3.enviados], [1, 1, 1]);
  confere('o gigante sai sozinho, e a fila esvazia', [lotes[1].eventos.length, lotes[1].eventos[0].id, fila().length], [1, 'ev-00002', 0]);

  // 3. Envio recusado não apaga nada: a fila é a memória do que não chegou.
  lotes.length = 0;
  montarFila(600);
  resposta = { status: 500, corpo: { error: 'indisponivel' } };
  const ruim = await enviar({ timeoutMs: 5000 });
  confere('o servidor com erro não esvazia a fila', [ruim.ok, fila().length], [false, 600]);
  confere('e o pendentes conta a fila inteira, não a página', ruim.pendentes, 600);
  resposta = { status: 200, corpo: { ok: true, aluno_id: 'site-1' } };
  const depois = await enviar({ timeoutMs: 5000 });
  confere('passada a falha, a mesma página sobe', [depois.enviados, fila().length], [500, 100]);

  // 4. O endereço guardado que não atende: tenta o de fábrica uma vez, e corrige
  // o arquivo do aluno quando ele responde.
  lotes.length = 0;
  fs.writeFileSync(FILA, '');
  montarFila(2);
  // Uma porta alta que ninguém atende: abre, pega o número e fecha. Portas
  // baixas como a 1 não servem — o fetch as recusa como "bad port" antes de
  // tentar a conexão, e aí o erro não tem código nenhum para reconhecer.
  const morta = await new Promise((r) => {
    const s = http.createServer().listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => r(p));
    });
  });
  salaConectada(`http://127.0.0.1:${morta}`);
  apontarConfig(URL_SITE);
  const virada = await enviar({ timeoutMs: 5000 });
  confere('com o endereço guardado morto, o envio vai pelo de fábrica', [virada.ok, virada.enviados, virada.servidor], [true, 2, URL_SITE]);
  confere('e o endereço corrigido fica guardado', JSON.parse(fs.readFileSync(CREDENCIAIS, 'utf8')).servidor, URL_SITE);

  // O servidor frio: o envio depois de um comando desiste em 2 s, e o evento fica na fila para o próximo.
  salaConectada(URL_SITE);
  apontarConfig(null);
  fs.writeFileSync(FILA, '');
  montarFila(1);
  atrasoMs = 3000;
  const rapido = await enviar({ timeoutMs: prazoDeEnvio('milestone') });
  confere('com o servidor frio, o envio de um comando desiste em 2 s e o evento fica', [rapido.ok, rapido.motivo, fila().length], [false, 'timeout de 2000ms', 1]);
  atrasoMs = 0;

  // 5. O envio não grava por cima do que outro processo gravou enquanto ele esperava a rede. O estado que ele tem
  // na mão foi lido antes do POST; um comando do tutor ou um hook de turno pode ter gravado no meio, e gravar a cópia
  // antiga inteira apagava isso: a aula recém-concluída voltava a "em andamento".
  const estadoAgora = () => JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
  const gravarNoMeio = (ms) => setTimeout(() => {
    const x = estadoAgora();
    x.aulas['1.2'] = { status: 'concluida', concluida_em: 'gravado-no-meio' };
    fs.writeFileSync(ESTADO, JSON.stringify(x, null, 2));
  }, ms);
  salaConectada(URL_SITE);
  let x = estadoAgora(); x.envio_falhou_em = new Date(Date.now() - 600000).toISOString(); fs.writeFileSync(ESTADO, JSON.stringify(x, null, 2));
  fs.writeFileSync(FILA, '');
  montarFila(1);
  atrasoMs = 400;
  gravarNoMeio(150);
  const meio = await enviar({ timeoutMs: 5000 });
  confere('envio que deu certo: o que foi gravado durante a espera continua no estado', [meio.ok, (estadoAgora().aulas['1.2'] || {}).concluida_em, estadoAgora().envio_falhou_em, estadoAgora().aluno.id], [true, 'gravado-no-meio', undefined, 'site-1']);
  salaConectada(URL_SITE);
  montarFila(1);
  resposta = { status: 500, corpo: { error: 'indisponivel' } };
  gravarNoMeio(150);
  const meioRuim = await enviar({ timeoutMs: 5000 });
  confere('envio que falhou: idem, e a falha fica anotada', [meioRuim.ok, (estadoAgora().aulas['1.2'] || {}).concluida_em, typeof estadoAgora().envio_falhou_em], [false, 'gravado-no-meio', 'string']);
  atrasoMs = 0;

  // 6. Logo depois de uma falha, o envio depois de um comando nem tenta: o aluno não paga um timeout a cada marco.
  lotes.length = 0;
  fs.writeFileSync(FILA, '');
  montarFila(1);
  confere('logo depois de uma falha, o envio comum nem tenta', [await enviarAgora(), lotes.length, fila().length], [null, 0, 1]);
  resposta = { status: 200, corpo: { ok: true, aluno_id: 'site-1' } };
  const passado = estadoAgora();
  passado.envio_falhou_em = new Date(Date.now() - 3 * 60000).toISOString();
  fs.writeFileSync(ESTADO, JSON.stringify(passado, null, 2));
  const depoisDaEspera = await enviarAgora();
  confere('passada a espera, ele tenta de novo e a fila sobe', [depoisDaEspera && depoisDaEspera.ok, lotes.length, fila().length], [true, 1, 0]);

  servidor.close();
  desmontar(ws);
  console.log(falhas ? `${falhas} falha(s)` : 'todos os casos passaram');
  process.exit(falhas ? 1 : 0);
})().catch((err) => {
  console.error(err);
  servidor.close();
  desmontar(ws);
  process.exit(1);
});
