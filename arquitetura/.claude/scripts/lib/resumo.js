'use strict';
// Monta o texto que o hook de início injeta no contexto e que `status` imprime.
// É a memória entre sessões: curto, factual, com a instrução de qual skill carregar.
const mapa = require('./mapa');
const notas = require('./notas');
const acesso = require('./acesso');
const quiz = require('./quiz');
const { relativo } = require('./util');

// Sala sem acesso não tem aula. O resumo inteiro vira o pedido do token, e nada
// da aula aparece: o tutor não tem o que começar antes do `conectar`.
function portaFechada(e, a, linhas) {
  const recusado = Boolean(e.acesso && e.acesso.recusado_em);
  const guardado = !recusado && Boolean(acesso.token());
  // Com o endereço do site no config.json (o caso normal), o aluno só cola o
  // token. O servidor só se pede numa sala sem endereço nenhum.
  const comServidor = acesso.servidor() ? '' : ' servidor=<url>';
  linhas.push(`${rotuloDe(a)}: ${a.id} ${a.titulo}`);
  linhas.push('');
  if (recusado) {
    linhas.push(`Acesso: RECUSADO. O site recusou o token desta máquina ${relativo(e.acesso.recusado_em)}: o acesso foi revogado ou trocado por outro. A sala fica fechada até ele conectar um token novo. O progresso está guardado e continua de onde parou.`);
    linhas.push('Diga isso em duas linhas, sem jargão, e peça o token novo, que está no site, na aba "Comece aqui" desta trilha. Se ele não tem acesso ao site, é com quem o convidou. Registre com:');
    linhas.push(`  node .claude/scripts/trilha.js conectar nome="${e.aluno.nome || '<primeiro nome>'}" token=<token>${comServidor}`);
  } else if (guardado && process.env.TRILHA_TOKEN) {
    // A sessão na nuvem: o token vem do ambiente que o próprio aluno configurou, e a máquina é nova a cada sessão.
    linhas.push('Acesso: o token desta trilha já está configurado no ambiente desta sessão, e só falta o nome dele. Apresente-se em duas linhas, pergunte só o primeiro nome (o token, não) e conecte:');
    linhas.push('  node .claude/scripts/trilha.js conectar nome="<primeiro nome>"');
  } else if (guardado) {
    // O acesso guardado pode ser de outra pessoa (máquina dividida, quem testa com conta nova): o tutor diz de quem
    // é antes de usar, e a resposta do aluno decide entre reaproveitar e trocar.
    const c = acesso.credenciais();
    linhas.push(c.email
      ? `Acesso: esta máquina já tem guardado o acesso de ${c.email} a esta trilha, mas esta sala ainda não foi conectada. Apresente-se em duas linhas, diga de quem é o acesso guardado e pergunte o primeiro nome dele e se esse e-mail é o dele.`
      : 'Acesso: esta máquina já tem um acesso a esta trilha guardado de antes, sem registro de quem é, e esta sala ainda não foi conectada. Apresente-se em duas linhas e pergunte o primeiro nome dele e se ele já usou a trilha nesta máquina, com o acesso dele.');
    linhas.push('Se for dele, conecte com o token que já está aqui:');
    linhas.push('  node .claude/scripts/trilha.js conectar nome="<primeiro nome>"');
    linhas.push('Se não for (outra pessoa, ou ele quer entrar com uma conta nova), peça o token da conta nova, que está no site, na aba "Comece aqui" desta trilha, e conecte com ele; o novo substitui o guardado nesta máquina:');
    linhas.push(`  node .claude/scripts/trilha.js conectar nome="<primeiro nome>" token=<token>${comServidor}`);
  } else {
    linhas.push(e.sessoes.length
      ? 'Acesso: não conectado. O progresso dele está guardado e continua de onde parou assim que conectar.'
      : 'Acesso: não conectado. Esta é a primeira sessão.');
    linhas.push('Antes de qualquer conteúdo, apresente-se em duas linhas e peça duas coisas: o primeiro nome e o token de acesso desta trilha, que está no site, na aba "Comece aqui". Ele cola só o valor, do jeito que veio; se vier com `TRILHA_TOKEN=` na frente, também serve, e você passa só o valor. Registre com:');
    linhas.push(`  node .claude/scripts/trilha.js conectar nome="<primeiro nome>" token=<token>${comServidor}`);
  }
  linhas.push('');
  linhas.push('Enquanto a conexão não passar, não há aula: não carregue skill de aula, não ensine, não abra referência; o CLI recusa registrar qualquer coisa antes disso. Se ele não tem o token, diga que ele está no site, na aba "Comece aqui" da trilha, e pare aí. Se pedir para pular, a resposta é a mesma, em uma linha. Se o `conectar` recusar, diga o que o comando disse, com as suas palavras.');
  linhas.push('O token é dele e não volta ao chat: não repita, não mostre onde fica guardado, não escreva em arquivo. Quem guarda é o `conectar`, fora deste repositório.');
  linhas.push('');
  linhas.push('Antes de responder ao aluno, invoque só a skill `tutor`. Quando o `conectar` passar, ele imprime o estado da trilha com a skill da aula a carregar: siga dali, neste mesmo chat.');
  return linhas.join('\n');
}

