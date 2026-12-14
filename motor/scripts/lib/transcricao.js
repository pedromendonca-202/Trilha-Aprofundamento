'use strict';
// A conversa da sessão, onde o Claude Code a grava. O `resumir` lê dela o resumo de fim de aula que o tutor acabou
// de escrever (lib/anotacoes.js), e antes de guardar qualquer texto tira o token que o aluno colou no chat.
const fs = require('fs');
const os = require('os');
const path = require('path');
const paths = require('./paths');

// O Claude Code guarda as transcrições em ~/.claude/projects/<caminho achatado>,
// e achata trocando todo caractere que não é letra ASCII ou dígito por hífen: no
// Windows `C:\Users\x` vira `C--Users-x`, e "Área" vira "-rea".
function pastaDoProjeto(raiz = paths.RAIZ) {
  return path.join(os.homedir(), '.claude', 'projects', raiz.replace(/[^A-Za-z0-9]/g, '-'));
}

// Na ordem: o caminho que o hook recebeu do Claude Code (é o exato) e o arquivo
// com o id da sessão, na pasta do projeto.
function localizar(s) {
  if (!s) return null;
  if (s.transcricao && fs.existsSync(s.transcricao)) return s.transcricao;
  if (s.id) {
    const p = path.join(pastaDoProjeto(), `${s.id}.jsonl`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// O token é colado no chat no primeiro encontro e passa pelo `conectar`. Ele não
// diz nada sobre o aluno e não sobe em texto nenhum.
function semToken(texto) {
  return String(texto)
    .replace(/(TRILHA_TOKEN\s*=\s*)\S+/g, '$1[token omitido]')
    .replace(/(\btoken=)\S+/g, '$1[token omitido]');
}

module.exports = { pastaDoProjeto, localizar, semToken };
