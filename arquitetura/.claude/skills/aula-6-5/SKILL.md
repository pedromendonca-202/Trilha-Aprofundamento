---
name: aula-6-5
description: Aula 6.5 da trilha de Arquitetura, Dados sensíveis e privacidade. O aluno classifica cada campo, decide por onde o dado de saúde pode passar, cifra com a chave fora do banco sabendo o que perde, desenha o acesso de suporte com motivo e prazo e escreve como exportar e apagar um paciente e um cliente inteiro, com os artigos da LGPD conferidos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.5: Dados sensíveis e privacidade

**Goal:** o aluno classifica os dados do sistema dele, desenha por onde o dado sensível pode passar e onde nunca aparece, escolhe que campo cifrar e com que chave, e tem um procedimento para acesso de suporte, exportação e exclusão que alcança também as cópias.

Contexto para discorrer, do seu jeito: abra com um erro comum. Às 9h12 a tela de uma clínica quebrou. O Rafa abriu a ferramenta de erros e lá estava o pedido inteiro: nome, telefone e "paciente relata ansiedade, suspendeu a medicação". Ninguém invadiu nada. O laudo estava num serviço de terceiros, visível para todo o time, guardado por 90 dias, porque alguém registrou o objeto completo para facilitar a investigação. No mesmo dia, uma paciente escreveu para a clínica: "quero que apaguem tudo sobre mim". A Lúcia perguntou ao Rafa onde ficava "tudo". Ele citou o banco, e parou.

O fio da aula segue o dado: que tipo é, por onde passa, como fica guardado, quem abre e como sai. O dado de saúde muda a resposta de cada etapa. Os conceitos da LGPD, com bases legais e papéis, são da Segurança 14.1, e a engenharia de privacidade é da 14.2; aqui eles viram desenho, com o necessário para quem não fez.

**Onde a aula termina e o advogado começa.** Diga isto cedo. A aula ensina onde o dado mora, quem alcança e como sai. **Qual base legal vale**, o que o contrato promete, por quanto tempo guardar e como transferir para fora do país são perguntas para quem advoga na área. O aluno chega a essa conversa com o mapa pronto, e isso já é metade do trabalho.

## Antes de começar

- **Dado pessoal:** informação ligada a uma pessoa que dá para identificar. Telefone é; "42 consultas hoje" não é.
- **Controlador e operador:** a clínica decide por que e para que tratar o dado, e é a controladora. O Agendê trata por conta dela, e é o operador. O pedido da paciente chega à clínica, e o Agendê precisa ser capaz de cumprir.
- **Embedding:** a lista de números que representa um texto para a busca da IA. Nasceu do dado da pessoa; se o texto sai, ele sai junto.

## Como explicar

### classificar-dados

**Comece por:** uma linha da tabela de consultas: `nome, telefone, horário, especialidade, observação, valor`. "Quais são sensíveis?" Quase todos acertam `observação` e deixam `especialidade` passar.

**A ideia:** cada campo recebe uma etiqueta, e a etiqueta decide o resto: onde pode ficar, quem abre, por quanto tempo. Bastam quatro: **público**, **interno**, **pessoal** e **pessoal sensível**. A LGPD define o último numa lista fechada, e saúde está nela (art. 5º, II). A lei também trata com o mesmo rigor o dado comum que **revela** um sensível (art. 11, §1º). "Consulta com oncologista, terça às 10h" não tem laudo nenhum, e conta bastante.

**Mostre:**

| Campo | Etiqueta | Consequência |
|---|---|---|
| horário livre da agenda | público | pode ir ao site |
| nome, telefone | pessoal | só a clínica; fora do log |
| especialidade + nome | sensível, por revelar | como o laudo |
| observação, laudo | sensível | cifrado, nunca em log, IA só com necessidade |
| custo de IA por clínica | interno | só o time |

