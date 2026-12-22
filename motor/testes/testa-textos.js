// Os textos fixos das salas (o roteador CLAUDE.md, a guarda, as skills do tutor e a aula 0.1) e o README da raiz.
// O motor confia neles: o hook manda carregar a skill que o mapa diz, o `milestone` aceita só os ids do mapa, o
// `resumir` acha o resumo pelo formato que a skill `resumo-da-aula` ensina. Este teste lê os arquivos de verdade das
// quatro salas e falha quando:
//   - uma skill não tem frontmatter válido (sem `name` igual à pasta, sem `description`, chave desconhecida);
//   - um texto menciona a escola de origem (o número dela, o nome do dono, a turma);
//   - o mapa tem unidade escrita depois de uma não escrita, unidade pela metade ou skill que ele não lista;
//   - um texto fixo manda rodar um comando que o CLI não tem, ou fala do que saiu (o segundo Claude que dava nota, outro agente, idioma,
//     práticas com correção);
//   - o resumo de exemplo da skill `resumo-da-aula` não passa pelo mesmo leitor que o `resumir` usa, ou não chama a seção nova
//     de "Onde melhorar".
//
// As palavras procuradas são montadas em pedaços, para este arquivo não acusar a si mesmo.
const fs = require('fs');
const path = require('path');
const anotacoes = require('../scripts/lib/anotacoes');
const { conferirMapa } = require('./conferir-mapa');

const REPO = path.resolve(__dirname, '..', '..');
const TRILHAS = [
  { id: 'seguranca', titulo: 'Segurança' },
  { id: 'infraestrutura', titulo: 'Infraestrutura' },
  { id: 'arquitetura', titulo: 'Arquitetura' },
  { id: 'codebase', titulo: 'Codebase' },
];
const FIXAS = ['tutor', 'resumo-da-aula', 'referencias', 'sugestao', 'aula-0-1'];
const CHAVES = new Set(['name', 'description', 'user-invocable', 'disable-model-invocation', 'argument-hint', 'allowed-tools', 'model']);
const BOOLEANAS = new Set(['user-invocable', 'disable-model-invocation']);

let falhas = 0;
let conferidos = 0;
const falha = (msg) => { falhas += 1; console.log('FAIL ' + msg); };
const rel = (p) => path.relative(REPO, p).split(path.sep).join('/');
const ler = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

// O número da escola de origem, solto. Seguido de "Accepted", ou depois de "HTTP" ou "status", é o código de status, que uma aula de API pode
// precisar citar, e não a escola.
const NUMERO = new RegExp('(?<![0-9+])' + '2' + '02' + '(?![0-9])');
const STATUS_HTTP = new RegExp('(?:HTTP|status|c[oó]digo)\\s+' + '2' + '02' + '(?![0-9])|' + '2' + '02' + '\\s+Accepted', 'gi');
function mencionaOrigem(texto) {
  const semStatus = texto.replace(STATUS_HTTP, '');
  const linhas = semStatus.split(/\r?\n/);
  const outras = new RegExp('Math' + 'eus|turma de ' + 'outubro|' + '2' + '02' + 'lab', 'i');
  const i = linhas.findIndex((l) => NUMERO.test(l) || outras.test(l));
  return i < 0 ? null : { linha: i + 1, texto: linhas[i].trim().slice(0, 120) };
}

// O que saiu do motor e não volta nos textos fixos: o segundo Claude que dava nota, o outro agente, a troca de idioma,
// as práticas com correção e a régua delas.
const SAIRAM = [
  { nome: 'o segundo Claude que dava nota', re: new RegExp('aval' + 'iador|\\baval' + 'iar\\b', 'i') },
  { nome: 'o outro agente', re: new RegExp('co' + 'dex', 'i') },
  { nome: 'a troca de idioma', re: new RegExp('/lang' + 'uage', 'i') },
  { nome: 'as práticas com correção', re: new RegExp('pratica-' + 'p\\d|crit' + '[eé]rios|per' + 'sona', 'i') },
];

// O que manda o tutor juntar comandos da trilha numa chamada só.
const JUNTAR_COMANDOS = /junte numa chamada|numa chamada só|na mesma chamada|começo da chamada|separador é `&&`|separe com `;`/i;

