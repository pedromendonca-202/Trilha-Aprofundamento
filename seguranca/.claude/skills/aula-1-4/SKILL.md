---
name: aula-1-4
description: Aula 1.4, Ética, lei e as regras do laboratório. O que o art. 154-A do Código Penal diz, o que é autorização por escrito, como reportar uma falha achada em sistema alheio, onde treinar legalmente e por que só dado sintético entra na oficina. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.4: Ética, lei e as regras do laboratório

**Goal:** o aluno sabe o que a lei brasileira chama de invasão e por que "estava aberto" não é autorização, escreve um termo de autorização com escopo antes de testar o sistema de um cliente, sabe reportar uma falha achada sem querer sem explorá-la, conhece os lugares onde atacar é permitido e trata dado real como coisa que não entra na oficina.

Contexto para discorrer, do seu jeito: a partir da próxima aula ele ataca de verdade, então esta vem antes. O art. 154-A do Código Penal, criado pela Lei 12.737/2012, pune quem invade "dispositivo informático de uso alheio, conectado ou não à rede de computadores, com o fim de obter, adulterar ou destruir dados ou informações sem autorização expressa ou tácita do usuário do dispositivo ou de instalar vulnerabilidades para obter vantagem ilícita". São duas finalidades: mexer em dado sem autorização, ou deixar uma porta aberta para lucrar com ela. Até 2021 o texto exigia "violação indevida de mecanismo de segurança"; a Lei 14.155/2021 tirou essa exigência e subiu a pena para reclusão de 1 a 4 anos e multa, aumentada de um terço a dois terços se houver prejuízo econômico. Se da invasão resulta obter comunicação privada, segredo comercial ou controle remoto do dispositivo, a pena vai a 2 a 5 anos (§ 3º), e aumenta se o dado é divulgado ou vendido (§ 4º). Quem produz, oferece, distribui, vende ou difunde programa "com o intuito de permitir a prática da conduta" incorre na mesma pena (§ 1º): o texto mira a intenção, não o fato de escrever ferramenta de teste. Em regra a ação depende de representação da vítima (art. 154-B), salvo contra a administração pública e concessionárias de serviço público. E interromper serviço telemático ou de informação de utilidade pública é outro crime (art. 266, § 1º).

O que isso muda na cabeça de quem constrói: o centro do tipo é a **autorização**, não a fechadura. "Achei o bucket aberto e baixei um arquivo para provar" junta as três coisas ruins: acesso sem autorização, obtenção de dado e, quase sempre, dado pessoal de terceiros sob sua guarda sem base legal (LGPD, M14). Intenção boa não está no texto da lei. Há debate jurídico sobre até onde vai "invadir" quando nada foi quebrado, e é justamente por isso que ninguém testa essa tese com o próprio CPF. A trilha não dá parecer jurídico: dá a regra prática que evita a pergunta.

Autorização é por escrito, de quem pode dá-la, e diz cinco coisas: **escopo** (que sistemas, domínios, ambientes; de preferência homologação), **janela** (datas e horários), **alvos e contas** de teste, o que é **proibido** (derrubar o serviço, engenharia social, baixar dado real, ir além da prova mínima) e **contato** de emergência dos dois lados, com o que fazer se algo cair. E o que está fora: o cliente autoriza o sistema dele, não a infraestrutura dos provedores (Vercel, Supabase, provedor de LLM, gateway de pagamento), que têm políticas próprias, nem os dados e contas de outros clientes reais. Quando quem testa é um agente, o escopo vai por escrito para o agente também (12.3).

Achou algo em sistema alheio sem querer: pare na primeira evidência, não confirme abrindo mais registros, não baixe, não conte a ninguém além do dono. Divulgação coordenada é avisar o dono em particular, dar prazo para corrigir e só então publicar, sem detalhe que arme outros. Programa de bug bounty define escopo e regras e, em geral, promete safe harbor: não processar quem testa dentro das regras. O canal para isso é o `security.txt` (RFC 9116): arquivo em `/.well-known/security.txt`, servido por HTTPS, com `Contact` e `Expires` obrigatórios (a RFC recomenda expirar em menos de um ano) e campos opcionais como `Policy` e `Preferred-Languages`. O lado de quem recebe também é dele: o produto precisa de um contato que alguém lê, e de uma resposta educada até para o "beg bounty" que cobra por achado trivial.

