// O resumo de fim de aula: o tutor o escreve no chat e roda `resumir <aula>`, que o acha na conversa, separa as partes,
// grava em trilha/anotacoes/<aula>.json e manda `aula.resumo` ao site, de onde ele vai para a aba Anotações. Confere o
// parser (português, inglês, CRLF, título em negrito, "nenhum tropeço", link fora das referências) e o comando (acha na
// conversa do Claude, aceita arquivo só em trilha/tmp, nunca sai com erro de conteúdo para não cortar o `&&` do
// fechamento, não vale para quiz), e o que sobe (sem o markdown, sem o token).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { TOKEN, montar, desmontar } = require('./copia');

const { ws, repo: cwd } = montar();
const lib = (nome) => require(path.join(cwd, '.claude', 'scripts', 'lib', nome));
const anotacoes = lib('anotacoes');

const env = () => ({ ...process.env });
const cli = (...args) => spawnSync(process.execPath, [path.join('.claude', 'scripts', 'trilha.js'), ...args], { cwd, encoding: 'utf8', env: env() });
const hook = (nome, payload) => spawnSync(process.execPath, [path.join('.claude', 'hooks', `${nome}.js`)], { cwd, input: JSON.stringify(payload), encoding: 'utf8', env: env() });
const fila = () => lib('fila').ler();
const resumos = (aula) => fila().filter((x) => x.tipo === 'aula.resumo' && (!aula || x.dados.aula === aula));
const estado = () => JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'estado.json'), 'utf8'));
const guardado = (aula) => { try { return JSON.parse(fs.readFileSync(path.join(cwd, 'trilha', 'anotacoes', `${aula}.json`), 'utf8')); } catch { return null; } };

let falhas = 0;
function confere(titulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? 'pass' : 'FAIL'} ${titulo}${ok ? '' : `  (esperado ${JSON.stringify(esperado)}, obtido ${JSON.stringify(obtido)})`}`);
}

const URL_CURADA = 'https://www.youtube.com/watch?v=LPZh9BOjkQs&hl=en&persist_hl=1';
const RESUMO = `Fechou a fluência: você achou o número que não fechava e pediu a conta fora do modelo.

## Resumo da aula 1.4 · Onde o LLM erra

> **A ideia:** o modelo completa o padrão mais provável, e por isso erra com confiança onde a resposta é específica e rara.

### O que foi explicado
- **Como o modelo escreve.** Ele prevê um pedaço por vez a partir do que está na janela. *No seu caso:* a versão da biblioteca que não existia.
- Por que ele erra com confiança — onde a resposta é rara, o plausível vence o certo.

### Conceitos
- **Próximo token.** O modelo escreve um pedaço por vez, o mais provável dado o que está na janela. *No seu caso:* foi o que explicou a versão inventada da biblioteca.
- **Alucinação.** Não é mentira nem falta de dado: é o mecanismo completando com o plausível.
- **Sicofância** — a tendência de concordar com quem pergunta.

### Onde você tropeçou
- **Achou que o modelo pesquisa na internet para responder.** Você escreveu: "ele vai no google e traz a resposta". **O certo:** sem ferramenta de busca, ele responde do que aprendeu até a data de corte. **Como corrigir:** pergunte se a resposta depende de algo recente; se depende, peça a fonte.
- **Tratou "sim, está ótimo" como confirmação.**
  **O certo:** concordância é o padrão do modelo, não evidência.
  **Para não repetir:** pergunte neutro: "quais são os problemas disso?"