// Frontmatter: o bloco entre a primeira linha `---` e a seguinte, uma chave por linha.
function frontmatter(texto) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(texto);
  if (!m) return { erro: 'sem bloco --- no começo' };
  const campos = {};
  for (const l of m[1].split(/\r?\n/)) {
    if (!l.trim()) continue;
    const kv = /^([a-z][a-z-]*):[ \t]*(.*)$/.exec(l);
    if (!kv) return { erro: `linha fora do formato chave: valor: "${l.trim().slice(0, 60)}"` };
    if (!CHAVES.has(kv[1])) return { erro: `chave desconhecida: ${kv[1]}` };
    if (kv[1] in campos) return { erro: `chave repetida: ${kv[1]}` };
    campos[kv[1]] = kv[2].trim();
  }
  for (const k of Object.keys(campos)) {
    if (BOOLEANAS.has(k) && !['true', 'false'].includes(campos[k])) return { erro: `${k} precisa ser true ou false` };
  }
  return { campos, corpo: texto.slice(m[0].length) };
}

// Os comandos que o CLI tem: as linhas de uso no topo do trilha.js.
const CLI = ler(path.join(REPO, 'motor', 'scripts', 'trilha.js')) || '';
const COMANDOS = new Set([...CLI.matchAll(/^\/\/ {3}node \.claude\/scripts\/trilha\.js ([a-z-]+)/gm)].map((m) => m[1]));
if (!COMANDOS.has('milestone') || !COMANDOS.has('resumir')) falha('não consegui ler os comandos do CLI em motor/scripts/trilha.js');
function comandosInexistentes(texto) {
  return [...texto.matchAll(/trilha\.js\s+([a-z][a-z-]*)/g)].map((m) => m[1]).filter((c) => !COMANDOS.has(c));
}

function arquivosDe(dir) {
  const out = [];
  let itens;
  try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const it of itens) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...arquivosDe(p));
    else out.push(p);
  }
  return out;
}

function conferirTextoFixo(arq, texto, trilha) {
  conferidos += 1;
  for (const { nome, re } of SAIRAM) {
    const i = texto.split(/\r?\n/).findIndex((l) => re.test(l));
    if (i >= 0) falha(`${rel(arq)}:${i + 1} fala do que saiu (${nome}): ${texto.split(/\r?\n/)[i].trim().slice(0, 100)}`);
  }
  const ruins = comandosInexistentes(texto);
  if (ruins.length) falha(`${rel(arq)} manda rodar comando que o CLI não tem: ${[...new Set(ruins)].join(', ')}`);
  if (trilha) {
    for (const outra of TRILHAS.filter((t) => t.id !== trilha.id)) {
      if (texto.includes(`oficina-${outra.id}`)) falha(`${rel(arq)} aponta a oficina de outra trilha (oficina-${outra.id})`);
    }
  }
}