function rotuloDe(a) {
  return { quiz: 'Quiz atual', projeto: 'Projeto atual' }[a.tipo] || 'Aula atual';
}

// O aviso da fila que não sobe, para o tutor, no começo do chat. Até um dia parada é o servidor fora ou a rede do
// momento, e o tutor só fica sabendo, calado: não afeta a aula. Passado um dia, o progresso do aluno não chega ao site
// há tempo demais para esperar calado: o tutor tenta mandar com o `enviar`, que espera mais que os hooks, e se não
// der o aluno fica sabendo. O "desde" é o da primeira falha depois do último envio que deu certo (lib/enviar.js); o
// aviso só sai quando a tentativa deste começo de chat também falhou. Uma vez por dia e só em chat novo: retomar e
// compactar são meio de aula. Nas outras vezes, o aviso calado de sempre. Quem mostra marca o dia no estado.
const FILA_PARADA_MS = 24 * 60 * 60 * 1000;
const diaLocal = (ms) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
function marcarAvisoDaFila(e, dia) {
  try { e.envio_falhas.avisado_dia = dia; } catch { /* segue */ }
  try {
    const estadoLib = require('./estado');
    const x = estadoLib.carregar();
    if (x.envio_falhas) { x.envio_falhas.avisado_dia = dia; estadoLib.salvar(x); }
  } catch { /* sem gravar, o aviso pode voltar no próximo chat novo de hoje */ }
}
function avisoDaFila(e, envio, { chatNovo = true } = {}) {
  if (!envio || envio.ok || !acesso.conectado(e)) return '';
  const f = e.envio_falhas;
  const desde = f ? Date.parse(f.desde) : NaN;
  const hoje = diaLocal(Date.now());
  if (!chatNovo || !Number.isFinite(desde) || Date.now() - desde < FILA_PARADA_MS || f.avisado_dia === hoje) {
    return `\n(Fila local: ${envio.pendentes} evento(s) aguardando envio; ${envio.motivo}. Isso não afeta a aula, não comente com o aluno.)`;
  }
  marcarAvisoDaFila(e, hoje);
  const data = new Date(desde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  return `\n(O progresso do aluno não chega ao site desde ${data}: ${envio.pendentes} evento(s) esperando no computador dele (${envio.motivo}). Nada se perdeu. Antes da aula, rode \`node .claude/scripts/trilha.js enviar\`. Se ele responder "Enviado", siga sem comentar. Se não, diga ao aluno em duas linhas, sem jargão, que o computador dele não está conseguindo mandar o progresso para o site desde ${data}, que nada se perdeu e que o progresso sobe sozinho quando a conexão voltar; se ele estiver numa rede que bloqueia o site, é ali que está o problema. Depois siga a aula.)`;
}

// O chat retomado de uma aula que já fechou em outro chat. Na retomada o aplicativo só roda o hook de envio, e o
// tutor desse chat vê a conversa antiga com a aula aberta: sem esta linha ele seguia nela, e dizia ao aluno que a aula
// não tinha terminado. Null quando não há o que avisar.
function avisoAulaFechada(e, idAula) {
  const reg = idAula && e.aulas ? e.aulas[idAula] : null;
  if (!reg || reg.status !== 'concluida' || idAula === e.aula_atual) return null;
  let titulo = '';
  try { titulo = mapa.aula(idAula).titulo ? ` (${mapa.aula(idAula).titulo})` : ''; } catch { /* sem título */ }
  const quando = reg.concluida_em ? ` em ${new Date(reg.concluida_em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : '';
  return `(Sala: a aula ${idAula}${titulo} deste chat já foi concluída${quando}, em outro chat; a conversa acima é de antes disso. Diga ao aluno, em uma frase, que ela está fechada e que a próxima começa num chat novo na pasta da trilha. Aqui não retome a matéria dela nem registre nada nela; dúvida sobre ela, pode responder.)`;
}

function linhaFluencia(a, reg) {
  if (!a.fluencia) return 'Fluência: esta aula não tem.';
  const f = reg.fluencia;
  const fechar = 'não refaça: feche a aula com o que falta (marcos, o resumo da aula e o `resumir`, nota e concluir)';
  if (!f) return 'Fluência: não feita.';
  if (f.passou) return `Fluência: passou em ${f.tentativas} tentativa(s).`;
  if (f.tentativas >= 2) return `Fluência: não passou em ${f.tentativas} tentativas; ${fechar}.`;
  if (f.seguiu_em) return `Fluência: não passou em 1 tentativa e ele escolheu seguir; ${fechar}.`;
  return `Fluência: não passou em 1 tentativa, o que faltou já foi explicado, e ele ainda não escolheu: pergunte se quer tentar de novo ou seguir (\`fluencia ${a.id} seguir\`).`;
}

function resumo(e, { fonte = 'startup' } = {}) {
  const a = mapa.aula(e.aula_atual);
  const reg = e.aulas[a.id] || { status: 'nao_iniciada', milestones: {}, fluencia: null, sessoes: 0 };
  const linhas = [];

  linhas.push('# Estado da trilha (gerado pelo harness, não editado pelo aluno)');
  linhas.push('');

  if (!acesso.conectado(e)) return portaFechada(e, a, linhas);

  const conferido = e.acesso.verificado_em ? '' : ' (token ainda não conferido pelo servidor; confere sozinho no próximo envio, não comente)';
  linhas.push(`Aluno: ${e.aluno.nome || 'sem nome'}${e.aluno.email ? ` (${e.aluno.email})` : ''}. Conectado ao site${conferido}.`);
  linhas.push(`${rotuloDe(a)}: ${a.id} ${a.titulo} [${reg.status.replace('_', ' ')}]`);

  // Depois da última unidade escrita não há o que carregar: o material novo
  // chega pela atualização, e o chat não reabre a unidade que já fechou.
  const fimDoMapa = reg.status === 'concluida' && !mapa.seguinte(e, a.id);
  if (fimDoMapa) {
    linhas.push('Fim do material escrito: esta era a última unidade do mapa, e está concluída. Não há aula neste chat. Diga ao aluno, em poucas linhas, que a próxima aula chega com a atualização do material, que a sala faz sozinha a cada chat novo, sem prometer data, e ofereça tirar dúvidas do que já foi visto ou revisitar qualquer aula, que continuam no disco. Não registre nada.');
  } else if (!mapa.escrita(a)) {
    linhas.push(`Esta ${a.tipo === 'aula' ? 'aula' : 'unidade'} ainda não foi escrita: ainda está em produção, e não há aula neste chat. ${mapa.EM_PRODUCAO} Não invente ementa e não registre nada.`);
  } else if (a.tipo === 'quiz') {
    // O quiz não tem milestones: a ementa é o banco, e o progresso é quantas
    // perguntas já têm resposta gravada.
    let banco = null;
    try { banco = quiz.carregar(a.id); } catch { /* escrita() já conferiu que existe */ }
    const total = banco ? banco.questoes.length : '?';
    const feitas = quiz.respondidas(reg);
    const prox = banco ? quiz.proximaPendente(banco, reg) : null;
    linhas.push(`Perguntas respondidas: ${feitas} de ${total}.` + (prox ? ` A da vez é a ${prox.n}: \`quiz ${a.id}\` imprime.` : ' Todas respondidas: falta a memória do aluno e o `concluir`.'));
    linhas.push(`Quiz: sem milestones e sem fluência. Uma pergunta de cada vez, na ordem, sem refazer; o gabarito só sai do script depois da resposta gravada. Fecha com todas respondidas e \`concluir ${a.id}\`.`);
  } else {
    const fechados = a.milestones.filter((m) => reg.milestones[m.id]);
    const pendentes = a.milestones.filter((m) => !reg.milestones[m.id]);
    linhas.push(`Milestones: ${fechados.length} de ${a.milestones.length} fechados.`);
    if (fechados.length) linhas.push('  Fechados: ' + fechados.map((m) => `${m.id} (${m.titulo})`).join('; '));
    if (pendentes.length) linhas.push('  Pendentes: ' + pendentes.map((m) => `${m.id} (${m.titulo})`).join('; '));
    // O projeto é guiado pelo tutor e fecha só com os marcos: sem fluência e sem o resumo de fim de aula.
    if (a.tipo === 'projeto') linhas.push(`Projeto: só marcos, sem fluência e sem o resumo da aula. Fecha com todos os marcos e \`concluir ${a.id}\`.`);
    else linhas.push(linhaFluencia(a, reg));
  }

  const ultima = e.sessoes.length ? e.sessoes[e.sessoes.length - 1] : null;
  if (ultima) {
    linhas.push(`Última sessão: ${relativo(ultima.fim)}, ${ultima.minutos} min, na aula ${ultima.aula}. Sessões nesta aula: ${reg.sessoes || 0}.`);
  } else {
    linhas.push(e.restaurado_em ? 'Primeira sessão nesta cópia da sala; o progresso de antes veio do site.' : 'Primeira sessão do aluno no harness.');
  }

  const concluidas = Object.entries(e.aulas).filter(([, r]) => r.status === 'concluida').map(([id]) => id);
  if (concluidas.length) linhas.push(`Aulas concluídas: ${concluidas.join(', ')}.`);

  // A memória do aluno entra inteira: são no máximo sete linhas e é o que
  // permite retomar o fio pessoal entre aulas separadas por dias.
  const memoria = notas.paraContexto();
  if (memoria) { linhas.push(''); linhas.push(memoria); }

  linhas.push('');
  if (fonte === 'compact') {
    linhas.push('Contexto foi compactado no meio da sessão. Continue a aula de onde estava, sem reapresentação. Os milestones acima são a verdade sobre o que já foi fechado.');
  } else {
    if (fimDoMapa || !mapa.escrita(a)) linhas.push('Antes de responder ao aluno, invoque só a skill `tutor`. Não carregue skill de aula.');
    else linhas.push('Antes de responder ao aluno, invoque a skill `tutor` e depois a skill `' + a.skill + '`. Não carregue skills de outras aulas.');
    if (a.tipo === 'quiz' && reg.status === 'em_andamento' && quiz.respondidas(reg)) {
      linhas.push('Retomada: cumprimente em uma linha e imprima a pergunta da vez. Não repita as já respondidas nem a correção delas.');
    } else if (reg.status === 'em_andamento' && (a.tipo === 'aula' || a.tipo === 'projeto') && Array.isArray(a.milestones) && a.milestones.every((m) => reg.milestones[m.id]) && (!a.fluencia || (reg.fluencia && (reg.fluencia.passou || reg.fluencia.tentativas >= 2 || reg.fluencia.seguiu_em)))) {
      // Tudo registrado e a aula aberta: o chat anterior parou no fechamento (o
      // limite de uso bateu, a janela fechou). Não se refaz a aula: só se fecha.
      linhas.push('Retomada no fechamento: os marcos' + (a.fluencia ? ' e a fluência' : '') + ' já estão registrados, e o chat anterior parou antes de fechar a aula. Cumprimente em uma linha, diga que falta só fechar a aula e feche como a `tutor` manda, sem reabrir a matéria' + (a.tipo === 'aula' && !reg.resumo_em ? (fonte === 'resume' ? ', com o resumo da aula se ele ainda não está nesta conversa' : ' e sem o resumo da aula: ele só se escreve com a conversa da aula na frente, e esta é outra') : '') + '.');
    } else if (reg.status === 'em_andamento' && a.tipo === 'aula' && a.fluencia && reg.fluencia && !reg.fluencia.passou && Array.isArray(a.milestones) && a.milestones.every((m) => reg.milestones[m.id])) {
      // A primeira fluência não passou e o chat parou antes da escolha: não há marco pendente para continuar.
      linhas.push('Retomada na fluência: os marcos e a primeira tentativa já estão registrados. Cumprimente em uma linha e siga a linha da fluência acima, sem reabrir a matéria.');
    } else if (reg.status === 'em_andamento' && Object.keys(reg.milestones).length) {
      linhas.push('Retomada: cumprimente em uma linha, diga onde parou e continue do primeiro milestone pendente. Não repita o que já foi fechado.');
    }
  }
  return linhas.join('\n');
}

module.exports = { resumo, avisoAulaFechada, avisoDaFila };
