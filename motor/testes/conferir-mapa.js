'use strict';
// O mapa contra o que existe na sala. Ele lista a ementa inteira, e a unidade ainda não escrita é permitida: a skill
// declarada sem pasta no disco, com os marcos vazios ou nulos. O que não pode: unidade escrita depois de uma não escrita
// (a ordem é rígida, e o aluno pararia antes dela), unidade pela metade, e skill no disco fora do mapa.
//
//   conferirMapa(mapa, { skills: { <nome>: <texto do SKILL.md> }, bancos: [<id do quiz>], fixas: [<nome>] }) -> [problemas]
function conferirMapa(mapa, { skills, bancos, fixas }) {
  const problemas = [];
  const modulos = Array.isArray(mapa.modulos) ? mapa.modulos : [];
  const aulas = Array.isArray(mapa.aulas) ? mapa.aulas : [];
  if (!modulos.some((m) => m.id === 0)) problemas.push('sem o módulo 0');
  if (!aulas.length) problemas.push('sem aulas');
  const primeira = aulas[0];
  if (!primeira || primeira.id !== '0.1' || primeira.skill !== 'aula-0-1' || primeira.tipo !== 'aula') problemas.push('não começa pela aula 0.1 (skill aula-0-1)');

  const ids = new Set();
  let naoEscrita = null;
  for (const a of aulas) {
    if (ids.has(a.id)) problemas.push(`id repetido ${a.id}`);
    ids.add(a.id);
    if (!modulos.some((m) => m.id === a.modulo)) problemas.push(`a ${a.id} é do módulo ${a.modulo}, que não está em "modulos"`);
    if (!a.skill) { problemas.push(`a ${a.id} não tem skill`); continue; }
    const texto = skills[a.skill];
    if (texto === undefined) {
      if (a.id === '0.1') problemas.push('a 0.1 não está escrita: ela é a porta da trilha');
      naoEscrita = naoEscrita || a.id;
      continue;
    }
    if (naoEscrita) problemas.push(`a ${a.id} está escrita e vem depois da ${naoEscrita}, que não está: o aluno para antes dela`);
    if (a.tipo === 'quiz') {
      if (!bancos.includes(String(a.id).toLowerCase())) problemas.push(`a ${a.id} tem skill e não tem o banco (quiz/${String(a.id).toLowerCase()}/banco)`);
      continue;
    }
    if (!Array.isArray(a.milestones) || !a.milestones.length) { problemas.push(`a ${a.id} tem skill e não tem marcos`); continue; }
    for (const m of a.milestones) if (!texto.includes('`' + m.id + '`')) problemas.push(`a skill ${a.skill} não traz o marco \`${m.id}\` que o mapa lista para a ${a.id}`);
  }
  const noMapa = new Set(aulas.map((a) => a.skill));
  for (const nome of Object.keys(skills)) if (!noMapa.has(nome) && !fixas.includes(nome)) problemas.push(`a skill ${nome} existe e não está no mapa`);
  return problemas;
}

module.exports = { conferirMapa };