for (const t of TRILHAS) {
  const sala = path.join(REPO, t.id);
  const skills = path.join(sala, '.claude', 'skills');

  // Os arquivos que a sala precisa ter.
  const roteador = path.join(sala, 'CLAUDE.md');
  const guarda = path.join(sala, '.claude', 'guarda.md');
  for (const f of [roteador, guarda, path.join(sala, 'trilha', 'mapa.json'), ...FIXAS.map((s) => path.join(skills, s, 'SKILL.md'))]) {
    if (!fs.existsSync(f)) falha(`${rel(f)} não existe`);
  }

  // Toda skill da sala: frontmatter válido, com o nome da pasta.
  let pastas = [];
  try { pastas = fs.readdirSync(skills, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { /* sem skills */ }
  for (const nome of pastas) {
    const arq = path.join(skills, nome, 'SKILL.md');
    const texto = ler(arq);
    if (texto === null) { falha(`${rel(arq)} não existe`); continue; }
    conferidos += 1;
    const fm = frontmatter(texto);
    if (fm.erro) { falha(`${rel(arq)}: frontmatter inválido (${fm.erro})`); continue; }
    if (fm.campos.name !== nome) falha(`${rel(arq)}: name "${fm.campos.name || ''}" diferente da pasta "${nome}"`);
    if (!fm.campos.description || fm.campos.description.length < 20) falha(`${rel(arq)}: sem description (ou curta demais para o modelo saber quando carregar)`);
    if (!fm.corpo.trim()) falha(`${rel(arq)}: só frontmatter, sem corpo`);
  }

  // Nenhum texto da sala fala da escola de origem: skills, referências, mapa, roteador, guarda, bibliografia.
  const textos = [roteador, guarda, path.join(sala, 'trilha', 'mapa.json'), path.join(sala, 'REFERENCIAS.md'), ...arquivosDe(skills)];
  for (const arq of textos) {
    const texto = ler(arq);
    if (texto === null) continue;
    conferidos += 1;
    const m = mencionaOrigem(texto);
    if (m) falha(`${rel(arq)}:${m.linha} menciona a escola de origem: ${m.texto}`);
  }

  // Os textos fixos: nada do que saiu, só comandos que existem, só a oficina desta trilha.
  for (const arq of [roteador, guarda, ...FIXAS.map((s) => path.join(skills, s, 'SKILL.md'))]) {
    const texto = ler(arq);
    if (texto !== null) conferirTextoFixo(arq, texto, t);
  }

  // O guia do tutor do celular (só a Codebase tem conector): vai inteiro para o chat do app em todo começo de aula, então
  // é curto, não fala da origem nem do que saiu, e ensina as três ferramentas do conector.
  const guiaCelular = path.join(sala, 'trilha', 'guia-celular.md');
  const guia = ler(guiaCelular);
  if (t.id === 'codebase' && guia === null) falha(`${rel(guiaCelular)} não existe: o conector do celular precisa dele`);
  if (guia !== null) {
    conferirTextoFixo(guiaCelular, guia, t);
    const m = mencionaOrigem(guia);
    if (m) falha(`${rel(guiaCelular)}:${m.linha} menciona a escola de origem: ${m.texto}`);
    if (Buffer.byteLength(guia) > 6 * 1024) falha(`${rel(guiaCelular)} tem ${Buffer.byteLength(guia)} bytes; o teto é 6 KB`);
    for (const f of ['iniciar_aula', 'registrar_marcos', 'concluir_aula']) {
      if (!guia.includes(`${t.id}_${f}`)) falha(`${rel(guiaCelular)} não ensina a ferramenta ${t.id}_${f}`);
    }
  }

  // O roteador diz de que trilha é a sala.
  const r = ler(roteador);
  if (r !== null && !r.includes(t.titulo)) falha(`${rel(roteador)} não diz o nome da trilha (${t.titulo})`);

  // O tutor: a oficina desta trilha, e os dois blocos novos da aula.
  const tutor = ler(path.join(skills, 'tutor', 'SKILL.md'));
  if (tutor !== null) {
    if (!tutor.includes(`../oficina-${t.id}`)) falha(`${t.id}/.claude/skills/tutor/SKILL.md não diz onde fica a oficina (../oficina-${t.id})`);
    for (const bloco of ['## Caso real', '## Laboratório']) {
      if (!tutor.includes(bloco)) falha(`${t.id}/.claude/skills/tutor/SKILL.md não ensina o bloco \`${bloco}\` da aula`);
    }
    if (!/Onde melhorar/.test(tutor)) falha(`${t.id}/.claude/skills/tutor/SKILL.md não fecha a aula com o "Onde melhorar"`);
  }

  // A guarda só deixa o CLI passar sozinho, um comando por chamada (`node ... milestone ... && node ... nota ...` é
  // bloqueado). Texto que manda juntar comandos numa chamada leva o tutor direto para o bloqueio (ensaio de 11/12).
  for (const arq of [roteador, ...FIXAS.map((s) => path.join(skills, s, 'SKILL.md'))]) {
    const texto = ler(arq);
    const m = texto === null ? null : JUNTAR_COMANDOS.exec(texto);
    if (m) falha(`${rel(arq)} manda juntar comandos da trilha numa chamada ("${m[0]}"), e a guarda só aceita o CLI sozinho`);
  }

  // O resumo de exemplo da skill passa pelo leitor do `resumir` e sai com todas as partes, "Onde melhorar" incluído.
  const resumoSkill = ler(path.join(skills, 'resumo-da-aula', 'SKILL.md'));
  if (resumoSkill !== null) {
    const exemplo = /```[a-z]*\r?\n(## Resumo da aula[\s\S]*?)```/.exec(resumoSkill);
    if (!exemplo) falha(`${t.id}/.claude/skills/resumo-da-aula/SKILL.md não traz o exemplo do formato num bloco de código`);
    else {
      // O leitor aceita variações do título; o site e o aluno veem o nome do design, e é esse que a skill ensina.
      if (!/^### Onde melhorar\s*$/m.test(exemplo[1])) falha(`${t.id}/.claude/skills/resumo-da-aula/SKILL.md: o exemplo não tem a seção \`### Onde melhorar\` com esse nome`);
      const a = anotacoes.analisar(exemplo[1]);
      if (a.erro) falha(`${t.id}: o exemplo da resumo-da-aula não passa no leitor do resumir: ${a.erro}`);
      else {
        const r2 = anotacoes.limparTudo(a.resumo, (x) => x);
        if (!r2.ideia) falha(`${t.id}: o exemplo da resumo-da-aula sai sem a ideia`);
        for (const parte of ['topicos', 'conceitos', 'tropecos', 'melhorar', 'revisar']) {
          if (!Array.isArray(r2[parte]) || !r2[parte].length) falha(`${t.id}: o exemplo da resumo-da-aula sai sem ${parte}`);
        }
        if (r2.melhorar && r2.melhorar[0] && !r2.melhorar[0].texto) falha(`${t.id}: no exemplo, o item de "Onde melhorar" sai sem texto (a ação concreta)`);
      }
    }
  }

  // O mapa: a ementa inteira, com as unidades escritas na frente das que ainda não foram (conferir-mapa.js).
  const mapaTexto = ler(path.join(sala, 'trilha', 'mapa.json'));
  let mapa = null;
  if (mapaTexto !== null) {
    try { mapa = JSON.parse(mapaTexto); } catch (err) { falha(`${t.id}/trilha/mapa.json não é JSON válido: ${err.message}`); }
  }
  if (mapa) {
    const escritas = Object.fromEntries(pastas.map((n) => [n, ler(path.join(skills, n, 'SKILL.md'))]).filter(([, x]) => x !== null));
    const bancos = arquivosDe(path.join(sala, 'quiz')).filter((p) => path.basename(p) === 'banco').map((p) => path.basename(path.dirname(p)));
    for (const p of conferirMapa(mapa, { skills: escritas, bancos, fixas: FIXAS })) falha(`${t.id}/trilha/mapa.json: ${p}`);
  }
}

// A raiz: o README, para quem chega, e o CLAUDE.md da sessão na nuvem.
const readme = path.join(REPO, 'README.md');
const readmeTexto = ler(readme);
if (readmeTexto === null) falha('README.md da raiz não existe');
else {
  conferirTextoFixo(readme, readmeTexto, null);
  const m = mencionaOrigem(readmeTexto);
  if (m) falha(`README.md:${m.linha} menciona a escola de origem: ${m.texto}`);
  for (const [o, porque] of [
    ['trilha-aprofundamento.vercel.app', 'o domínio a liberar na rede da sessão na nuvem'],
    ['Allowed domains', 'onde se libera o domínio'],
    ['TRILHA_TOKEN', 'a variável do ambiente na nuvem'],
    ['Docker', 'o Docker dos laboratórios'],
    ['Node.js', 'o Node.js dos hooks'],
    ...TRILHAS.map((t) => [`${t.id}/`, `a pasta da trilha ${t.titulo}`]),
  ]) {
    if (!readmeTexto.includes(o)) falha(`README.md não traz ${o}: ${porque}`);
  }
}
const raiz = ler(path.join(REPO, 'CLAUDE.md'));
if (raiz !== null) {
  conferidos += 1;
  const m = mencionaOrigem(raiz);
  if (m) falha(`CLAUDE.md:${m.linha} menciona a escola de origem: ${m.texto}`);
}

// As respostas do CLI também instruem o tutor (a recusa do `concluir` sem resumo diz o que rodar).
const cli = ler(path.join(REPO, 'motor', 'scripts', 'trilha.js'));
if (cli !== null) {
  conferidos += 1;
  const m = JUNTAR_COMANDOS.exec(cli);
  if (m) falha(`motor/scripts/trilha.js manda juntar comandos da trilha numa chamada ("${m[0]}"), e a guarda só aceita o CLI sozinho`);
}

console.log(falhas ? `\n${falhas} problema(s) nos textos das salas` : `ok  ${conferidos} conferência(s) nos textos das quatro salas e da raiz`);
process.exit(falhas ? 1 : 0);
