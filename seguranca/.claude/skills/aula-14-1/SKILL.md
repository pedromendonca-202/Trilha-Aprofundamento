---
name: aula-14-1
description: Aula 14.1, LGPD para quem constrói. O que é dado pessoal e sensível, a base legal de cada tratamento, controlador, operador e suboperador, os direitos do titular como funcionalidade do produto e o que os arts. 46 e 48 e o ECA Digital cobram de quem faz software. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 14.1: LGPD para quem constrói

**Goal:** o aluno classifica os dados pessoais do sistema dele, diz por que pode tratar cada um, sabe se é controlador ou operador em cada projeto, lista os provedores como parte da cadeia e planeja acesso, correção e exclusão como funcionalidade, não como email para o suporte.

Contexto para discorrer, do seu jeito: abra por uma pergunta que ele consegue responder agora. Um cliente da loja escreve: "o que vocês sabem sobre mim?". Quanto tempo ele levaria para responder, e teria certeza de que a lista está completa? Quase todo mundo lembra do cadastro e esquece o log, a conversa com o assistente, o arquivo enviado e o provedor de email. A lei brasileira dá a essa pessoa o direito de perguntar, e um prazo para você responder.

Até aqui a trilha ensinou a proteger dados. Esta aula faz a pergunta que vem antes: **você podia ter esse dado?** Ela importa para a segurança também, porque dado que nunca foi coletado não vaza: guardar menos é a defesa mais barata que existe. O fio dos marcos é um interrogatório feito a cada dado: o que você é, por que está aqui, quem manda em você, como a pessoa te alcança, e o que acontece comigo se eu ignorar tudo isso.

Sala, sem oficina, com fluência em texto. Os cinco marcos ocupam uns 45 minutos; `bases-legais` é o que mais vale tempo, e `obrigacao` é o que se encurta. Fica para depois, na 14.2: a exclusão no código, o prompt que sai do país e a decisão automática.

## Antes de começar

Diga uma vez, com clareza: você ensina o que a lei pede *do sistema*. Base legal em caso duvidoso, contrato e enquadramento no ECA Digital são do jurídico. Quando ele trouxer um caso assim, ajude a escrever a pergunta; não dê o parecer.

Conceitos que ele já viu:

- **Hash** (3.1 e 3.3): uma conta de mão única, que transforma qualquer texto num código. Não tem volta, mas quem tem uma lista de candidatos calcula o hash de todos e compara.
- **Embedding** (9.8): a lista de números que representa o sentido de um texto. Dá para ir do vetor de volta ao texto, então ele é o dado com outra roupa.
- **O provedor de LLM** (9.9): uma empresa que recebe o que você manda, guarda por um prazo e trata segundo os termos do plano.
- **O incidente** (13.2): quem comunica à ANPD é o controlador. Hoje ele descobre o que essa palavra quer dizer.

## Como explicar

### conceitos

**Comece por:** a pergunta de previsão do marco, a da planilha da academia. Deixe ele se comprometer.

**A ideia:** **dado pessoal** é qualquer informação sobre uma pessoa identificada *ou identificável*. A segunda palavra é a que muda tudo. Não precisa ter nome: basta que, juntando com outra coisa, dê para chegar em alguém. O número 8812 não diz nada; "o cliente 8812, que pediu ração para gato na rua tal" diz. Por isso entram na conta o ID de usuário, o IP, o histórico de pedidos e o texto que a pessoa escreveu no chat.

Dentro desse conjunto há um grupo menor com proteção reforçada, o **dado sensível**. É uma lista fechada, escrita na lei: origem racial ou étnica, religião, opinião política, filiação a sindicato ou a organização religiosa, filosófica ou política, saúde, vida sexual, genética e biometria. São os dados que servem para discriminar alguém. Duas surpresas: CPF e cartão **não** estão na lista, apesar de serem perigosos de vazar. E a lista alcança o que *revela*: "sem açúcar, sou diabético", digitado num campo de observação, é dado de saúde.

A terceira palavra é **tratamento**, e ela é larga de propósito: coletar, guardar, ler, mandar para outro, apagar. Mandar ao LLM é tratamento. Até "só fica guardado ali" é.

**Mostre:** um pedido comum de uma loja. Faça ele classificar a coluna da direita antes de revelar.

