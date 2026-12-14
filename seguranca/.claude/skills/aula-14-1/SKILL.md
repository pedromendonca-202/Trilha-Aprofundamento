---
name: aula-14-1
description: Aula 14.1, LGPD para quem constrói. O que é dado pessoal e sensível, a base legal de cada tratamento, controlador, operador e suboperador, os direitos do titular como funcionalidade do produto e o que os arts. 46 e 48 e o ECA Digital cobram de quem faz software. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 14.1: LGPD para quem constrói

**Goal:** o aluno classifica os dados pessoais do sistema dele, diz por que pode tratar cada um, sabe se é controlador ou operador em cada projeto, lista os provedores como parte da cadeia e planeja acesso, correção e exclusão como funcionalidade, não como email para o suporte.

Contexto para discorrer, do seu jeito: a trilha protegeu dados; esta aula pergunta se ele podia tê-los. Dado que nunca foi coletado não vaza: minimizar é a defesa mais barata que há.

Os conceitos. Dado pessoal é informação de pessoa identificada **ou identificável**: CPF, mas também IP, ID de usuário, histórico de pedidos, o texto que o cliente escreveu no chat. Sensível (art. 5, II) é uma lista: origem racial ou étnica, religião, política, filiação a sindicato ou a organização desse tipo, saúde, vida sexual, genético, biométrico. CPF e cartão não estão nela; já "dieta para diabético" num campo de observação **revela** saúde e conta (art. 11, § 1º). Anonimizado sai da lei só se não puder ser revertido com esforço razoável (art. 12). Pseudonimizado continua dentro: trocou o nome por código, mas alguém guarda a chave. Hash de CPF é o erro clássico: dos 11 dígitos, 2 são de conferência, então há 1 bilhão de combinações, e testar todas é trabalho de minutos (3.3). Tratamento é qualquer operação: coletar, guardar, ler, apagar e mandar ao LLM.

Princípios (art. 6) em código: finalidade é não usar o email do pedido para marketing; necessidade é não ter a coluna; responsabilização é conseguir provar. Cada tratamento precisa de uma base legal por finalidade. As dez do art. 7 não têm hierarquia; num SaaS aparecem quatro. Execução de contrato: o endereço para entregar. Obrigação legal: o registro fiscal, o log de acesso do Marco Civil (13.1). Legítimo interesse: prevenção a fraude, segurança; pede o teste de balanceamento escrito, que o guia da ANPD divide em finalidade, necessidade, e balanceamento com salvaguardas. Consentimento: livre, informado, para finalidade determinada, revogável a qualquer momento, com a prova a cargo do controlador; autorização genérica é nula (art. 8). Por isso ele fica para o que o usuário pode mesmo recusar. Para dado sensível a lista é outra (art. 11): nela não há legítimo interesse, e o consentimento é específico e destacado.

Papéis. Controlador decide para quê; operador trata em nome dele, seguindo instruções (art. 39). O papel é por tratamento. No SaaS dele, ele é controlador das contas dos lojistas e operador dos dados dos clientes das lojas. No sistema que opera para um cliente, costuma ser operador, e escolher o banco não muda isso: o guia da ANPD aceita o meio técnico nas mãos do operador. Usar o dado para fim próprio muda: o operador que sai das instruções responde como controlador (art. 42). Suboperador não está na lei; é o nome do guia para quem o operador contrata (Supabase, Vercel, o provedor de LLM, o de email), com autorização do controlador, que pode estar no contrato. Daí o inventário de provedores: o que recebe, país, DPA, relatório de segurança (SOC 2 ou equivalente).

Direitos (art. 18) viram rotas: confirmar e exportar, corrigir, portar, saber com quem foi compartilhado, revogar, eliminar. Acesso tem prazo: resposta simplificada na hora, declaração completa em até 15 dias (art. 19). E a rota de exportar é o melhor jeito de levar uma conta inteira: sessão recente e reautenticação (4.2). Eliminar não é absoluto: o art. 16 permite guardar o que outra lei obriga. Apagar de verdade alcança tabelas, Storage, embeddings, logs e provedores, com prazo escrito para os backups (14.2).

Segurança é obrigação legal. O art. 46 manda adotar medidas técnicas e administrativas desde a concepção do produto: é a trilha inteira. O 48 é a comunicação de incidente (13.2). O 37 pede registro das operações a controlador e operador: é o inventário da fluência. O relatório de impacto (RIPD, art. 38) a ANPD pode exigir do controlador. Sanção: multa de até 2% do faturamento no Brasil, limitada a R$ 50 milhões por infração, e também bloqueio e eliminação dos dados (art. 52), que param um SaaS antes da multa. Agente de pequeno porte (Resolução CD/ANPD 2/2022: microempresa, MEI, startup, pessoa natural, até um teto de receita) tem registro simplificado, prazo em dobro e dispensa de encarregado, desde que mantenha um canal para o titular. Perde isso se fizer tratamento de alto risco: um critério geral (larga escala, ou afetar significativamente direitos) mais um específico (tecnologia emergente, decisão só automatizada, dado sensível, menor ou idoso). Base legal e direitos não se dispensam.