### Para revisar
- **Não-determinismo.** Rode o mesmo prompt duas vezes e compare. [Vídeo do 3Blue1Brown](${URL_CURADA})
- [Um blog qualquer](https://exemplo.com/inventado) — link que não está nas referências.

Na próxima aula, a 1.5, a gente fala de prompt como interface. Ela abre num chat novo.`;

// --- 1. O parser ---
const curadas = anotacoes.urlCurada(anotacoes.urlsCuradas());
const r = anotacoes.analisar(RESUMO, { urlOk: curadas });
confere('o que foi explicado: título do negrito e do travessão, parágrafo inteiro com o rótulo dentro', r.resumo.topicos.map((x) => [x.titulo, x.texto]), [['Como o modelo escreve', 'Ele prevê um pedaço por vez a partir do que está na janela. *No seu caso:* a versão da biblioteca que não existia.'], ['Por que ele erra com confiança', 'Onde a resposta é rara, o plausível vence o certo.']]);
confere('o tópico tem id com prefixo próprio', r.resumo.topicos.every((x) => /^e-[0-9a-f]{8}$/.test(x.id)), true);
confere('acha a ideia sem o rótulo', r.resumo && r.resumo.ideia, 'O modelo completa o padrão mais provável, e por isso erra com confiança onde a resposta é específica e rara.');
confere('três conceitos, com o termo do negrito e o do travessão', r.resumo.conceitos.map((c) => c.termo), ['Próximo token', 'Alucinação', 'Sicofância']);
confere('"No seu caso" vira campo próprio', [r.resumo.conceitos[0].no_seu_caso, r.resumo.conceitos[0].texto], ['Foi o que explicou a versão inventada da biblioteca.', 'O modelo escreve um pedaço por vez, o mais provável dado o que está na janela.']);
const t0 = r.resumo.tropecos[0];
confere('tropeço: título, fala sem aspas, o certo e como corrigir', [t0.titulo, t0.fala, t0.certo, t0.corrigir], ['Achou que o modelo pesquisa na internet para responder', 'ele vai no google e traz a resposta', 'Sem ferramenta de busca, ele responde do que aprendeu até a data de corte.', 'Pergunte se a resposta depende de algo recente; se depende, peça a fonte.']);
confere('tropeço com os rótulos em linhas recuadas, e "Para não repetir" é como corrigir', [r.resumo.tropecos[1].certo, r.resumo.tropecos[1].corrigir], ['Concordância é o padrão do modelo, não evidência.', 'Pergunte neutro: "quais são os problemas disso?"']);
confere('o link das referências fica; o inventado sai e vira aviso', [r.resumo.revisar[0].link && r.resumo.revisar[0].link.url, r.resumo.revisar[1].link, r.avisos.some((a) => /exemplo\.com/.test(a))], [URL_CURADA, null, true]);
confere('o item que começa pelo link tem o título dele como tópico', r.resumo.revisar[1].topico, 'Um blog qualquer');
confere('a despedida depois do resumo não entra nele', /próxima aula/.test(JSON.stringify(r.resumo)) || /próxima aula/.test(r.markdown), false);
confere('ids estáveis e com o prefixo da parte', [r.resumo.conceitos[0].id, anotacoes.analisar(RESUMO).resumo.conceitos[0].id === r.resumo.conceitos[0].id].map((x, i) => (i ? x : /^c-[0-9a-f]{8}$/.test(x))), [true, true]);

const nenhum = anotacoes.analisar('## Resumo da aula 1.1 · X\n\n> Ideia curta.\n\n### Conceitos\n- **A.** b.\n\n### Onde você tropeçou\nNenhum tropeço que valha registrar nesta aula.\n\n### Para revisar\n- **C.** d.\n\nAté a próxima.');
confere('resumo sem "O que foi explicado" ainda vale, com aviso', [nenhum.resumo.topicos.length, nenhum.avisos.includes('sem "O que foi explicado"')], [0, true]);
const soTopicos = anotacoes.analisar('## Resumo da aula 1.1 · X\n\n#### O que vimos\n- **A.** b.\n\nAté.');
confere('só com o que foi explicado também é resumo, e "O que vimos" é a mesma seção', [soTopicos.erro, soTopicos.resumo && soTopicos.resumo.topicos.length], [undefined, 1]);
confere('"Nenhum tropeço" é lista vazia, e o "Até a próxima" fica de fora', [nenhum.resumo.tropecos.length, nenhum.resumo.revisar.map((x) => x.texto)], [0, ['D.']]);

// Um tópico em negrito que começa por "Por que": o parser o tomava pelo rótulo "Por quê" e não separava o tópico.
const real = anotacoes.analisar('## Resumo da aula 1.4 · Onde o LLM erra\n\n> **A ideia:** a palavra dele nunca é prova.\n\n### Conceitos\n- **Próximo token.** Um pedaço por vez.\n\n### Para revisar\n- **Por que o modelo chuta.** A analogia da prova de múltipla escolha explica o mecanismo. [Por que os modelos de linguagem alucinam?](https://openai.com/pt-BR/index/why-language-models-hallucinate/)\n- **Hábitos de verificação.** Quatro hábitos para verificar.');
confere('tópico que começa por "Por que" é tópico, não rótulo', [real.resumo.revisar[0].topico, real.resumo.revisar[0].texto, Boolean(real.resumo.revisar[0].link)], ['Por que o modelo chuta', 'A analogia da prova de múltipla escolha explica o mecanismo.', true]);
confere('e o rótulo "Por quê:" de verdade continua valendo', anotacoes.partes('**Tópico.** Texto. **Por quê:** porque sim.').campos.porque, 'porque sim.');

const marca = anotacoes.analisar('## Resumo da aula 1.4 · x\n\n> **A ideia:** iFood primeiro.\n\n### Conceitos\n- **Termo.** eBay depois. *No seu caso:* começa minúsculo.');
confere('o texto depois de um rótulo começa em maiúscula, e iFood e eBay ficam como estão', [marca.resumo.ideia, marca.resumo.conceitos[0].texto, marca.resumo.conceitos[0].no_seu_caso], ['iFood primeiro.', 'eBay depois.', 'Começa minúsculo.']);

const crlf = anotacoes.analisar(RESUMO.replace(/\n/g, '\r\n'), { urlOk: curadas });
confere('texto com CRLF dá o mesmo resultado', JSON.stringify(crlf.resumo), JSON.stringify(r.resumo));

const negrito = anotacoes.analisar('## Resumo da aula 2.1 · Y\n\n> Uma ideia.\n\n**Conceitos**\n- **Rota.** Um caminho.\n\n**Onde você tropeçou**\n- **Misturou rota com página.** **O certo:** rota é o endereço. **Como corrigir:** olhe a pasta app.\n\nTchau!');
confere('títulos de seção só em negrito valem', [negrito.resumo.conceitos.length, negrito.resumo.tropecos.length, negrito.resumo.tropecos[0].certo], [1, 1, 'Rota é o endereço.']);

const ingles = anotacoes.analisar('## Lesson summary 1.4 · Where the LLM fails\n\n> **The idea:** it completes the most likely pattern.\n\n### Concepts\n- **Hallucination.** Plausible completion. *In your case:* the made-up version.\n\n### Where you stumbled\n- **Treated agreement as proof.** You wrote: "it said yes". **The right way:** agreement is the default. **How to fix:** ask neutrally.\n\n### To review\n- **Sycophancy.** Why it matters.\n\nSee you next time.');
confere('em inglês também', [ingles.resumo.ideia, ingles.resumo.conceitos[0].no_seu_caso, ingles.resumo.tropecos[0].fala, ingles.resumo.tropecos[0].corrigir, ingles.resumo.revisar.length], ['It completes the most likely pattern.', 'The made-up version.', 'it said yes', 'Ask neutrally.', 1]);

confere('sem cabeçalho, erro', Boolean(anotacoes.analisar('### Conceitos\n- **A.** b.').erro), true);
confere('"resumo do que vimos" no meio da aula não é o resumo', anotacoes.localizar('## Resumo do que vimos até aqui\n- a'), null);
confere('o resumo de outra aula não serve para esta', anotacoes.ultimoResumo(['## Resumo da aula 1.3 · x\n> a\n### Conceitos\n- **a.** b'], '1.4'), null);
confere('o último resumo da aula é o que vale', /segunda/.test(anotacoes.ultimoResumo(['## Resumo da aula 1.4 · x\n> primeira\n### Conceitos\n- **a.** b', 'nada', '## Resumo da aula 1.4 · x\n> segunda\n### Conceitos\n- **a.** b'], '1.4')), true);

// Formatos que um modelo escreve e que o parser precisa aguentar.
const nenhumCriterio = anotacoes.analisar('## Resumo da aula 1.3 · V\n\n> Ideia.\n\n### Conceitos\n- **A.** b.\n\n### Onde você tropeçou\n- **Nenhum critério de pronto.** Você escreveu: "ta bom". **O certo:** pronto é o que uma máquina confere. **Como corrigir:** escreva o teste antes.\n\nAté a próxima.');
confere('"**Nenhum critério de pronto.**" é um tropeço, não a frase de "nenhum tropeço"', [nenhumCriterio.resumo.tropecos.length, nenhumCriterio.resumo.tropecos[0] && nenhumCriterio.resumo.tropecos[0].titulo], [1, 'Nenhum critério de pronto']);
const regua = anotacoes.analisar('## Resumo da aula 1.4 · x\n\n---\n\n> A ideia.\n\n### Conceitos\n- **A.** b.\n\n---\n\n### Onde você tropeçou\n- **T.** **O certo:** c.\n\n---\n\nTchau!');
confere('régua (---) entre seções não corta o resumo; depois da última, encerra', [regua.resumo && regua.resumo.ideia, regua.resumo && regua.resumo.tropecos.length, /Tchau/.test(JSON.stringify(regua.resumo))], ['A ideia.', 1, false]);
const sub = anotacoes.analisar('## Resumo da aula 1.4 · x\n\n> I.\n\n### Conceitos\n- **A.** b.\n\n### Onde você tropeçou\n- **Tratou concordância como prova.**\n  - Você escreveu: "ele disse que sim"\n  - **O certo:** concordância é o padrão.\n\n  **Como corrigir:** pergunte neutro.\n- **Segundo.** **O certo:** x.\n\n### Para revisar\n- **Sicofância.** Por que importa.\n[Vídeo](https://www.youtube.com/watch?v=LPZh9BOjkQs&hl=en&persist_hl=1)\n- **Outro.** y.\n\nAté!');
confere('subitens e linha recuada depois de uma em branco continuam o tropeço de cima', [sub.resumo.tropecos.length, sub.resumo.tropecos[0].fala, sub.resumo.tropecos[0].certo, sub.resumo.tropecos[0].corrigir], [2, 'ele disse que sim', 'Concordância é o padrão.', 'Pergunte neutro.']);
confere('link sozinho na linha de baixo é do item, e o item seguinte não se perde', [sub.resumo.revisar.length, Boolean(sub.resumo.revisar[0].link), sub.resumo.revisar[1] && sub.resumo.revisar[1].topico], [2, true, 'Outro']);
const anterior = 'Antes de seguir:\n\n## Resumo da aula anterior\n\nVocê lembra do critério de pronto? Hoje a gente usa isso.';
confere('"Resumo da aula anterior" no meio da aula não é o resumo', anotacoes.localizar(anterior), null);
confere('cabeçalho sem nenhuma seção não é resumo', anotacoes.localizar('## Resumo da aula 1.4 · x\n\nSó um parágrafo.'), null);
const linksFora = anotacoes.analisar(`## Resumo da aula 1.4 · x\n\n> Veja [aqui](https://exemplo.com/a) e https://exemplo.com/b.\n\n### Conceitos\n- **A.** Explicado em [um blog](https://exemplo.com/c) e no [vídeo](${URL_CURADA}).`, { urlOk: curadas });
confere('link fora das referências sai de todo campo (fica o texto); o curado fica', [linksFora.resumo.ideia, /exemplo\.com/.test(JSON.stringify(linksFora.resumo)), linksFora.resumo.conceitos[0].texto.includes(URL_CURADA)], ['Veja aqui e.', false, true]);

// --- 2. A conversa do Claude: o comando lê o texto do tutor, não o do aluno nem a saída dos comandos ---
const jsonlClaude = [
  { type: 'user', message: { role: 'user', content: 'ele vai no google e traz a resposta' } },
  { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: RESUMO }, { type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'node .claude/scripts/trilha.js resumir 1.4 && node .claude/scripts/trilha.js concluir 1.4' } }] } },
  { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'Aula 1.4 concluída.' }] } },
  { type: 'user', message: { role: 'user', content: '## Resumo da aula 1.4 · colado pelo aluno\n\n### Conceitos\n- **Falso.** Não é do tutor.' } },
].map((o) => JSON.stringify(o)).join('\n');
const textos = anotacoes.textosDoClaude(jsonlClaude);
confere('o texto do Claude sai da conversa, e o que o aluno colou não', [textos.length, /Não é do tutor/.test(textos.join('\n')), Boolean(anotacoes.ultimoResumo(textos, '1.4'))], [1, false, true]);