```
pedido 5531
  cliente_id     8812                            pessoal (identificável: leva ao cadastro)
  cpf            123.456.789-09                  pessoal, não sensível
  ip             203.0.113.24                    pessoal
  itens          2x ração para gato              pessoal, enquanto estiver ligado ao 8812
  observacao     "sem açúcar, sou diabético"     SENSÍVEL: revela saúde, e ninguém pediu
  embedding      [0.013, -0.442, ...]            o mesmo que o texto de onde veio
```

Agora a previsão. "Troquei o CPF pelo hash, então está anônimo." Um CPF tem 11 dígitos, mas os 2 últimos são calculados a partir dos outros 9. Sobra 1 bilhão de CPFs possíveis, que cabe num laço:

```js
import { createHash } from "node:crypto";

const sha = (texto) => createHash("sha256").update(texto).digest("hex");
const digito = (c, peso) => {
  let soma = 0;
  for (const d of c) soma += Number(d) * peso--;
  return String(((soma * 10) % 11) % 10);
};
const cpfDe = (n) => {
  let c = String(n).padStart(9, "0");
  c += digito(c, 10);
  return c + digito(c, 11);
};

const naPlanilha = sha("12345678909");          // o que a consultoria recebeu
for (let n = 0; n < 1e9; n++) {
  if (sha(cpfDe(n)) === naPlanilha) { console.log("achei:", cpfDe(n)); break; }
}
```

Ele termina em poucos minutos com `achei: 12345678909`. Num notebook comum, esse laço sem nenhum capricho testa de 700 mil a 1 milhão de CPFs por segundo: o bilhão inteiro sai em menos de meia hora. E uma passada só serve para todos os alunos da planilha. A planilha não está anônima. Os dois nomes certos:

- **Anonimizado:** não dá para voltar à pessoa com esforço razoável. A LGPD deixa de valer.
- **Pseudonimizado:** trocou o nome por um código, e existe um caminho de volta, seja uma tabela guardada à parte, seja a força bruta. Protege mais que o nome aberto e **continua sendo dado pessoal**.

**Onde confunde:** "não tem nome, então é anônimo". A pergunta não é se o nome aparece; é se alguém consegue chegar nele.

**Se ele travar:** troque para uma sala de aula. "O aluno mais alto da turma B, que faltou na terça" não tem nome nenhum e todo mundo sabe quem é.

**Para ir mais fundo:** o que é "razoável" depende de custo e tempo com a tecnologia disponível (art. 12), então um dado anônimo hoje pode deixar de ser. A extensão ao dado que *revela* outro sensível é o art. 11, § 1º. Dado de empresa não é pessoal; o nome e o telefone do contato dela são.

### bases-legais

**Comece por:** "você tem o email de quem comprou. Pode mandar promoção para ele?". Colha o palpite, sem corrigir ainda.

**A ideia:** na LGPD, ter o dado não autoriza a usá-lo. Cada uso precisa de um motivo aceito pela lei, e esse motivo se chama **base legal**. O ponto que destrava o assunto: a base não é do *dado*, é do **par dado e finalidade**. O mesmo email tem uma base para avisar da entrega e precisa de outra para receber promoção. Finalidade nova, pergunta nova.

A lei lista dez bases, sem ordem de preferência. Num SaaS aparecem quatro, e cada uma responde a uma frase:

1. **Execução de contrato:** "sem isso eu não entrego o que a pessoa pediu". O endereço, para entregar.
2. **Obrigação legal:** "outra lei me manda guardar". A nota fiscal; o registro de acesso do Marco Civil (13.1).
3. **Legítimo interesse:** "eu preciso, ela esperaria por isso, e o impacto é pequeno". Prevenção a fraude. Pede um teste escrito, que está no exemplo abaixo.
4. **Consentimento:** "ela pode dizer não, e nada acontece". A newsletter.

**Mostre:** a mesma loja, agora com a finalidade ao lado. Tampe a terceira coluna.

| Dado | Para quê | Base |
|---|---|---|
| endereço | entregar o pedido | contrato |
| email | avisar que o pedido saiu | contrato |
| email | mandar promoção | outra: em regra, consentimento |
| data, hora e IP de acesso | guardar por 6 meses | obrigação legal |
| quantos pedidos por hora cada conta faz | barrar fraude | legítimo interesse, com teste |
| diabetes, no campo de observação | preparar o pedido | dado **sensível**: consentimento em destaque, ou melhor, não receber |
| data de nascimento | "pode ser útil um dia" | **nenhuma: não colete** |