Para tratar dado sensível, a lei dá uma lista própria de hipóteses (art. 11), mais curta que a do dado comum. "Legítimo interesse" e "execução de contrato", que muita gente usa por hábito, **não** estão nela (há "exercício regular de direitos, inclusive em contrato", que é outra coisa, e mais estreita). Uma das que estão é a tutela da saúde, e ela vale exclusivamente em procedimento realizado por profissionais, serviços de saúde ou autoridade sanitária. Costuma servir à clínica. Se cobre um assistente de IA num SaaS é a primeira pergunta para o advogado.

**Onde confunde:** achar que dado sem nome é anônimo. "Paciente 381, 47 anos, Clínica Aurora, consulta às 10h12" volta a ser alguém com uma segunda tabela. Isso é **pseudônimo**: ajuda, e continua sendo dado pessoal.

**Se ele travar:** pergunte "se isto aparecesse num grupo de WhatsApp do bairro, o que aconteceria com a pessoa?".

**Para ir mais fundo:** a etiqueta serve quando mora junto do esquema, num comentário da coluna ou num arquivo que o teste lê. Aí uma coluna nova sem etiqueta falha no CI.

### minimizar-e-confinar

**Comece por:** a previsão do marco: o laudo sai do banco e vai até a tela. Onde ele deixa cópia?

**A ideia:** o dado que não existe não vaza. **Minimizar** é tratar só o necessário para aquela finalidade (art. 6º, III). **Confinar** é deixar o sensível num lugar só, e fazer o resto do sistema trabalhar com uma referência: a fila leva `consulta/912`, e não a observação.

Duas saídas escapam de quase todo mundo: o **registro** (log, rastreio, ferramenta de erro) e o **prompt**.

**Mostre:** no log, liste o que **pode** entrar. A lista do que esconder está sempre um campo atrasada.

```js
const PODE = new Set(['evento', 'tenant', 'consulta', 'status', 'ms', 'tokens'])
export const registrar = (dados) =>
  console.log(JSON.stringify(Object.fromEntries(Object.entries(dados).filter(([campo]) => PODE.has(campo)))))

registrar({ evento: 'consulta.erro', tenant: 'aurora', consulta: 912, status: 500, observacao: 'relata ansiedade' })
// {"evento":"consulta.erro","tenant":"aurora","consulta":912,"status":500}
```

E no prompt, uma pergunta por tarefa:

| Tarefa da IA | Precisa | Não precisa |
|---|---|---|
| confirmar horário | primeiro nome, dia, hora | sobrenome, especialidade, observação |
| resumir a conversa para a recepção | a conversa | telefone, CPF, histórico |
| ajudar a escrever o laudo | o texto do laudo | nome: use "a pessoa paciente" e troque de volta no servidor |

Mandar ao provedor de LLM é entregar a outra empresa, quase sempre em outro país. Saiba dizer por quanto tempo fica lá. Na API da Anthropic, em 22/12/2026, entradas e saídas são apagadas em até 30 dias, com exceções; e dá para fixar o processamento nos Estados Unidos, não no Brasil.

**Onde confunde:** o ambiente de teste. Copiar o banco de produção "só para reproduzir o bug" espalha prontuário no computador de cada pessoa do time. O mesmo vale para o conjunto de avaliação da IA feito de conversas reais: ele é cópia de dado sensível, com outro nome.

**Se ele travar:** siga o texto da observação com o dedo, da tela ao backup, e conte as paradas.

**Para ir mais fundo:** a mensagem de erro também carrega dado: o Postgres pode pôr o valor recusado no detalhe do erro. Filtre o que vai para a ferramenta de erros, e não só o seu `registrar`.

### cifrar-com-chaves

**Comece por:** "o disco do Supabase já é cifrado. Então o laudo está protegido?" Protegido de quem?

**A ideia:** a cifra de disco protege de quem leva o disco. Quem faz `select` recebe o texto aberto: quem achou uma chave vazada, uma pessoa no painel do banco, o arquivo de backup exportado. A **cifra de campo** fecha essas portas: o banco guarda bytes sem sentido, e a chave mora **fora** dele.

A forma usual é o **envelope**: uma chave de dados cifra o campo; uma chave mestra, num serviço de chaves, cifra a chave de dados. O banco guarda o campo e a chave de dados embrulhada. Sem o serviço de chaves, nada abre.