// --- 3. O comando ---
cli('dev', 'reset', '--forcar');
cli('conectar', 'nome=Cobaia', `token=${TOKEN}`);
cli('dev', 'ir', '1.4');
const chat = path.join(ws, 'chat-14.jsonl');
const comToken = RESUMO.replace('que não existia.', `que não existia; o token=${TOKEN} que ele colou.`);
fs.writeFileSync(chat, jsonlClaude.replace(JSON.stringify(RESUMO).slice(1, -1), JSON.stringify(comToken).slice(1, -1)));
hook('inicio', { session_id: 'aula14', source: 'startup', transcript_path: chat });
hook('atividade', { session_id: 'aula14', transcript_path: chat });

const antes = fila().length;
const ok = cli('resumir', '1.4');
confere('resumir acha o resumo na conversa e sai com sucesso', [ok.status, /registrado: 2 tópicos explicados, 3 conceitos, 2 tropeços, 0 pontos a melhorar, 2 itens para revisar/.test(ok.stdout)], [0, true]);
confere('o aviso do link inventado vai para o tutor, não para o aluno', /Não comente com o aluno/.test(ok.stdout) && /exemplo\.com/.test(ok.stdout), true);
const g = guardado('1.4');
confere('grava trilha/anotacoes/1.4.json com título e módulo do mapa', [g && g.aula, g && g.titulo, g && g.modulo, g && g.conceitos.length, g && g.fonte], ['1.4', 'Onde o LLM erra', 1, 3, 'conversa']);
const ev = resumos('1.4');
confere('enfileira aula.resumo uma vez', [fila().length - antes >= 1, ev.length], [true, 1]);
const dados = ev[0] ? ev[0].dados : {};
confere('o evento leva as partes e não o markdown', [dados.versao, dados.titulo, Array.isArray(dados.tropecos), (dados.topicos || []).length, 'markdown' in dados], [1, 'Onde o LLM erra', true, 2, false]);
confere('o token colado no chat sai do evento e do arquivo', [JSON.stringify(dados).includes(TOKEN), JSON.stringify(g).includes(TOKEN), /\[token omitido\]/.test(JSON.stringify(dados))], [false, false, true]);
confere('o estado marca quando o resumo foi registrado', Boolean(estado().aulas['1.4'] && estado().aulas['1.4'].resumo_em), true);