A última linha é a mais valiosa da aula. Quando a finalidade não sai, a resposta não é procurar uma base melhor; é apagar a coluna. A lei chama isso de princípio da **necessidade**.

A penúltima abre uma porta separada. Para dado **sensível** a lista de bases é outra, mais curta: **não existem nem legítimo interesse nem execução de contrato**, por melhor que seja o motivo. Num SaaS comum sobra quase sempre o consentimento, pedido à parte, em destaque, só para aquele uso (art. 11).

Então o que fazer com o "sou diabético"? No produto, troque o campo livre por uma opção "sem açúcar": o pedido sai certo, e ninguém precisa contar o motivo. O que a pessoa escrever assim mesmo no chat entra no inventário com prazo curto e "jurídico" anotado.

O teste do legítimo interesse cabe em três parágrafos, e é só isso que falta na maioria dos projetos:

```
Uso: contar pedidos por conta e por hora, para barrar fraude com cartão
1. Finalidade   evitar compra com cartão roubado. É interesse real, da loja e do dono do cartão.
2. Necessidade  a contagem basta. Não preciso de CPF nem de localização, então não uso.
3. Equilíbrio   quem compra espera esse cuidado. Guardo 30 dias; quem for barrado fala com
                uma pessoa.
```

**Onde confunde:** "na dúvida, peço consentimento para tudo, é mais seguro". É o contrário. Consentimento tem de ser livre, para uma finalidade determinada, e pode ser retirado a qualquer momento; quem prova que ele existiu é você. Se a pessoa retirar o consentimento do endereço, você para a entrega no meio? Peça consentimento só para o que ela pode recusar e continuar usando o produto. E "aceito os termos" no cadastro não serve: autorização genérica é nula (art. 8º).

**Se ele travar:** faça uma pergunta só, com um dado do sistema dele: "se você não tivesse esse dado, o que deixaria de funcionar?". A entrega: contrato. Nada: não colete. Uma lei reclamaria: obrigação.

**Para ir mais fundo:** a palavra "contrato" até aparece na lista do dado sensível, mas em outra hipótese: "exercício regular de direitos, inclusive em contrato", que serve para defender um direito, não para entregar o serviço. Na mesma lista, a prevenção a fraude tem uma hipótese própria, restrita a identificar e autenticar a pessoa em cadastro; é onde cabe a biometria no acesso. O nome completo do teste no guia da ANPD é finalidade, necessidade, e balanceamento com salvaguardas; se der inconclusivo, o guia manda usar outra base. Os princípios do art. 6º que mais viram código são finalidade (não usar o email do pedido para outra coisa), necessidade (não ter a coluna) e responsabilização (conseguir *provar* que fez).

### papeis-e-provedores

**Comece por:** um cenário com três pessoas. Bruno compra na loja da Ana, e a loja usa o sistema que o aluno construiu. Bruno pede para apagar os dados dele. Quem decide: a Ana, o aluno ou o Supabase?

**A ideia:** a lei separa quem *manda* de quem *executa*. **Controlador** é quem decide para que o dado serve. **Operador** é quem trata o dado em nome dele, seguindo instruções. Ana decidiu vender e entregar ao Bruno: ela é a controladora. O aluno faz o sistema que guarda o pedido para ela: é o operador.

Agora a parte que todo mundo erra: **ninguém é controlador ou operador "em geral"**. O papel muda conforme o tratamento. A Ana também tem conta no sistema do aluno, com nome, email e cobrança, e esse dado é o aluno quem decide como usar. Para a Ana, ele é controlador; para o Bruno, operador. No mesmo banco, às vezes na mesma tela.

**Mostre:**

```
dados do Bruno (pedidos)   Ana [controladora] ──► você [operador] ──► Supabase, Vercel,
                                                                      LLM, email [suboperadores]

dados da Ana (conta)       você [controlador] ──► Supabase, Vercel, email [operadores]
```

Quem você contrata para cumprir o serviço, quando você já é operador, se chama **suboperador**. E aí nasce um documento simples que todo cliente sério vai pedir, o **inventário de provedores**:

| Provedor | O que recebe | Onde trata | Contrato de dados (DPA) | Prova de segurança |
|---|---|---|---|---|
| banco gerenciado | tudo | a região do projeto, e o que o DPA disser | link, data em que li | SOC 2 |
| API de LLM | o texto das conversas | a página do provedor diz | link, data | SOC 2 |
| serviço de email | nome, email, o corpo da mensagem | conferir | link, data | pedir |
| erro e analytics | IP, rota, às vezes mais do que eu acho | conferir | link, data | pedir |

