'use strict';
// A conferência do ensaio: o que o mock recebeu de uma aula que correu inteira, na ordem certa. Pede a conexão, o
// início da aula, cada marco do mapa (na aula certa), o resumo com "Onde melhorar" preenchido e a conclusão depois do
// resumo e dos marcos; todo evento com a trilha da sala, e o `seq` sem buraco. A entrega é "pelo menos uma vez": o
// evento que chegou duas vezes conta uma, como no site, e o repetido aparece em `repetidos`.
//
// `restaurados` são os marcos que já estavam no site (a aula retomada em outra máquina): não sobem de novo, e a aula não
// começa outra vez.
//
//   conferir(eventos, { aula, marcos: [ids], trilha, restaurados: [ids] }) -> { ok, faltas: [texto], contagem: { tipo: n }, repetidos }

function conferir(recebidos, { aula, marcos, trilha, restaurados = null }) {
  const faltas = [];
  const vistos = new Set();
  const eventos = [];
  let repetidos = 0;
  for (const ev of recebidos) {
    if (vistos.has(ev.id)) { repetidos++; continue; }
    vistos.add(ev.id);
    eventos.push(ev);
  }
  eventos.sort((a, b) => a.seq - b.seq);

  const contagem = {};
  for (const ev of eventos) contagem[ev.tipo] = (contagem[ev.tipo] || 0) + 1;

  const deOutra = eventos.filter((ev) => ev.trilha !== trilha);
  if (deOutra.length) faltas.push(`${deOutra.length} evento(s) sem a trilha ${trilha}: ${deOutra.slice(0, 3).map((ev) => `${ev.tipo}=${ev.trilha}`).join(', ')}`);

  const seqs = eventos.map((ev) => ev.seq);
  const buracos = [];
  for (let i = 1; i < seqs.length; i++) if (seqs[i] !== seqs[i - 1] + 1) buracos.push(`${seqs[i - 1]}→${seqs[i]}`);
  if (seqs.some((s) => !Number.isInteger(s))) faltas.push('evento sem seq');
  else if (buracos.length) faltas.push(`buraco no seq: ${buracos.join(', ')}`);

  const daAula = (ev) => (ev.dados && ev.dados.aula) === aula;
  const primeiro = (pred) => eventos.find(pred) || null;
  const conexao = primeiro((ev) => ev.tipo === 'acesso.conexao');
  const inicio = primeiro((ev) => ev.tipo === 'aula.inicio' && daAula(ev));
  const resumo = primeiro((ev) => ev.tipo === 'aula.resumo' && daAula(ev));
  const conclusao = primeiro((ev) => ev.tipo === 'aula.conclusao' && daAula(ev));

  if (!conexao) faltas.push('faltou acesso.conexao');
  if (!inicio && !restaurados) faltas.push(`faltou aula.inicio da ${aula}`);
  if (conexao && inicio && inicio.seq < conexao.seq) faltas.push('ordem: aula.inicio antes de acesso.conexao');

  const porMarco = {};
  for (const m of marcos) {
    porMarco[m] = primeiro((ev) => ev.tipo === 'milestone' && daAula(ev) && ev.dados.milestone === m);
    if (restaurados && restaurados.includes(m)) { if (porMarco[m]) faltas.push(`o marco ${m} já estava no site e subiu de novo`); continue; }
    if (!porMarco[m]) faltas.push(`faltou o marco ${m} da ${aula}`);
    else if (inicio && porMarco[m].seq < inicio.seq) faltas.push(`ordem: marco ${m} antes de aula.inicio`);
  }

  if (!resumo) faltas.push(`faltou aula.resumo da ${aula}`);
  else {
    const melhorar = resumo.dados.melhorar;
    const preenchido = (x) => x && typeof x.titulo === 'string' && x.titulo.trim() && typeof x.texto === 'string' && x.texto.trim();
    if (!Array.isArray(melhorar) || !melhorar.length) faltas.push('aula.resumo sem melhorar');
    else if (!melhorar.every(preenchido)) faltas.push('aula.resumo com item de melhorar sem título ou sem texto');
  }

  if (!conclusao) faltas.push(`faltou aula.conclusao da ${aula}`);
  else {
    if (resumo && conclusao.seq < resumo.seq) faltas.push('ordem: aula.conclusao antes de aula.resumo');
    for (const m of marcos) if (porMarco[m] && conclusao.seq < porMarco[m].seq) faltas.push(`ordem: aula.conclusao antes do marco ${m}`);
  }

  return { ok: faltas.length === 0, faltas, contagem, repetidos };
}

module.exports = { conferir };