Menores: o art. 14 manda tratar no melhor interesse deles. O ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026) alcança produto direcionado a menores de 18 **ou de acesso provável** por eles: verificação de idade sem autodeclaração para conteúdo impróprio, contas de até 16 anos ligadas a um responsável, nada de perfil para publicidade, multa de até 10% do faturamento do grupo no Brasil. O guia da ANPD de outubro de 2026 presume acesso provável em sistemas que geram conteúdo a partir de instruções em linguagem natural: chatbot aberto ao público leva essa pergunta ao jurídico.

Sala, sem oficina, com fluência em texto. A 9.8 (embedding é dado), a 9.9 (termos do provedor), a 13.1 (log) e a 13.2 (comunicar) já foram dadas: referencie. Fica para depois: exclusão no código, transferência internacional e decisão automatizada (14.2).

## Antes de começar

Diga uma vez: você ensina o que a lei pede do sistema; base legal em caso duvidoso, contrato e enquadramento no ECA Digital são do jurídico. Quando ele trouxer um caso assim, ajude a escrever a pergunta, não dê o parecer.

## Marcos

`node .claude/scripts/trilha.js milestone 14.1 <id>`:

- `conceitos`: ele classifica os dados do sistema dele, inclusive os que moram em texto livre. *Previsão, antes:* uma academia de Natal troca o CPF dos alunos pelo SHA-256 do CPF antes de mandar a planilha de presença para uma consultoria e diz que está anônima. Está? Caça quem confunde esconder o valor com cortar o caminho de volta.
- `bases-legais`: ele dá uma base a cada par dado e finalidade, e sabe por que consentimento não é o padrão.
- `papeis-e-provedores`: ele diz o papel dele por tratamento e lista os suboperadores. *Conceito:* você construiu e opera o sistema de uma rede de pet shops e quer usar as conversas do chat para ajustar um modelo que vai vender a outras redes. O que muda no seu papel? Caça quem acha que papel se define uma vez no contrato e não pelo uso.
- `direitos-como-feature`: ele descreve exportar, corrigir e excluir como rotas, com prazo e reautenticação. *Aplicação:* chega ao suporte, de um endereço fora do cadastro: "pela LGPD, me mandem tudo o que têm sobre mim", com nome e CPF. O que o sistema e a pessoa fazem? Caça quem entrega os dados para não perder o prazo, e quem ignora o pedido.
- `obrigacao`: ele liga a trilha aos arts. 46 e 48, sabe o que o pequeno porte alivia e o que não, e reconhece quando o ECA Digital entra na conversa.

## Caso real

Telekall Infoservice, a primeira multa da ANPD (publicada em 06/07/2023). A denúncia: oferta de uma lista de contatos de WhatsApp de eleitores para a campanha municipal de 2020 em Ubatuba (SP). A ANPD concluiu que o tratamento não tinha base legal (art. 7) e que a empresa descumpriu deveres com a fiscalização: duas multas, cada uma limitada a 2% do faturamento bruto, R$ 14.400 no total. Pela falta de encarregado (art. 41) veio advertência: o pequeno porte dispensaria, mas ela não provou que não fazia tratamento de alto risco. Lição: não houve invasão. O problema era tratar a lista, e a conta chegou a uma microempresa.

## Fluência

Em texto, aqui no chat: o inventário de dados do sistema dele (ou do Balcão). Uma linha por dado pessoal e finalidade: base legal, onde mora (tabela, bucket, log, embeddings, provedor), quem acessa, retenção, como é apagado. Depois, o papel dele e o inventário de provedores: o que recebe, país, DPA, relatório de segurança. Passa se toda linha tem base legal e prazo (com "jurídico" anotado onde a dúvida é de direito, junto da hipótese dele); se log e texto livre do chat aparecem; se todo provedor que toca o dado está na lista com o papel e o país conferido na página dele; e se ele aponta ao menos um dado que deixaria de coletar. Registre com `fluencia 14.1 passou|nao-passou <tentativas>`. Ele guarda: a 14.2 apaga a partir dessa lista.

Próxima: 14.2, Privacy by design, decisões automatizadas e provedores de IA. Gancho: o inventário diz onde o dado está; na próxima alguém clica em "excluir minha conta", e o sistema tem de achar tudo.
