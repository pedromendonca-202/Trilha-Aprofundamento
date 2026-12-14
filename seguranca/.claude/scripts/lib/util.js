'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function agora() {
  return new Date().toISOString();
}

function id() {
  return crypto.randomUUID();
}

function lerJson(arquivo, padrao) {
  try {
    return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT' && padrao !== undefined) return padrao;
    throw e;
  }
}

// Escrita atômica: grava num temporário e renomeia. Evita estado pela metade
// se o processo morrer no meio (fechar o terminal, por exemplo).
// `mode` é o do arquivo novo, desde o primeiro byte (a credencial é 600).
function gravarJson(arquivo, dados, { mode } = {}) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const tmp = arquivo + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2) + '\n', { encoding: 'utf8', ...(mode ? { mode } : {}) });
  fs.renameSync(tmp, arquivo);
}

// Cria a pasta como o `mkdirSync` com `recursive`, mas devolve o erro verdadeiro. Numa pasta só para leitura (um contêiner
// que monta `~` assim), o Node troca o EROFS por ENOENT quando a pasta ainda não existe. Sem `recursive`,
// o código certo volta; se a pasta-mãe também não existe, o ENOENT é de verdade e sobe como antes.
function criarPasta(pasta) {
  try {
    fs.mkdirSync(pasta, { recursive: true });
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    fs.mkdirSync(pasta);
  }
}

function minutosEntre(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 60000);
}

// "há 2 dias", "há 3 horas", "há 12 minutos", "agora há pouco"
function relativo(iso, ref = new Date()) {
  const min = Math.round((ref - new Date(iso)) / 60000);
  if (min < 2) return 'agora há pouco';
  if (min < 60) return `há ${min} minutos`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} hora${h > 1 ? 's' : ''}`;
  const d = Math.round(h / 24);
  return `há ${d} dia${d > 1 ? 's' : ''}`;
}

// Lê stdin inteiro (os hooks recebem um JSON do Claude Code por stdin).
//
// O timeout é rede de segurança para o caso de stdin nunca fechar. Ele precisa
// ser limpo assim que a leitura termina: um timer pendente segura o event loop,
// o processo do hook fica vivo os 500 ms inteiros mesmo com o trabalho pronto, e
// o Claude Code espera o hook sair antes de seguir. Isso custava meio segundo em
// cada chamada de ferramenta (guarda) e em cada turno (atividade) — o aluno
// sentia como lentidão do tutor.
function lerStdin(timeoutMs = 500) {
  return new Promise((resolve) => {
    let dados = '';
    let fechado = false;
    let alarme = null;
    const fim = () => {
      if (fechado) return;
      fechado = true;
      if (alarme) clearTimeout(alarme);
      try { resolve(dados ? JSON.parse(dados) : {}); } catch { resolve({}); }
    };
    if (process.stdin.isTTY) return fim();
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { dados += c; });
    process.stdin.on('end', fim);
    process.stdin.on('error', fim);
    alarme = setTimeout(fim, timeoutMs);
  });
}

module.exports = { agora, id, lerJson, gravarJson, criarPasta, minutosEntre, relativo, lerStdin };