const de_novo = cli('resumir', '1.4');
confere('rodar de novo substitui e manda outro evento', [de_novo.status, resumos('1.4').length], [0, 2]);

const doQuiz = cli('resumir', 'Q1');
confere('quiz não tem resumo, e o comando não sai com erro', [doQuiz.status, /não é aula/.test(doQuiz.stdout), resumos('Q1').length], [0, true, 0]);
const inexistente = cli('resumir', '9.9');
confere('aula que não existe: mensagem, sem erro', [inexistente.status, /não registrado/.test(inexistente.stdout)], [0, true]);

cli('dev', 'ir', '1.5');
fs.writeFileSync(path.join(ws, 'chat-15.jsonl'), JSON.stringify({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: 'Fechamos. Até a próxima!' }] } }));
hook('inicio', { session_id: 'aula15', source: 'startup', transcript_path: path.join(ws, 'chat-15.jsonl') });
hook('atividade', { session_id: 'aula15', transcript_path: path.join(ws, 'chat-15.jsonl') });
const nada = cli('resumir', '1.5');
confere('sem resumo no chat: sai com sucesso (o && do fechamento segue) e explica o arquivo', [nada.status, /trilha\/tmp\/resumo-1\.5\.md/.test(nada.stdout), resumos('1.5').length], [0, true, 0]);
const encadeado = spawnSync(process.platform === 'win32' ? 'cmd' : 'sh', process.platform === 'win32' ? ['/c', `node .claude\\scripts\\trilha.js resumir 1.5 && echo SEGUIU`] : ['-c', 'node .claude/scripts/trilha.js resumir 1.5 && echo SEGUIU'], { cwd, encoding: 'utf8', env: env() });
confere('no && do fechamento, o comando seguinte roda', /SEGUIU/.test(encadeado.stdout), true);

