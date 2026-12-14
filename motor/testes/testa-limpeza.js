// O motor veio de outra trilha e precisa estar limpo dela: sem o nome de lá, sem o segundo Claude que dava nota, sem o
// modo do outro agente, sem a régua das práticas e sem o personagem das entrevistas. Este teste lê cada arquivo do
// motor (e as cópias dele nas pastas das trilhas, e os arquivos que o `sincronizar` gera) e falha se algum ainda traz
// uma dessas marcas, ou se um dos arquivos que saíram voltou.
//
// As palavras procuradas são montadas em pedaços, para este arquivo não acusar a si mesmo.
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..');
const MOTOR = path.join(REPO, 'motor');
const TRILHAS = ['seguranca', 'infraestrutura', 'arquitetura', 'codebase'];

const proibidas = [
  { nome: 'o número da outra trilha', re: new RegExp('(?<![0-9])' + '2' + '02' + '(?![0-9])') },
  { nome: 'avaliar', re: new RegExp('aval' + 'iar', 'i') },
  { nome: 'avaliador', re: new RegExp('aval' + 'iador', 'i') },
  { nome: 'o outro agente', re: new RegExp('co' + 'dex', 'i') },
  { nome: 'critérios', re: new RegExp('crit' + '[eé]rios', 'i') },
  { nome: 'persona', re: new RegExp('per' + 'sona', 'i') },
  { nome: 'o nome de outra escola', re: new RegExp('Math' + 'eus|turma de ' + 'outubro', 'i') },
];

// Arquivos que saíram e não voltam, relativos a motor/.
const removidos = [
  'scripts/lib/aval' + 'iador.js', 'scripts/lib/quiz-aval' + 'iador.js', 'scripts/calibrar-quizzes.js',
  'scripts/lib/entrega.js', 'scripts/lib/produto.js', 'scripts/lib/documentos.js', 'scripts/lib/fluencia-conjunto.js',
  'hooks/' + 'co' + 'dex', 'scripts/lib/' + 'co' + 'dex', 'scripts/lib/agente.js', 'scripts/lib/checar.js',
  'scripts/lib/contexto.js', 'scripts/lib/lista-de-nomes.js', 'scripts/lib/falhas.js', 'scripts/lib/conversas.js',
  'scripts/lib/horario.js', 'aval' + 'iador',
];

function arquivos(dir) {
  const out = [];
  let itens;
  try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const it of itens) {
    if (it.name === 'node_modules' || it.name === '.git') continue;
    const p = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...arquivos(p));
    else out.push(p);
  }
  return out;
}

const alvos = [...arquivos(MOTOR)];
for (const t of TRILHAS) {
  alvos.push(...arquivos(path.join(REPO, t, '.claude', 'hooks')));
  alvos.push(...arquivos(path.join(REPO, t, '.claude', 'scripts')));
  for (const f of [path.join(REPO, t, '.claude', 'settings.json'), path.join(REPO, t, '.claude', 'guarda.md'), path.join(REPO, t, 'trilha', 'config.json'), path.join(REPO, t, '.gitignore')]) {
    if (fs.existsSync(f)) alvos.push(f);
  }
}
for (const f of [path.join(REPO, '.claude', 'settings.json'), path.join(REPO, '.gitignore')]) if (fs.existsSync(f)) alvos.push(f);

let falhas = 0;
const falha = (msg) => { falhas += 1; console.log('FAIL ' + msg); };

if (!fs.existsSync(path.join(MOTOR, 'scripts', 'trilha.js'))) falha('motor/scripts/trilha.js não existe');
if (!fs.existsSync(path.join(MOTOR, 'hooks', 'inicio.js'))) falha('motor/hooks/inicio.js não existe');

for (const arq of alvos) {
  // Este arquivo monta as palavras em pedaços; o que ele lista como removido não é marca.
  if (arq === __filename) continue;
  const linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/);
  for (const { nome, re } of proibidas) {
    const i = linhas.findIndex((l) => re.test(l));
    if (i >= 0) falha(`${path.relative(REPO, arq)}:${i + 1} contém ${nome}: ${linhas[i].trim().slice(0, 120)}`);
  }
}

for (const rel of removidos) {
  if (fs.existsSync(path.join(MOTOR, rel))) falha(`motor/${rel} deveria ter saído`);
}

console.log(falhas ? `\n${falhas} problema(s) em ${alvos.length} arquivo(s)` : `ok  ${alvos.length} arquivo(s) do motor sem marca nenhuma do que saiu`);
process.exit(falhas ? 1 : 0);