**DPA** é o contrato que diz o que o provedor pode fazer com o dado. Para ler um, procure três coisas: que dado ele cobre, quem são os suboperadores dele e o que acontece com o dado quando o contrato acaba. **SOC 2** é um relatório em que um auditor de fora confere os controles do provedor.

**Onde confunde:** "eu escolhi o banco, a região e o framework, então eu decido, então sou controlador". Não: escolher a ferramenta é decisão de meio, e o guia da ANPD aceita o meio técnico na mão do operador. O que muda o papel é decidir **para quê**, e o que é essencial para isso: que tipo de dado se trata e por quanto tempo. Usou o dado do cliente para algo seu, virou controlador daquele uso, com tudo o que vem junto.

**Se ele travar:** uma obra. O dono decide que quer uma cozinha; o pedreiro escolhe a furadeira. Escolher a furadeira não faz dele o dono. Mas, se ele abre um restaurante naquela cozinha, o papel mudou.

**Para ir mais fundo:** "suboperador" não está na lei; é termo do guia da ANPD, que recomenda a autorização do controlador, específica ou genérica ("pode usar serviços de nuvem"), e ela pode vir no próprio contrato. O operador que sai das instruções responde como se fosse controlador (art. 42). O **encarregado** é a pessoa que serve de canal entre a empresa, os titulares e a ANPD (art. 41); quem indica é o controlador, e empresa pequena costuma ser dispensada, como se vê no último marco.

### direitos-como-feature

**Comece por:** a pergunta que abriu a aula, agora a sério. "O que vocês sabem sobre mim?" chegou por email. O que o sistema faz hoje? Quase sempre, a resposta honesta é "alguém abre o banco e procura".

**A ideia:** a lei dá à pessoa, que ela chama de **titular**, uma lista de direitos. Atendidos à mão, cada pedido vira uma tarde de trabalho e uma chance de esquecer um lugar. Atendidos por código, viram três telas. Faça ele traduzir direito em rota:

| A pessoa tem direito de | No produto |
|---|---|
| saber se você tem dados dela, e recebê-los | botão "exportar meus dados" |
| corrigir | editar o perfil |
| levar para outro serviço | o mesmo arquivo, num formato que outro programa leia |
| saber com quem você compartilhou | o inventário de provedores, em linguagem de gente |
| retirar o consentimento | desligar tão fácil quanto ligou |
| apagar | "excluir minha conta" (a 14.2 constrói) |

O prazo: um resumo, na hora; a resposta completa, em até 15 dias (art. 19). Com botão, os dois saem no mesmo minuto.

Só que a tela que entrega tudo sobre uma pessoa é também **o melhor jeito de roubar tudo sobre uma pessoa**. Quem pega uma sessão aberta clica em "exportar" e leva a conta inteira num arquivo. Então a rota pede a senha de novo, como toda ação sensível da 4.2.

**Mostre:**

```http
POST /api/conta/exportar            ← sessão válida, mas o login foi ontem
403 {"erro": "confirme sua senha para continuar"}

POST /api/conta/exportar            ← senha confirmada há 2 minutos
200 {"aviso": "o arquivo chega na sua conta; avisamos no email cadastrado"}
```

E o pedido que chega por fora, sem botão:

```
De: bruno.silva.novo@exemplo.com            (endereço que não está no cadastro)
"Pela LGPD, me mandem tudo o que têm sobre mim. Bruno Silva, CPF 123.456.789-09."
```

Nome e CPF não provam nada: são justamente o que vaza. Não entregue e não ignore. Registre a data, porque o prazo começou; responda sem confirmar o que existe; e leve a pessoa a um canal que só o dono alcança: "entre na sua conta e use 'exportar meus dados'; se perdeu o acesso, escreva do email cadastrado".

**Onde confunde:** "apagar é sagrado, então apago tudo". O direito tem limite: a lei deixa guardar o que outra lei obriga, como a nota fiscal (art. 16). Guarda-se só essa parte, com o motivo e o prazo escritos, e o resto sai. O engano oposto é apagar a linha do cadastro e parar aí: o dado também mora em arquivo, embedding, log, provedor e backup.

**Se ele travar:** peça que escolha um cliente real do sistema dele, mentalmente, e liste os lugares em que aparece. Cada lugar esquecido é um buraco na exportação e na exclusão.

