---
name: aula-14-2
description: Aula 14.2, Privacy by design, decisões automatizadas e provedores de IA. Minimizar, separar e apagar no código, o que muda quando o prompt sai do país, o direito de revisão de quem foi julgado por um sistema, rastreamento e LINDDUN. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 14.2: Privacy by design, decisões automatizadas e provedores de IA

**Goal:** o aluno implementa exclusão e retenção que apagam de verdade, decide o que vai ao provedor de LLM e com que amparo, dá caminho de revisão a quem foi afetado por uma decisão automática e acha ameaças de privacidade com o LINDDUN.

Contexto para discorrer, do seu jeito: a 14.1 fez o inventário; agora alguém clica em "excluir minha conta". O código comum marca `excluido = true`, e a pessoa continua em oito lugares. Privacy by design é o desenho em que apagar é barato: coletou-se pouco, sabe-se onde está e tudo tem prazo.

No código. Cada campo novo responde para quê e até quando. PII em tabela própria, com RLS próprio, e o resto do sistema usando só o ID: o relatório nunca a toca, e apagar é uma linha. Coluna sensível cifrada, com a chave fora do banco (8.2). Analytics e log recebem pseudônimo: identificador aleatório numa tabela à parte, não hash de email nem de CPF, que se refaz por força bruta (14.1). Desenvolvimento, preview e seed com dado sintético: cópia de produção no notebook é um segundo banco, sem RLS e sem retenção.

Retenção é um job, não uma frase na política. No Supabase, o pg_cron agenda a função que apaga o vencido; cada execução fica em `cron.job_run_details`, e job que falha calado é dado que nunca sai: alerta (13.1). Testa-se movendo a data da linha, não esperando: uma de 91 dias que some e uma de 89 que fica.

Exclusão tem ordem, porque cruza sistemas sem transação comum. Reautenticar (4.2); derrubar sessões e marcar a conta inativa; apagar os objetos pela API do Storage (por SQL some só o registro e o arquivo fica órfão; e o Supabase não apaga usuário que ainda é dono de objeto); linhas, trechos e embeddings, cache e memória do assistente; pedir a exclusão a cada provedor que guarda (email, pagamento, analytics); o usuário do Auth. O JWT já emitido vale até expirar, por isso a checagem de conta ativa da 4.2. Vai falhar no meio (6.7): cada passo pode rodar de novo, o estado fica gravado e o job retoma. O que a lei manda guardar fica só com o necessário, com motivo e prazo.

Dois lugares resistem. A trilha de auditoria não aceita UPDATE (13.1): se cada evento guarda só o pseudônimo, excluir a conta apaga a linha que o liga à pessoa, e a trilha segue inteira. Enquanto o IP ou o texto do evento apontarem alguém, ainda é dado pessoal, e tem prazo. E os backups: ninguém edita backup. Escreve-se o prazo em que o dado some de lá (no Supabase, a cópia diária alcança 7 dias no Pro, 14 no Team e até 30 no Enterprise) e guarda-se, fora do banco, a lista dos IDs excluídos para reaplicar depois de restaurar. Sem ela, a restauração da 13.3 ressuscita quem pediu para sair.

O LLM na cadeia. Mandar o chat do cliente a uma API no exterior é, em regra, transferência internacional. O art. 33 lista os caminhos; três aparecem: país ou organismo com proteção adequada (a ANPD reconheceu a União Europeia na Resolução 32/2026; os EUA, não), cláusulas-padrão da Resolução CD/ANPD 19/2024, adotadas sem mudar uma palavra (o prazo para pôr nos contratos venceu em agosto de 2025), e hipóteses como a execução de contrato com o titular, que o jurídico avalia. Banco em São Paulo não resolve: o prompt viaja sozinho. Na API da Anthropic, por exemplo, o padrão em dezembro de 2026 é processar em vários países, guardar nos EUA e apagar em até 30 dias, com exceções; confira a página do provedor dele (9.9). Antes do contrato, a engenharia: mandar o trecho e não o cadastro, trocar nome e CPF por marcador e religar na volta, no servidor. Mascarar por regex pega CPF e email, não "a moça do 302 que fez a cirurgia". E a exclusão alcança RAG, memória e cache: o embedding é o texto (9.8).

Decisão automatizada. O art. 20 dá a quem foi afetado por decisão tomada **unicamente** por tratamento automatizado o direito de pedir revisão e de receber critérios e procedimentos. Crédito, triagem de currículo, bloqueio por fraude, com ou sem LLM. Detalhe que se erra: o texto de 2018 dizia revisão "por pessoa natural", e a redação em vigor não diz mais; a ANPD ainda trabalha na regulamentação do artigo. O desenho da aula é revisão humana mesmo assim, porque rodar o mesmo modelo de novo não revisa nada. No produto: botão para pedir, fila com prazo, pessoa com poder de mudar e contexto para discordar, e o registro da decisão: dados usados, modelo e versão do prompt, resultado, motivo. A justificativa escrita pelo LLM depois é texto plausível, não a causa.

