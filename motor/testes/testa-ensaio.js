// O ensaio de ponta a ponta (ensaio/aula.js) roda uma aula inteira com o Claude de verdade e o mock, e no fim confere o
// que o mock recebeu. Este teste não chama o Claude: prova que a conferência (ensaio/conferir.js) aceita a aula que
// correu inteira e acusa cada coisa que pode faltar, para o ensaio não sair "ok" com um evento a menos.
const { conferir } = require('./ensaio/conferir');

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}
function caso(titulo, fn) {
  try { fn(); } catch (err) { falhas++; console.log(`FAIL ${titulo}: o caso lançou ${String(err && err.message).split('\n')[0]}`); }
}

const AULA = '0.1';
const MARCOS = ['calibragem', 'formato', 'regras'];
const opcoes = { aula: AULA, marcos: MARCOS, trilha: 'seguranca' };

// Uma aula que correu inteira, na ordem em que o motor manda, com os eventos de sessão e turno no meio.
function aulaInteira() {
  let seq = 0;
  const ev = (tipo, dados = {}) => ({ id: `ev-${seq + 1}`, seq: ++seq, tipo, trilha: 'seguranca', aula: dados.aula || AULA, dados });
  return [
    ev('sessao.inicio', { aula: AULA }),
    ev('turno.envio', { n: 1 }),
    ev('acesso.conexao', { nome: 'Rafa' }),
    ev('aula.inicio', { aula: AULA }),
    ev('turno.fim', { n: 1 }),
    ...MARCOS.map((m) => ev('milestone', { aula: AULA, milestone: m })),
    ev('aula.resumo', { aula: AULA, melhorar: [{ titulo: 'Escolher o alvo', texto: 'Antes do módulo 1, escolha o sistema.' }] }),
    ev('aula.conclusao', { aula: AULA, proxima: '0.2' }),
    ev('sessao.fim', { aula: AULA }),
  ];
}
const sem = (lista, pred) => lista.filter((e) => !pred(e));
const trocar = (lista, pred, f) => lista.map((e) => (pred(e) ? f(e) : e));

caso('aula inteira', () => {
  const r = conferir(aulaInteira(), opcoes);
  confere('a aula que correu inteira passa', [r.ok, r.faltas], [true, []]);
  confere('a contagem traz os marcos', r.contagem.milestone, 3);
});

caso('falta a conexão', () => {
  const r = conferir(sem(aulaInteira(), (e) => e.tipo === 'acesso.conexao'), opcoes);
  confere('sem acesso.conexao não passa', [r.ok, r.faltas.some((f) => /acesso\.conexao/.test(f))], [false, true]);
});

caso('falta o início', () => {
  const r = conferir(sem(aulaInteira(), (e) => e.tipo === 'aula.inicio'), opcoes);
  confere('sem aula.inicio não passa', [r.ok, r.faltas.some((f) => /aula\.inicio/.test(f))], [false, true]);
});

caso('falta um marco', () => {
  const r = conferir(sem(aulaInteira(), (e) => e.tipo === 'milestone' && e.dados.milestone === 'formato'), opcoes);
  confere('marco que faltou é nomeado', [r.ok, r.faltas.some((f) => /formato/.test(f))], [false, true]);
});

caso('marco de outra aula', () => {
  const r = conferir(trocar(aulaInteira(), (e) => e.tipo === 'milestone' && e.dados.milestone === 'regras', (e) => ({ ...e, aula: '0.2', dados: { ...e.dados, aula: '0.2' } })), opcoes);
  confere('marco registrado em outra aula não conta', [r.ok, r.faltas.some((f) => /regras/.test(f))], [false, true]);
});

caso('resumo sem melhorar', () => {
  const r = conferir(trocar(aulaInteira(), (e) => e.tipo === 'aula.resumo', (e) => ({ ...e, dados: { aula: AULA, melhorar: [] } })), opcoes);
  confere('resumo sem "Onde melhorar" não passa', [r.ok, r.faltas.some((f) => /melhorar/.test(f))], [false, true]);
});

caso('melhorar sem texto', () => {
  const r = conferir(trocar(aulaInteira(), (e) => e.tipo === 'aula.resumo', (e) => ({ ...e, dados: { aula: AULA, melhorar: [{ titulo: 'Só o título', texto: ' ' }] } })), opcoes);
  confere('item de "Onde melhorar" sem texto não passa', [r.ok, r.faltas.some((f) => /melhorar/.test(f))], [false, true]);
});

caso('falta a conclusão', () => {
  const r = conferir(sem(aulaInteira(), (e) => e.tipo === 'aula.conclusao'), opcoes);
  confere('sem aula.conclusao não passa', [r.ok, r.faltas.some((f) => /aula\.conclusao/.test(f))], [false, true]);
});

caso('conclusão antes do resumo', () => {
  const lista = aulaInteira();
  const i = lista.findIndex((e) => e.tipo === 'aula.resumo');
  const j = lista.findIndex((e) => e.tipo === 'aula.conclusao');
  const r = conferir(lista.map((e, k) => (k === i ? { ...e, seq: lista[j].seq } : k === j ? { ...e, seq: lista[i].seq } : e)), opcoes);
  confere('conclusão antes do resumo não passa', [r.ok, r.faltas.some((f) => /ordem|antes/.test(f))], [false, true]);
});

caso('evento de outra trilha', () => {
  const r = conferir(trocar(aulaInteira(), (e) => e.tipo === 'turno.fim', (e) => ({ ...e, trilha: 'infraestrutura' })), opcoes);
  confere('evento sem a trilha da sala não passa', [r.ok, r.faltas.some((f) => /trilha/.test(f))], [false, true]);
});

caso('buraco na sequência', () => {
  const r = conferir(sem(aulaInteira(), (e) => e.tipo === 'turno.fim'), opcoes);
  confere('buraco no seq não passa', [r.ok, r.faltas.some((f) => /seq/.test(f))], [false, true]);
});

// A sessão na nuvem que retoma uma aula começada em outra máquina: não há `aula.inicio` novo, só os marcos que faltavam,
// e o que veio do site não volta para ele.
caso('retomada', () => {
  const resto = sem(aulaInteira(), (e) => e.tipo === 'aula.inicio' || (e.tipo === 'milestone' && e.dados.milestone === 'calibragem')).map((e, i) => ({ ...e, seq: i + 1 }));
  const r = conferir(resto, { ...opcoes, restaurados: ['calibragem'] });
  confere('a aula retomada passa com os marcos que faltavam', [r.ok, r.faltas], [true, []]);
  const repetiu = conferir([...resto, { ...resto.at(-1), id: 'ev-x', seq: resto.length + 1, tipo: 'milestone', dados: { aula: AULA, milestone: 'calibragem' } }], { ...opcoes, restaurados: ['calibragem'] });
  confere('marco restaurado que sobe de novo é acusado', [repetiu.ok, repetiu.faltas.some((f) => /calibragem/.test(f))], [false, true]);
});

// A entrega é "pelo menos uma vez": um lote reenviado depois de um timeout chega de novo, e o site deduplica pelo id.
caso('evento repetido', () => {
  const lista = aulaInteira();
  const r = conferir([...lista, lista[1]], opcoes);
  confere('o mesmo evento duas vezes conta uma vez, e o repetido é contado à parte', [r.ok, r.repetidos], [true, 1]);
});

console.log(falhas ? `\n${falhas} falha(s)` : '\nconferência do ensaio ok');
process.exit(falhas ? 1 : 0);