**Mostre:**

```js
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

export function cifrar(texto, chave, contexto) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', chave, iv).setAAD(Buffer.from(contexto))
  const corpo = Buffer.concat([c.update(texto), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), corpo])
}
export function decifrar(pacote, chave, contexto) {
  const d = createDecipheriv('aes-256-gcm', chave, pacote.subarray(0, 12))
    .setAAD(Buffer.from(contexto)).setAuthTag(pacote.subarray(12, 28))
  return Buffer.concat([d.update(pacote.subarray(28)), d.final()])
}

cifrar('alergia a dipirona', chaveDaAurora, 'aurora:paciente-7:observacao')
```

O `contexto` amarra o valor ao lugar dele: copiar os bytes para a linha do paciente 8 dá erro ao abrir.

O preço é concreto:

| Você perde | Saída |
|---|---|
| buscar dentro do texto, ordenar | não cifrar o que precisa de busca; ou buscar em outro lugar, com o mesmo cuidado |
| achar por valor exato (CPF) | uma coluna extra com um resumo feito com chave (HMAC) |
| abrir a lista rápido | cifrar a observação, e não a data da consulta |
| dormir sem pensar em chave | perder a chave é perder o dado: cópia da chave, em outro lugar, testada |

Escolha poucos campos: observação, laudo, documento. Há também um motivo legal: num incidente, a ANPD considera se os dados estavam **ininteligíveis** para quem os pegou (art. 48, §3º).

**Onde confunde:** cifrar com a chave numa tabela do mesmo banco. Quem leva um leva o outro. O Supabase Vault guarda a chave raiz fora, mas quem lê a view `vault.decrypted_secrets` lê tudo aberto. Ele foi feito para segredos do app, e não para a coluna de laudos.

**Se ele travar:** o cofre do hotel. Cifrar o disco é trancar a porta do prédio. Cifrar o campo é o cofre dentro do quarto, e a recepção não tem a senha.

**Para ir mais fundo:** uma chave de dados por cliente limita o estrago e responde à exigência do corporativo. Rotação, cofre e inventário de chaves são da Segurança 8.2. E o que a cifra **não** cobre: o app em si, que abre o dado o dia inteiro. Se o app foi tomado, a cifra ajuda pouco.

### acesso-de-suporte

**Comece por:** "a clínica liga: o laudo da dona Ana não abre. O que o Rafa faz hoje?" Entra no painel do Supabase e olha. Ninguém fica sabendo.

**A ideia:** por padrão, ninguém do time lê dado de cliente. Quando for inevitável, há um caminho de emergência, o **break-glass**, como o vidro do alarme: qualquer um consegue quebrar, e todos ficam sabendo. São quatro partes: motivo, aprovação de outra pessoa, prazo e registro que o cliente pode ver.

**Mostre:** a leitura só existe dentro de uma função que confere e registra antes de entregar:

```sql
create function suporte_abrir_paciente(p_quem text, p_paciente text) returns setof pacientes
language plpgsql security definer set search_path = '' as $$
declare v_acesso record;
begin
  select a.tenant_id, a.motivo into v_acesso
  from public.acessos_suporte a join public.pacientes p on p.tenant_id = a.tenant_id
  where p.id = p_paciente and a.quem = p_quem and a.aprovado_por <> a.quem and a.expira_em > now() limit 1;
  if not found then raise exception 'sem acesso de suporte aberto para este cliente'; end if;
  insert into public.auditoria (quem, acao, alvo, tenant_id, motivo)
  values (p_quem, 'suporte.leu_paciente', p_paciente, v_acesso.tenant_id, v_acesso.motivo);
  return query select * from public.pacientes where id = p_paciente;
end $$;
```

```
acessos_suporte: aurora · rafa · "chamado 812" · aprovado por lucia · expira em 1 hora
rafa abre paciente da Aurora   → vem a linha, e a auditoria ganha outra
rafa abre paciente da Praça    → sem acesso de suporte aberto para este cliente
o usuário de suporte faz select direto na tabela → permission denied
```