**Para ir mais fundo:** agente de pequeno porte tem o dobro, 30 dias, para a resposta completa. Se você é o operador, quem responde ao titular é o controlador: você avisa o cliente sem demora e entrega a ferramenta. O direito de eliminar, no texto do art. 18, vale para o que foi tratado com consentimento (VI) e para o desnecessário, excessivo ou irregular (IV); fora isso, o dado sai quando a finalidade acaba (arts. 15 e 16). Um botão único de exclusão dispensa discutir inciso a cada pedido.

### obrigacao

**Comece por:** "o que acontece comigo se eu ignorar tudo isso?".

**A ideia:** a resposta tem uma parte boa: a trilha inteira já era cumprir a lei. O art. 46 obriga quem trata dados a adotar medidas técnicas e administrativas de segurança, **desde a concepção do produto**. Deixar uma tabela sem RLS não é só um bug; é descumprir uma obrigação.

**Mostre:**

| A lei pede | Em português de dev | Onde ele fez |
|---|---|---|
| segurança desde a concepção (art. 46) | login, autorização, cifra, prova de que funciona | M4 a M12 |
| comunicar incidente (art. 48) | o controlador avisa a ANPD e as pessoas | 13.2 |
| registro das operações (art. 37) | a planilha de que dado, para quê, onde | a fluência de hoje |
| relatório de impacto (art. 38) | um estudo de risco; a ANPD pode exigir do controlador | com o jurídico |

E a parte ruim. A multa vai até 2% do faturamento no Brasil, com teto de R$ 50 milhões por infração. Para um SaaS, a sanção que assusta é outra: a ANPD pode mandar **bloquear ou eliminar os dados**, e aí o produto para.

Depois, "mas eu sou pequeno". A ANPD alivia de verdade para microempresa, MEI, startup e pessoa física, até um teto de receita: registro simplificado, prazos em dobro e dispensa de indicar encarregado, desde que haja um canal para o titular. Dois limites. Não alivia base legal nem direitos. E o benefício some quando o tratamento é de **alto risco**, o que acontece somando uma condição de cada lado:

```
   larga escala                                    tecnologia emergente
   OU pode afetar seriamente direitos     E        OU decisão só automática
                                                   OU dado sensível, de menor ou de idoso
                                                   OU vigilância de lugar público
```

Uma clínica pequena, com prontuário e um assistente de IA, pode cair dos dois lados.

Falta uma pergunta: **menor de idade usa o seu produto?** A LGPD manda tratar o dado deles no melhor interesse deles (art. 14). E, desde 17 de março de 2026, existe o **ECA Digital** (Lei 15.211/2025), que vale para produto direcionado a menores de 18 **ou de acesso provável** por eles. Ele cobra verificação de idade que não seja um "tenho mais de 18" onde há conteúdo impróprio, conta de até 16 anos ligada a um responsável e nada de perfil para publicidade; a multa vai até 10% do faturamento do grupo no Brasil. O que pega quem constrói com IA: segundo o guia da ANPD de outubro de 2026, a lei e o Decreto 12.880/2026 já *presumem* acesso provável em sistemas que geram conteúdo a partir de instruções em linguagem natural. Um chatbot aberto ao público leva essa pergunta ao jurídico.

**Onde confunde:** "LGPD é para empresa grande" e "só dá problema se vazar". O caso real desfaz os dois: microempresa, sem nenhuma invasão.

**Se ele travar:** três perguntas, com sim ou não: trato dado sensível ou de menor? um sistema decide sozinho sobre alguém? qualquer pessoa, de qualquer idade, abre o meu produto? Cada sim é um assunto para levar ao jurídico.

**Para ir mais fundo:** as regras de pequeno porte são a Resolução CD/ANPD 2/2022 (o alto risco está no art. 4º). Para *criança*, o art. 14 fala em consentimento de um dos pais; um enunciado da ANPD, de 2023, aceita também as outras bases, desde que o melhor interesse dela prevaleça no caso concreto. No ECA Digital, a publicidade está nos arts. 22 e 26, a vinculação da conta no art. 24, que fica no capítulo de redes sociais, e a presunção de acesso provável pode ser afastada com justificativa. O art. 11 do decreto traz deveres próprios para esses sistemas de linguagem natural, como deixar claro para o menor que ele conversa com uma máquina. Nada disso se decide sem advogado.

## Marcos

`node .claude/scripts/trilha.js milestone 14.1 <id>`:

- `conceitos`: ele classifica os dados do sistema dele, inclusive os que moram em texto livre. *Previsão, antes:* uma academia de Natal troca o CPF dos alunos pelo SHA-256 do CPF antes de mandar a planilha de presença para uma consultoria e diz que está anônima. Está? Caça quem confunde esconder o valor com cortar o caminho de volta.
- `bases-legais`: ele dá uma base a cada par dado e finalidade, e sabe por que consentimento não é o padrão. Caça quem responde "contrato" para dado de saúde.
- `papeis-e-provedores`: ele diz o papel dele por tratamento e lista os suboperadores. *Conceito:* você construiu e opera o sistema de uma rede de pet shops e quer usar as conversas do chat para ajustar um modelo que vai vender a outras redes. O que muda no seu papel? Caça quem acha que papel se define uma vez no contrato e não pelo uso.
- `direitos-como-feature`: ele descreve exportar, corrigir e excluir como rotas, com prazo e reautenticação. *Aplicação:* uma moça liga para o suporte: perdeu o celular e o acesso ao email, diz nome, CPF e endereço certos e pede, "pela LGPD", a cópia dos dados ainda hoje. O que o sistema e o atendente fazem? (Anotam a data, não confirmam nem entregam nada por telefone e tratam como recuperação de conta, com prova mais forte, como na 4.6.) Caça quem entrega os dados para não perder o prazo, e quem ignora o pedido.
- `obrigacao`: ele liga a trilha aos arts. 46 e 48, sabe o que o pequeno porte alivia e o que não, e reconhece quando o ECA Digital entra na conversa.

## Caso real

Telekall Infoservice, a primeira multa da ANPD, publicada em 06/07/2023. A denúncia era simples: a empresa oferecia uma lista de contatos de WhatsApp de eleitores para a campanha municipal de 2020 em Ubatuba (SP). A ANPD concluiu que esse tratamento não tinha base legal (art. 7º) e que a empresa descumpriu deveres com a fiscalização. Foram duas multas, cada uma limitada a 2% do faturamento bruto, R$ 14.400 no total. Pela falta de encarregado veio uma advertência: por ser pequena, ela poderia estar dispensada, mas não provou que não fazia tratamento de alto risco.

Conte dentro do marco `obrigacao`. Não houve invasão, nem vazamento, nem empresa grande. O problema era *ter e oferecer* a lista.

## Fluência

Em texto, aqui no chat: o inventário de dados do sistema dele, ou do Balcão. Comecem juntos por três linhas, uns dez minutos; o resto ele faz fora da sala, cerca de quarenta minutos, e traz de volta a este chat.

Uma linha por dado pessoal **e** finalidade, neste formato:

```
dado · para quê · base legal · onde mora · quem acessa · até quando · como é apagado
IP, data e hora de acesso · cumprir o Marco Civil · obrigação legal · tabela registro_acesso, ou a cópia do log para fora (13.1) · só eu · 6 meses · job que apaga o vencido
```

O log da plataforma some em dias; para os 6 meses, a guarda é sua.

"Onde mora" inclui tabela, bucket, log, embeddings e provedor. Depois, o papel dele (controlador ou operador) e o inventário de provedores: o que recebe, país, DPA, relatório de segurança.

Passa se toda linha tem base legal e prazo (com "jurídico" anotado onde a dúvida é de direito, junto da hipótese dele); se log e texto livre do chat aparecem; se todo provedor que toca o dado está na lista com o papel e o país conferido na página dele; e se ele aponta ao menos um dado que deixaria de coletar. Registre com `fluencia 14.1 passou|nao-passou <tentativas>`. Ele guarda: a 14.2 apaga a partir dessa lista.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Dado pessoal é o que leva a alguém, mesmo sem nome; trocar por código ou por hash não o torna anônimo.
- A base legal é do par dado e finalidade: uso novo, pergunta nova. Sem finalidade, não coleto.
- Quem decide para que o dado serve é o controlador; no sistema do meu cliente eu costumo ser operador, até usar o dado para algo meu.
- Exportar e excluir são telas do produto, com senha de novo, porque também são o melhor jeito de roubar uma conta.
- No meu sistema, o dado que eu deixaria de coletar é ___.

Próxima: 14.2, Privacy by design, decisões automatizadas e provedores de IA. Gancho: o inventário diz onde o dado está; na próxima alguém clica em "excluir minha conta", e o sistema tem de achar tudo.
