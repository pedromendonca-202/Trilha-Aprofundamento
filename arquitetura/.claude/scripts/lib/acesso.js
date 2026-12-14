'use strict';
// O acesso do aluno: o token que diz de quem é o que acontece nesta sala e o
// endereço do site que recebe os eventos. O token aparece no site, na aba
// "Comece aqui" da trilha, e o `conectar` o guarda em CREDENCIAIS, fora do
// repositório. O endereço vem do trilha/config.json.
//
// Sem acesso não há aula: o resumo manda o tutor pedir o token antes de qualquer
// conteúdo, e o CLI não registra progresso. Isto é sinal, não controle — quem
// desmonta o harness desmonta a trava junto —, mas o que chega ao site só chega
// com um token que o site emitiu, e essa fronteira é do servidor.
const fs = require('fs');
const { CREDENCIAIS, CONFIG, idDaTrilha } = require('./paths');
const { lerJson, gravarJson, agora } = require('./util');

// O token é base64url. A conferência de formato não substitui a do servidor:
// ela só pega o que foi colado torto (espaço, aspas, a linha inteira).
const FORMATO_TOKEN = /^[A-Za-z0-9_-]{20,200}$/;

function credenciais() {
  try { return lerJson(CREDENCIAIS, {}) || {}; } catch { return {}; }
}

// Variável de ambiente primeiro, arquivo depois: na sessão na nuvem o token vem
// pela variável do ambiente, e não há arquivo nenhum.
function token() {
  return String(process.env.TRILHA_TOKEN || credenciais().token || '').trim();
}

const semBarraFinal = (url) => String(url || '').trim().replace(/\/+$/, '');

// O endereço do site que vem de fábrica, no trilha/config.json da sala.
function servidorDoConfig() {
  try { return semBarraFinal((lerJson(CONFIG, {}).servidor || {}).url) || null; } catch { return null; }
}

// A variável ganha de todas, para testar contra o mock; depois, a URL passada ao
// `conectar` e guardada com o token; por último, a do config.json.
function servidor() {
  const url = semBarraFinal(process.env.TRILHA_SERVIDOR || credenciais().servidor || servidorDoConfig() || '');
  return url || null;
}

function tokenValido(t) {
  return FORMATO_TOKEN.test(String(t || ''));
}

// https sempre; http só na própria máquina, que é onde o mock roda.
function servidorValido(url) {
  return /^https:\/\/[^\s/]+/.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url);
}

// O endereço desta sala sem contar o ambiente: o guardado com o token ou, sem ele, o do config.json.
function servidorGuardado() {
  return semBarraFinal(credenciais().servidor) || servidorDoConfig();
}

// O servidor que o `conectar` aceita receber por argumento: o do config.json desta sala ou o guardado com o token. Nem um
// desta máquina: numa porta local pode estar qualquer coisa. O do ambiente (TRILHA_SERVIDOR) não entra na conta, e nem a
// marca do chat, porque quem escreve o comando escreve o ambiente dele também. Para testar contra outro endereço, quem
// roda o terminal define TRILHA_SERVIDOR, que já vale sem `servidor=`.
function servidorPermitido(url) {
  const limpo = semBarraFinal(url);
  return Boolean(limpo) && [servidorDoConfig(), servidorGuardado()].includes(limpo);
}

// Os títulos das trilhas, para a mensagem de token trocado. Trilha desconhecida aparece pelo id.
const TITULOS = { seguranca: 'Segurança', infraestrutura: 'Infraestrutura', arquitetura: 'Arquitetura', codebase: 'Codebase' };
function tituloDaTrilha(id) {
  return TITULOS[id] || id;
}

// O token é de outra trilha quando o site diz de qual é e não é a desta sala. Sem resposta do site, não se sabe, e o
// envio do `conectar` confere (o site recusa com 401 o lote de outra trilha).
function outraTrilha(quem) {
  const t = quem && quem.trilha;
  return t && t !== idDaTrilha() ? t : null;
}