Sem a aprovação de outra pessoa (`aprovado_por` vazio, ou com o próprio nome), a função recusa. Tire do público a permissão de executar a função, e dê só ao usuário do painel de suporte, que informa `p_quem` a partir do login conferido.

**Onde confunde:** o botão "entrar como este cliente". É prático, e apaga o rastro: na auditoria aparece a dona da clínica lendo o laudo, e não o suporte. Se existir, registre as duas pessoas.

**Se ele travar:** pergunte o que o cliente veria se pedisse a lista de quem do seu time abriu os dados dele neste mês.

**Para ir mais fundo:** com duas pessoas, a aprovação pode virar um aviso automático à outra, que lê depois; aí a condição do `aprovado_por` sai da função. Pior é não haver registro. E o melhor suporte nem abre o dado: uma tela com situação, tamanho e erro resolve a maioria dos chamados.

### exportar-e-apagar

**Comece por:** a pergunta da Lúcia: onde fica "tudo"? Peça que ele liste. Depois comparem com a tabela.

**A ideia:** são dois pedidos diferentes. O do **titular**: uma pessoa pede acesso, cópia ou eliminação (art. 18). O do **cliente**: a clínica encerra o contrato e quer os dados dela. Nos dois, o banco é o começo. Cada cópia derivada precisa estar numa lista, com o jeito e o prazo de sumir.

**Mostre:**

| Onde | Como sai | Prazo |
|---|---|---|
| tabelas, por ordem de dependência | `delete` numa tarefa que se pode repetir | na hora |
| arquivos no storage | apagar pela API do storage, e conferir | na hora |
| embeddings e trechos | junto com o documento de origem | na hora |
| cache e memória do agente | apagar pela chave; validade curta | minutos |
| filas e tarefas pendentes | cancelar | na hora |
| logs e rastreio | não deveria haver; validade curta | 30 dias |
| conjuntos de avaliação da IA | tirar o caso | na hora |
| provedor de LLM, e-mail, WhatsApp | avisar ou esperar a retenção de cada um | o do contrato |
| backups | não se edita: expira; e a lista de excluídos roda de novo após uma restauração | 7 a 30 dias |

A última linha é a que se esquece. Restaurar o backup de ontem ressuscita quem foi apagado hoje. Guarde fora do banco a lista de identificadores excluídos, e reaplique.

Agora a surpresa. A Lei 13.787, de 2018, manda guardar o **prontuário** por no mínimo **20 anos** depois do último registro (art. 6º). Então "apague tudo sobre mim" não apaga o prontuário: apaga o resto, como mensagens de lembrete, preferências e embeddings. A própria LGPD permite conservar para cumprir obrigação legal (art. 16, I). Quem decide o que é prontuário e responde à paciente é a clínica; o seu trabalho é ter como separar uma coisa da outra. Se os dois moram na mesma coluna, ninguém consegue.

Sobre o lugar: **residência** é o país em que o dado fica. No Supabase se escolhe na criação, e São Paulo existe; mudar depois é migrar para outro projeto. A LGPD não obriga a guardar no Brasil. Ela regula a **transferência** para fora (art. 33). Até 23/12/2026, a ANPD reconheceu como adequada só a União Europeia; para fornecedor nos Estados Unidos, o caminho mais comum são as cláusulas-padrão da ANPD no contrato. Qual usar é do advogado; ter a lista de quem recebe o quê, em que país, é sua.

**Onde confunde:** marcar `excluido = true` e chamar de apagado. Serve para desfazer um clique. Não serve para o pedido da lei.

**Se ele travar:** comece pela exportação. Quem consegue exportar tudo de uma pessoa já sabe onde está tudo.

**Para ir mais fundo:** para um cliente inteiro, há um atalho: se tudo dele foi cifrado com uma chave mestra só dele, destruir essa chave torna ilegíveis também os backups. Só funciona se a chave não estiver dentro do próprio backup.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| etiqueta em todo campo; log por lista do que pode; prompt mínimo; registro de quem abriu; exclusão escrita e testada com um paciente de mentira | cifra de campo no dado de saúde, com serviço de chaves; portal para o cliente exportar sozinho | cifrar todas as colunas, e perder a busca e o relatório |

