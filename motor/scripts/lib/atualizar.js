'use strict';
// Atualização automática da sala. Roda no início de todo chat novo (hook de
// início), antes de qualquer outro módulo do harness ser carregado, para que o
// resto do hook já rode o código e leia o mapa que acabaram de chegar.
//
// Só avança quando é seguro, e nunca destrói nada: na `main`, sem arquivo
// versionado alterado, e por fast-forward. Harness mexido continua sendo
// assunto do `harness.alterado`, não de um script que apague a mudança. Sem
// rede, sem git ou com git lento, desiste em silêncio: atualizar nunca trava
// a aula.
//
// Desliga com TRILHA_ATUALIZAR=0 ou com o arquivo `trilha/sem-atualizar`
// (fora do controle de versão): é para quem desenvolve o harness numa cópia
// que não pode andar sozinha, e para os testes.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { RAIZ, TRILHA } = require('./paths');

const RAMO = 'main';
const DESLIGA = path.join(TRILHA, 'sem-atualizar');

function git(args, timeout = 3000) {
  return execFileSync('git', args, {
    cwd: RAIZ,
    encoding: 'utf8',
    timeout,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'ignore'],
    // O repositório é público: o fetch não pede credencial, e se um dia pedir,
    // falha na hora em vez de abrir janela de senha na frente do aluno.
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
  }).trim();
}

// Código que se troca no meio de uma aula sem mudar a aula: cada comando e cada
// hook lê o arquivo de novo quando roda. Skill, mapa, CLAUDE.md e settings ficam
// de fora: trocá-los com a aula andando deixa o tutor com metade das instruções
// em cada versão. Os caminhos que o git devolve são da raiz do repositório, onde
// cada trilha é uma pasta e o motor canônico mora em motor/.
const SO_CODIGO = /^(?:[^/]+\/)?\.claude\/(?:scripts|hooks)\/|^motor\//;

// Devolve { atualizada: true, de, para, commits } ou { atualizada: false, motivo }.
// Com `soCodigo` (chat retomado, 16/10), só avança se tudo o que chega é código:
// quem retoma um chat antigo ficava no código velho até abrir outro, e uma
// correção publicada no meio do dia não chegava a ele.
function atualizar({ soCodigo = false } = {}) {
  if (process.env.TRILHA_ATUALIZAR === '0' || fs.existsSync(DESLIGA)) return { atualizada: false, motivo: 'desligada' };
  let de;
  try { de = git(['rev-parse', 'HEAD']); } catch { return { atualizada: false, motivo: 'sem-git' }; }
  try {
    if (git(['symbolic-ref', '--short', 'HEAD']) !== RAMO) return { atualizada: false, motivo: 'fora-da-main' };
  } catch { return { atualizada: false, motivo: 'fora-da-main' }; }
  try {
    if (git(['status', '--porcelain', '--untracked-files=no'])) return { atualizada: false, motivo: 'alterada' };
  } catch { return { atualizada: false, motivo: 'sem-git' }; }

  try { git(['fetch', '--quiet', '--no-tags', 'origin', RAMO], 6000); } catch { return { atualizada: false, motivo: 'sem-rede' }; }

  try {
    const para = git(['rev-parse', 'FETCH_HEAD']);
    if (para === de) return { atualizada: false, motivo: 'em-dia' };
    // Cópia local à frente ou divergente (quem desenvolve, com commit sem push):
    // não é atualização, e o fast-forward recusaria de qualquer jeito.
    try { git(['merge-base', '--is-ancestor', 'HEAD', 'FETCH_HEAD']); } catch { return { atualizada: false, motivo: 'divergente' }; }
    if (soCodigo) {
      // Sem detectar renomeação: senão um arquivo movido de skills/ para scripts/
      // apareceria só pelo nome novo e passaria no filtro, apagando o original.
      const chegam = git(['diff', '--name-only', '--no-renames', 'HEAD', 'FETCH_HEAD']).split(/\r?\n/).filter(Boolean);
      if (!chegam.length || !chegam.every((f) => SO_CODIGO.test(f))) return { atualizada: false, motivo: 'meio-de-aula' };
    }
    const commits = Number(git(['rev-list', '--count', 'HEAD..FETCH_HEAD'])) || null;
    git(['merge', '--ff-only', '--quiet', 'FETCH_HEAD'], 8000);
    return { atualizada: true, de, para, commits, ...(soCodigo ? { soCodigo: true } : {}) };
  } catch {
    return { atualizada: false, motivo: 'falhou' };
  }
}

module.exports = { atualizar, DESLIGA };
