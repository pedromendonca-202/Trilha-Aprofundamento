'use strict';
// Caminhos da sala. Tudo é resolvido a partir da posição deste arquivo, então
// funciona independente do diretório de onde o Node foi chamado: a sala é a
// pasta da trilha (seguranca/, infraestrutura/, arquitetura/ ou codebase/), três níveis
// acima de .claude/scripts/lib.
const fs = require('fs');
const os = require('os');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..', '..');
const TRILHA = path.join(RAIZ, 'trilha');
const SKILLS = path.join(RAIZ, '.claude', 'skills');
const QUIZ = path.join(RAIZ, 'quiz');
const CONFIG = path.join(TRILHA, 'config.json');

// O id da trilha desta sala (`seguranca`, `infraestrutura`, `arquitetura`, `codebase`), do
// config.json. Sem config legível, o nome da pasta.
function idDaTrilha() {
  try {
    const id = String(JSON.parse(fs.readFileSync(CONFIG, 'utf8')).trilha || '').trim();
    if (/^[a-z][a-z0-9-]*$/.test(id)) return id;
  } catch { /* sem config */ }
  return path.basename(RAIZ).toLowerCase().replace(/[^a-z0-9-]/g, '') || 'trilha';
}

module.exports = {
  RAIZ,
  TRILHA,
  SKILLS,
  QUIZ,
  ESTADO: path.join(TRILHA, 'estado.json'),
  FILA: path.join(TRILHA, 'fila.jsonl'),
  // Contador contínuo dos eventos deste aluno (lib/seq.js). Fica fora do estado
  // porque todo evento o incrementa, e o estado é salvo por quem o alterou.
  SEQ: path.join(TRILHA, 'seq'),
  CONFIG,
  MAPA: path.join(TRILHA, 'mapa.json'),
  ALUNO: path.join(TRILHA, 'aluno.md'),
  TMP: path.join(TRILHA, 'tmp'),
  idDaTrilha,
  // O acesso do aluno mora fora do repositório, na pasta pessoal, um arquivo por
  // trilha: o repositório é público, e um token commitado é um token vazado. A
  // variável troca o lugar (os testes usam, para não tocar no acesso de quem roda).
  CREDENCIAIS: process.env.TRILHA_CREDENCIAIS || path.join(os.homedir(), '.trilha-aprofundamento', `${idDaTrilha()}.json`),
};