// Junto com o token, de quem ele é (o e-mail, como o site respondeu): numa sala nova nesta máquina, o tutor diz de
// quem é o acesso guardado antes de usá-lo. Token novo sem essa resposta apaga o e-mail antigo, que seria de outra
// pessoa.
function guardar({ token: t, servidor: url, email }) {
  const atual = credenciais();
  const mesmoToken = !t || t === atual.token;
  gravarJson(CREDENCIAIS, {
    token: t || atual.token,
    servidor: url || atual.servidor || null,
    email: email || (mesmoToken ? atual.email || null : null),
    guardado_em: agora(),
    // Legível só pelo dono, onde o sistema entende permissão (no Windows, não faz nada).
  }, { mode: 0o600 });
}

function apagar() {
  try { fs.unlinkSync(CREDENCIAIS); } catch { /* já não existia */ }
}

// A sala está aberta quando foi conectada, o token ainda está na máquina e o site
// não o recusou depois. Recusa é 401: token revogado ou trocado. Servidor fora do
// ar não fecha nada, porque ele responde 503 e não 401.
function conectado(e) {
  const a = e && e.acesso;
  return Boolean(a && a.conectado_em && !a.recusado_em && token());
}

// De quem é um token e de que trilha: o site responde a leitura do aluno com o e-mail e a trilha do token. O e-mail é
// para dizer ao tutor; a trilha, para recusar na hora o token de outra trilha. Qualquer falha (rede, teste sem rede)
// devolve null e nada trava.
async function quemE(t, url, timeoutMs = 4000) {
  if (!t || !url || !servidorValido(url)) return null;
  if (process.env.TRILHA_REDE === 'local' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url)) return null;
  try {
    const r = await fetch(`${url}/aluno`, { headers: { authorization: `Bearer ${t}` }, signal: AbortSignal.timeout(timeoutMs) });
    if (!r.ok) return null;
    const j = await r.json();
    const email = j && j.aluno && j.aluno.email;
    // A trilha vem do site e vai parar numa mensagem ao tutor: só o formato de um id passa.
    const trilha = j && typeof j.trilha === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(j.trilha) ? j.trilha : null;
    if (!email && !trilha) return null;
    return { ...(email ? { email: String(email) } : {}), ...(trilha ? { trilha } : {}) };
  } catch {
    return null;
  }
}

// O corpo em JSON, lido até um teto: o começo do chat não espera nem guarda na memória uma resposta sem fim.
const MAX_ESTADO = 2 * 1024 * 1024;
async function jsonAte(r, max) {
  const partes = [];
  let total = 0;
  for await (const p of r.body) {
    total += p.length;
    if (total > max) throw new Error('resposta grande demais');
    partes.push(p);
  }
  return JSON.parse(Buffer.concat(partes).toString('utf8'));
}

// O progresso do aluno nesta trilha como o site o guarda (GET /estado): o que a sala usa para se reconstruir numa
// sessão na nuvem ou numa máquina nova. Qualquer falha devolve null, e a sala segue com o estado local.
async function estadoRemoto(timeoutMs = 2500) {
  const t = token();
  const url = servidor();
  if (!t || !url || !servidorValido(url)) return null;
  if (process.env.TRILHA_REDE === 'local' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url)) return null;
  try {
    const r = await fetch(`${url}/estado`, { headers: { authorization: `Bearer ${t}` }, signal: AbortSignal.timeout(timeoutMs) });
    if (!r.ok) return null;
    return await jsonAte(r, MAX_ESTADO);
  } catch {
    return null;
  }
}

module.exports = { estadoRemoto, credenciais, token, servidor, servidorDoConfig, servidorGuardado, tokenValido, servidorValido, servidorPermitido, tituloDaTrilha, outraTrilha, guardar, apagar, conectado, quemE };