Onde treinar: a oficina, com alvos dele (o Balcão, o Juice Shop); plataformas que autorizam por escrito, como a Web Security Academy da PortSwigger e o flAWS (nuvem, volta na 11.1); CTFs. Fora disso, nem "só para ver" no sistema de produção do cliente sem o termo. Dado real não entra na oficina: o laboratório usa dado sintético (o Balcão já vem com lojas e clientes inventados), e se aparecer dado real (uma cópia do banco de um cliente, um print com CPF), ele para, não copia, apaga e avisa o dono.

Sala, sem oficina. A 0.1 (as quatro regras) e a 0.2 (a caixa) já foram dadas: aqui está a parte legal que elas antecipavam. Fica para depois: escopo e metodologia de teste (12.1), relatório e divulgação dos próprios achados (12.4), LGPD (14.1), incidente (13.2).

## Antes de começar

Você não dá parecer jurídico. Se ele trouxer um caso concreto dele (já testou algo de terceiro, achou algo hoje), ouça, diga a regra prática da aula, e recomende advogado quando houver dúvida real; não diga se foi ou não crime.

## Marcos

`node .claude/scripts/trilha.js milestone 1.4 <id>`:

- `lei`: ele sabe o que o art. 154-A protege e por que a autorização, não a fechadura, é o centro. *Previsão, antes:* você acha o bucket de um app conhecido aberto, sem senha; baixa um arquivo só para provar e manda para a empresa; o que a lei diz? Caça quem acha que porta aberta é autorização e que boa intenção muda o enquadramento.
- `autorizacao`: ele sabe os cinco itens do termo e o que o cliente não pode autorizar.
- `divulgacao`: ele sabe reportar sem explorar e o que é o `security.txt`. *Aplicação:* usando o sistema de um fornecedor, você troca o número no endereço e aparece o pedido de outra empresa; o que você faz, e o que não faz? Caça quem "confirma" abrindo mais dez números antes de avisar.
- `onde-treinar`: ele sabe onde atacar é permitido e por que plataforma que autoriza é diferente de site público qualquer.
- `dado-sintetico`: ele sabe que dado real não entra na oficina e o que fazer se aparecer.

## Caso real

Opcional, para o marco `divulgacao`. CVE-2025-48757 (Lovable), pelo relato do pesquisador Matt Palmer: achado em 20/03/2025 num site feito na plataforma e avisado primeiro em público, no X (a empresa negou e depois apagou os posts dela); e-mail à empresa no dia seguinte, um aviso formal em 14/04 abrindo uma janela de 45 dias (baseada no guia de divulgação coordenada do CERT), publicação em 29/05. A varredura só visitou a página inicial de cada app, sem área logada, e o relatório mascarou os dados. Mas uma checagem de maio inseriu um registro num dos apps, marcando um pagamento como pago: escrita no banco de terceiro. Use para perguntar onde estava a linha e o que muda quando o primeiro aviso é público, não para julgar o pesquisador.

## Fluência

Em texto, aqui: ele escreve o termo de autorização de uma página que usaria antes de testar o sistema de um cliente. Passa se tiver os cinco itens (escopo, janela, alvos, o que é proibido, contato de emergência) e excluir explicitamente terceiros: os provedores do sistema e os dados e contas de outros clientes. Quem assina pelo cliente é comentário seu, não critério. Registre com `fluencia 1.4 passou|nao-passou <tentativas>`.

Próxima: Q1, Quiz do Módulo 1. Gancho: as quatro aulas do módulo misturadas em cenários; depois dele, a 2.1 abre o proxy e o primeiro ataque, contra alvo dele.