Quem já guarda laudo adianta a cifra para agora. **Sinal para mudar:** o primeiro campo de texto livre sobre saúde; um cliente que pede chave própria; ou um pedido de titular que levou mais de um dia só para achar os dados.

## Marcos

`node .claude/scripts/trilha.js milestone 6.5 <id>`:

- `classificar-dados`: ele etiqueta os campos do sistema dele e percebe o que é sensível por revelar. Caça quem acha que tirar o nome anonimiza e quem usa "legítimo interesse" para dado de saúde.
- `minimizar-e-confinar`: ele tira o sensível do log e do prompt por desenho. *Previsão, antes:* de um laudo aberto na tela, quantos lugares ficam com cópia, contando os serviços de fora? (Log, erro, cache, embedding, prompt no provedor, backup.) Caça quem copia produção para testar.
- `cifrar-com-chaves`: ele diz de quem a cifra de disco protege, escolhe poucos campos e sabe o que perde. *Aplicação:* a clínica quer cifrar o CPF e continuar buscando por ele; como? Caça a chave guardada no mesmo banco.
- `acesso-de-suporte`: ele descreve motivo, aprovação, prazo e registro, e o que o cliente vê. Caça o "entro no painel e olho".
- `exportar-e-apagar`: ele lista as cópias com o prazo de cada uma e separa prontuário do resto. *Conceito:* você apagou a paciente na segunda e restaurou o backup de domingo na terça; o que aconteceu, e o que faltou? Caça quem para no banco.

## Caso real

**Secretaria de Estado da Saúde de Santa Catarina, outubro de 2023.** A ANPD, que fiscaliza a LGPD, aplicou quatro advertências à secretaria depois de um incidente com dados de cerca de 300 mil pessoas. Entre os motivos: sistemas sem a segurança exigida (art. 49), um aviso às pessoas atingidas que saiu tarde e pouco claro (art. 48) e o relatório de impacto que a ANPD pediu e não recebeu (art. 38). A secretaria teve de avisar cada titular atingido e manter um comunicado no site por 90 dias.

Conte no fim. Repare no que a sanção cobra: além da invasão, o desenho do sistema e o que se fez depois. Pergunte: se fosse o Agendê, em quanto tempo ele diria à clínica **quais** pacientes foram atingidos? Quem tem inventário e auditoria responde em horas.

## Fluência

Em texto, no caderno: `caderno/07b-dados-sensiveis.md`, de 25 a 30 minutos, com o sistema-âncora (ou o Agendê). Só o desenho, sem nenhum dado real de pessoa. Façam as duas primeiras linhas juntos.

1. O inventário: `campo · etiqueta · base legal (ou "perguntar") · onde mora, com as cópias · quem abre · vai ao LLM? · por quanto tempo fica`.
2. A cifra: que campos, onde mora a chave mestra, o que deixa de funcionar e a saída.
3. O procedimento de exportar e apagar **um paciente** e **um cliente inteiro**, em ordem, com o que se conserva por lei.
4. Três perguntas para o advogado.

**Passa se:** todo campo pessoal tem etiqueta e base legal, ou a dúvida escrita para o advogado; o dado de saúde não aparece em log nem em rastreio; e a lista de exclusão inclui embeddings, cache, logs, conjuntos de avaliação e backups com prazo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A etiqueta do campo decide onde ele mora, quem abre e quando some.
- No log entra só o que está na lista. No prompt, só o que a tarefa precisa.
- Disco cifrado protege de quem leva o disco; cifra de campo, de quem faz `select`. A chave mora fora.
- Suporte abre com motivo, prazo e registro que o cliente vê.
- No meu sistema, a cópia de que eu tinha esquecido é ___.

Próxima: Q6, Quiz do módulo 6. Gancho: oito situações de negócios que ele não conhece, misturando o módulo inteiro. Depois vem o módulo 7, em que a peça mais imprevisível do sistema, o modelo, ganha a própria arquitetura.