Rastreamento. Pixel é pedido do navegador a um terceiro, com URL, IP e cookie dele; numa página de agendamento com "oncologia" no endereço, a URL é dado de saúde. Fingerprint soma tela, fontes, fuso e versão: não há o que limpar. O Chrome manteve os cookies de terceiros (abril de 2025). Pelo guia da ANPD, o necessário e a medição de audiência agregada podem caber em legítimo interesse; publicidade, em geral, pede consentimento. Banner de verdade recusa tão fácil quanto aceita, e o script só carrega depois do sim.

LINDDUN é o STRIDE (1.3) da privacidade, da KU Leuven: Linking, Identifying, Non-repudiation, Detecting, Data disclosure, Unawareness and unintervenability, Non-compliance. Aqui a ameaça pode ser o próprio sistema funcionando como previsto. E há uma inversão: não-repúdio, que o STRIDE quer, aqui é ameaça, porque a prova pesa contra a pessoa. Fecha no contrato: DPA com cliente e provedores, aviso de incidente (13.2), exclusão ou devolução no fim.

Sala e oficina. A 4.2, a 6.7, a 9.8, a 9.9, a 13.1 e a 13.3 já foram dadas: referencie. Dúvida de direito vai ao jurídico, como na 14.1. Fica para depois: o processo que impede isso de se perder (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 14.2 <id>`:

- `privacidade-no-codigo`: ele descreve a ordem da exclusão e o que fica, por quê e até quando. *Previsão, antes:* a conta foi apagada na terça com tudo certo; na sexta o banco corrompe e volta o backup de segunda. O que acontece com essa pessoa? Caça quem trata exclusão como um DELETE que termina.
- `llm-suboperador`: ele decide o que vai no prompt e diz o amparo da transferência. *Conceito:* um escritório de advocacia de Manaus guarda tudo no Supabase em São Paulo e resume petições por uma API dos EUA. Há transferência internacional? Caça quem olha a região do banco e esquece a do prompt.
- `decisao-automatizada`: ele desenha pedido, fila, registro e explicação. *Aplicação:* uma imobiliária usa LLM para recusar fichas de locação; um corretor clica "confirmar" em 200 por dia. Alguém pede revisão: o que existe para mostrar? Caça quem acha que o clique tira a decisão do art. 20.
- `rastreamento`: ele abre a aba Rede do próprio site e diz o que sai, para quem e com que base.
- `linddun`: ele acrescenta ao `modelo-de-ameacas.md` ao menos três ameaças de categorias diferentes, uma sem invasor.

## Caso real

Meta e ANPD (2024). A política em vigor desde 26/06 permitia treinar IA generativa com publicações dos usuários, por legítimo interesse. Em 02/07 a ANPD suspendeu o tratamento, com multa diária de R$ 50 mil: base inadequada, pois podia haver dado sensível e quem postou anos antes não esperava esse uso; pouca transparência; oposição difícil; dados de menores sem salvaguarda. Em 30/08, com um plano de conformidade, liberou com restrições: aviso, formulário simples de oposição e nada de contas de menores até a decisão final. Lição: dado que já se tem não vem com permissão para o uso novo.

## Laboratório

Na oficina, contra o Balcão. Leia o `material.md` com ele: tem o roteiro, a ordem e o extra.

1. Rode `./balcao titular semear`, que cria um cliente de teste com rastro espalhado, e escreva a consulta de prova: tudo o que o sistema sabe dele.
2. Implemente "excluir minha conta", com retomada, e troque o ID por pseudônimo na auditoria da 13.1.
3. Crie o job de retenção dos pedidos de lojas canceladas há mais de 90 dias, com teste pgTAP dos dois lados do prazo.
4. Na triagem de pedidos suspeitos, acrescente o registro da decisão, o pedido de revisão e a tela em que uma pessoa decide.

Passa se (`./balcao verificar 14.2`): a prova não acha o titular em tabela, bucket, trecho nem cache; a auditoria guarda só o pseudônimo e continua recusando UPDATE e DELETE; a exclusão interrompida no meio termina ao rodar de novo; o job apaga 91 dias e poupa 89; a decisão pode ser revista e mostra o que usou. Ele entrega também, por escrito, o que fica nos backups e por quanto tempo.

Próxima: 15.1, Ciclo de desenvolvimento seguro para um time pequeno. Gancho: você fez uma vez, com atenção; a próxima aula faz isso acontecer quando ninguém está olhando.
