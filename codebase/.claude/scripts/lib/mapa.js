'use strict';
// O mapa é a ementa em forma de dados: ordem das aulas, milestones de cada
// uma e se exige fluência. O CLI valida tudo contra ele. A skill da aula
// usa os mesmos ids de milestone. Se os dois divergem, o script vence.
const fs = require('fs');
const path = require('path');
const { MAPA, SKILLS, QUIZ } = require('./paths');
const { lerJson } = require('./util');

let cache = null;

function carregar() {
  if (!cache) cache = lerJson(MAPA);
  return cache;
}

function todas() {
  return carregar().aulas;
}

function aula(idAula) {
  const a = todas().find((x) => x.id === idAula);
  if (!a) throw new Error(`Aula "${idAula}" não existe no mapa (trilha/mapa.json).`);
  return a;
}

// A unidade seguinte na ordem do arquivo, sem olhar o estado.
function proxima(idAula) {
  const lista = todas();
  const i = lista.findIndex((x) => x.id === idAula);
  if (i < 0) return null;
  return lista[i + 1] || null;
}

const concluida = (e, idAula) => ((e.aulas || {})[idAula] || {}).status === 'concluida';

// A ordem é rígida: para onde o aluno vai depois de uma unidade que fechou é a
// primeira não concluída depois dela, na ordem do mapa. Por id, e não por posição
// guardada: uma unidade acrescentada ao mapa depois da última que ele concluiu é
// a seguinte dele. Nulo quando não há mais nada.
function seguinte(e, idAula) {
  const lista = todas();
  const i = lista.findIndex((x) => x.id === idAula);
  if (i < 0) return null;
  return lista.slice(i + 1).find((x) => !concluida(e, x.id)) || null;
}

function skillExiste(a) {
  return !!a.skill && fs.existsSync(path.join(SKILLS, a.skill, 'SKILL.md'));
}

// Uma aula "escrita" tem skill no disco e ementa (milestones) no mapa. Para o
// quiz a ementa é o banco codificado em quiz/<id>/banco: sem ele não há quiz.
function escrita(a) {
  if (a.tipo === 'quiz') return skillExiste(a) && fs.existsSync(path.join(QUIZ, String(a.id).toLowerCase(), 'banco'));
  return skillExiste(a) && Array.isArray(a.milestones) && a.milestones.length > 0;
}

// O que se diz da unidade que está na ementa e ainda não foi escrita. Quando ela chegar, nada precisa ser feito: ela já é
// a da vez, e o próximo chat a abre.
const EM_PRODUCAO = 'Ela chega com a atualização do material, que a sala faz sozinha a cada chat novo, e aí a trilha continua dela. Diga isso ao aluno em poucas linhas, sem prometer data; o que ele já fez está guardado, e dá para tirar dúvidas ou revisitar qualquer aula concluída.';

module.exports = { EM_PRODUCAO, carregar, todas, aula, proxima, seguinte, concluida, skillExiste, escrita };