const fora = path.join(ws, 'resumo-fora.md');
fs.writeFileSync(fora, RESUMO.replace('1.4', '1.5'));
const recusado = cli('resumir', '1.5', `arquivo=${fora}`);
confere('arquivo fora de trilha/tmp é recusado sem erro', [recusado.status, /precisa estar em trilha\/tmp/.test(recusado.stdout), resumos('1.5').length], [0, true, 0]);
fs.mkdirSync(path.join(cwd, 'trilha', 'tmp'), { recursive: true });
fs.writeFileSync(path.join(cwd, 'trilha', 'tmp', 'resumo-1.5.md'), RESUMO.replace('1.4', '1.5'));
const doArquivo = cli('resumir', '1.5', 'arquivo=trilha/tmp/resumo-1.5.md');
confere('arquivo em trilha/tmp vale', [doArquivo.status, resumos('1.5').length, guardado('1.5') && guardado('1.5').fonte], [0, 1, 'arquivo']);

// O disco que não grava (um arquivo no lugar da pasta trilha/anotacoes, como um antivírus segurando a pasta): o
// comando dá recado e sai com sucesso, e o && do fechamento segue.
fs.rmSync(path.join(cwd, 'trilha', 'anotacoes'), { recursive: true, force: true });
fs.writeFileSync(path.join(cwd, 'trilha', 'anotacoes'), 'não é pasta');
const travado = spawnSync(process.platform === 'win32' ? 'cmd' : 'sh', process.platform === 'win32' ? ['/c', 'node .claude\\scripts\\trilha.js resumir 1.5 arquivo=trilha/tmp/resumo-1.5.md && echo SEGUIU'] : ['-c', 'node .claude/scripts/trilha.js resumir 1.5 arquivo=trilha/tmp/resumo-1.5.md && echo SEGUIU'], { cwd, encoding: 'utf8', env: env() });
confere('gravar o resumo falhou: recado, sucesso, e o comando seguinte roda', [/não registrado/.test(travado.stdout), /SEGUIU/.test(travado.stdout)], [true, true]);
fs.rmSync(path.join(cwd, 'trilha', 'anotacoes'), { force: true });

const gi = fs.readFileSync(path.join(cwd, '.gitignore'), 'utf8');
confere('trilha/anotacoes/ fica fora do git', /^trilha\/anotacoes\/$/m.test(gi), true);

cli('dev', 'reset', '--forcar');
confere('dev reset apaga os resumos guardados', fs.existsSync(path.join(cwd, 'trilha', 'anotacoes')), false);

desmontar(ws);
if (falhas) { console.log(`\n${falhas} falha(s)`); process.exit(1); }
console.log('\ntudo certo');
