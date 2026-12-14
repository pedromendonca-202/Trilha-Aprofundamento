---
name: aula-1-4
description: Aula 1.4, Ética, lei e as regras do laboratório. O que o art. 154-A do Código Penal diz, o que é autorização por escrito, como reportar uma falha achada em sistema alheio, onde treinar legalmente e por que só dado sintético entra na oficina. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.4: Ética, lei e as regras do laboratório

**Goal:** o aluno sabe o que a lei brasileira chama de invasão e por que "estava aberto" não é autorização, escreve um termo de autorização com escopo antes de testar o sistema de um cliente, sabe reportar uma falha achada sem querer sem explorá-la, conhece os lugares onde atacar é permitido e trata dado real como coisa que não entra na oficina.

Contexto para discorrer, do seu jeito: a partir da próxima aula ele ataca de verdade, então esta vem antes. O comando que ele vai digitar contra o laboratório é, letra por letra, o mesmo que alguém usa contra uma empresa. Nada na tela muda: nem a ferramenta, nem a resposta. O que separa estudo de crime não está no comando, está em quem deixou. Esta aula é sobre isso.

Para quem constrói para clientes, o assunto chega rápido. Um cliente vai pedir "dá uma olhada se está seguro". Um dia ele vai topar com o dado de um estranho num sistema que nem é dele. E um dia alguém vai achar uma falha num produto dele e procurar para quem escrever. O fio: o que a lei diz, como se pede permissão direito, o que fazer quando se acha algo sem procurar, onde treinar à vontade, e por que dado real fica de fora.

Sala, sem oficina. Reserve uns quinze minutos para a fluência. Fica para depois: metodologia de teste (12.1), relatório dos próprios achados (12.4), incidente (13.2) e LGPD (14.1).

## Antes de começar

Você não dá parecer jurídico. Se ele contar um caso dele (já testou algo de terceiro, achou algo hoje), ouça, diga a regra prática da aula e recomende um advogado quando houver dúvida real. Não diga se foi ou não crime.

- **As quatro regras** (0.1): caixa sem as credenciais dele; ataque só em alvo próprio e local, ou em plataforma que autoriza por escrito; nenhum dado real; e achado do agente só conta depois de reproduzido à mão. Hoje entra o porquê da segunda e da terceira.
- **Três dos atacantes comuns já têm algum acesso** (1.1): conseguir entrar e ter permissão para entrar são coisas diferentes.
- **Bucket:** um depósito de arquivos na nuvem. Cada arquivo tem um endereço; se o bucket é público, quem tem o endereço baixa.

## Como explicar

### lei

**Comece por:** a pergunta de previsão do marco, antes de qualquer artigo de lei. Você acha aberto, sem senha, o bucket de um app conhecido; baixa um arquivo só para provar e manda para a empresa. O que a lei diz? Deixe ele defender a resposta.

**A ideia:** o crime se chama **invasão de dispositivo informático** e está no art. 154-A do Código Penal. Leia o texto com ele em pedaços, porque a surpresa está no que *não* aparece ali.

**Mostre:** o caput em vigor, quebrado em linhas.

```
Invadir dispositivo informático de uso alheio,            ← de outra pessoa
conectado ou não à rede de computadores,                  ← com ou sem internet
com o fim de obter, adulterar ou destruir                 ← obter basta: só copiar já entra
dados ou informações
sem autorização expressa ou tácita do usuário             ← o centro do artigo
do dispositivo
ou de instalar vulnerabilidades                           ← a outra finalidade:
para obter vantagem ilícita                                  deixar uma porta aberta para lucrar
Pena: reclusão, de 1 a 4 anos, e multa.
```

Pergunte: onde está escrito "quebrar a senha"? Não está. Estava até 2021: a lei original exigia "violação indevida de mecanismo de segurança". A Lei 14.155/2021 tirou esse trecho e aumentou a pena. O centro deixou de ser a fechadura e passou a ser a **autorização**.

A lei fala em dois tipos. *Expressa* é a autorização dita ou escrita. *Tácita* é a que se deduz da situação: ninguém pede licença para abrir a página inicial de um site. Daí a objeção: "se estava público, não era tácita?". Até onde a tácita vai é justamente o que se discute, e um depósito aberto por descuido não mostra que o dono quis deixar alguém entrar. Por isso a regra da trilha é mais estreita que a lei: para testar, só vale a expressa, por escrito.

Volte ao bucket. Baixar o arquivo para provar junta três problemas: acesso sem autorização, dado obtido e, quase sempre, informação pessoal de gente que agora está no computador dele sem motivo (a LGPD é da 14.1). "A intenção era boa" não aparece no texto.

Seja honesto: juristas também discutem até onde vai "invadir" quando nada foi quebrado. É justamente por isso que a regra prática é simples. Ninguém quer ser o caso que resolve a discussão. Sem autorização, não se entra.

**Onde confunde:** três frases que ele vai ouvir. "Estava aberto": porta aberta não é convite. "Eu só olhei": obter dado é uma das finalidades da lei. "Era para ajudar": ajuda se oferece antes, por escrito.

**Se ele travar:** uma casa com a porta encostada. Você vê da calçada que está aberta. Tocar a campainha e avisar é uma coisa; entrar, abrir a gaveta e fotografar um documento para provar que dava para entrar é outra. A analogia quebra aqui: na rua você vê que a casa é de alguém; na internet, a resposta do servidor não traz aviso nenhum.

**Para ir mais fundo:** a pena sobe de um a dois terços se há prejuízo econômico (§ 2º). Passa para 2 a 5 anos se a invasão dá acesso a comunicação privada, segredo comercial, informação que uma lei define como sigilosa ou controle remoto do dispositivo (§ 3º), e sobe de novo se o dado é divulgado ou vendido (§ 4º). Quem produz ou distribui programa "com o intuito de permitir a prática da conduta" responde igual (§ 1º): o texto mira a intenção, não o fato de escrever uma ferramenta de teste. Em regra, a vítima precisa pedir a ação penal, o que se chama representação (art. 154-B); não precisa quando o alvo é a administração pública ou concessionária de serviço público. Derrubar serviço é outro crime: o art. 266, § 1º, pune quem interrompe serviço telemático ou de informação de utilidade pública, e a Lei 15.397/2026 elevou a pena para reclusão de 2 a 4 anos. O artigo foi criado pela Lei 12.737/2012.

### autorizacao

**Comece por:** a mensagem de um cliente: "Oi! Pode testar a segurança do site sim, fica à vontade". Pergunte o que ele ainda não sabe antes de começar.

**A ideia:** essa mensagem mostra boa vontade e não protege ninguém, porque não diz *o quê*. Se o site cair na terça às 15h, o cliente dirá que não imaginava aquilo, e os dois terão razão. Autorização que serve é por escrito, de quem pode dá-la, e responde a cinco perguntas.

| Pergunta | Nome | O que evita |
|---|---|---|
| O que pode ser testado? | **escopo** | testar um sistema que ninguém citou |
| Quando? | **janela** | derrubar a loja no dia de promoção |
| Com que contas, em que endereços? | **alvos** | usar a conta de um cliente de verdade |
| O que não pode, mesmo dentro do escopo? | **proibido** | derrubar o serviço, enganar funcionário, baixar dado real, ir além da prova mínima |
| Quem atende, dos dois lados, e o que se faz se algo cair? | **contato de emergência** | descobrir a queda e não ter para quem ligar |

A regra que amarra tudo: **vale o que está escrito**. O que não está no termo está fora, mesmo que pareça óbvio. Descobriu no meio do teste uma peça que ninguém citou? Pare, pergunte, e espere o escopo crescer por escrito.

Agora o limite que quase todo mundo esquece: o cliente só autoriza o que é *dele*. O app roda na Vercel, guarda dados no Supabase, cobra por um gateway e consulta um provedor de LLM. Nada disso é do cliente. Cada provedor diz, numa página própria, o que o cliente dele pode testar.

**Mostre:** o que diziam duas dessas páginas em dezembro de 2026 (os links estão nas referências; mudam sem aviso, então se confere antes de cada teste).

```
Supabase   pode, sem pedir antes: testar os serviços do SEU projeto
           não pode: negação de serviço, enxurrada de pedidos, projeto de outro cliente
Vercel     pode: testar o SEU app, nos planos Pro e Enterprise
           volume alto de pedidos: só no Enterprise, avisando a Vercel antes
           não pode: no plano Hobby; e a plataforma em si, em plano nenhum
```

Duas consequências. O termo exclui por escrito a infraestrutura dos provedores e os dados e contas dos outros clientes. E testar uma cópia local, com dado inventado, quase sempre é melhor: não depende de plano, não derruba ninguém e ensina o mesmo. Se a cópia não der, prefira o ambiente de **homologação**, a versão de ensaio do sistema, ao de produção.

Não escreva para ele um termo pronto: escrever é a fluência. Se precisar de um exemplo, dê uma linha só, de escopo: "o ambiente de homologação em `homolog.exemplo.com.br`, e nenhum outro endereço".

**Onde confunde:** "é meu cliente, eu que fiz o sistema, então posso". Ter construído não é ser dono, e o contrato de desenvolvimento não fala de ataque. E "o cliente assinou, então vale para tudo que o app usa": ele não pode dar o que não é dele.

**Se ele travar:** uma reforma. O dono do apartamento autoriza quebrar a parede da sala, na semana que vem, das 9h às 17h. Isso não inclui a parede do vizinho nem o encanamento do prédio, mesmo que o cano passe por dentro da sala.

**Para ir mais fundo:** quem assina precisa ter poder para isso: o sócio ou quem responde pelo sistema, não o estagiário que cuida do Instagram. Se quem testa é um agente de IA, o escopo também vai por escrito para ele, na configuração e não só na conversa, porque um agente segue um link para fora do escopo sem perceber (12.3).

### divulgacao

**Comece por:** "e quando você não estava testando nada, e a falha aparece sozinha na sua frente?".

**A ideia:** acontece com quem tem olho treinado, e a tentação é sempre a mesma: confirmar. Só mais um, para ter certeza. É o passo que transforma um achado em acesso. Uma evidência já basta para o dono entender; quem mede o tamanho do problema é ele, nos próprios registros.

Confira também se a falha apareceu mesmo sozinha. Usar o sistema como ele foi feito para ser usado é uso. Digitar uma aspa na busca só para ver se a tela quebra já é teste, e teste pede autorização, mesmo que seja um só. Quem fez isso para e conta no aviso, sem enfeitar. Então:

1. **Pare** na primeira evidência. Não abra mais nada, não baixe, não altere.
2. **Anote** o que fez, inclusive o que fez de propósito, a hora e o que apareceu, sem guardar o dado alheio.
3. **Avise o dono**, em particular.
4. **Combine um prazo** e espere a correção. Se um dia publicar, depois dela, e sem o detalhe que ensine outros a repetir.

Isso tem nome: **divulgação coordenada**. Coordenada porque a data é combinada com quem precisa corrigir, e não escolhida contra ele. Algumas empresas vão além e mantêm um programa de **bug bounty**: publicam o que pode ser testado, com que regras, e pagam por falha achada. Em geral prometem também não processar quem testa dentro das regras, o que se chama **safe harbor** (porto seguro). Fora das regras, a promessa não existe.

**Mostre:** um aviso bem feito. O caso é fictício.

```
Assunto: possível exposição de notas fiscais em loja.exemplo.com.br

Olá. Sou cliente da loja. Hoje, às 14h10, abri o link da MINHA nota fiscal
numa janela anônima, sem login, e ela apareceu inteira, com CPF e endereço.
Parece que qualquer pessoa com o link consegue ver.

Não abri nota de mais ninguém, não baixei nada e não comentei com ninguém.
Posso explicar melhor por aqui. Vocês conseguem confirmar o recebimento?
```

Repare no que ele faz: prova a falha só com o dado de quem escreve, diz o que *não* fez e não pede nada em troca.

Agora o outro lado, que é o dele: para onde iria um e-mail assim sobre um produto dele? O padrão é um arquivo de texto chamado `security.txt`, sempre no mesmo endereço.

```
https://exemplo.com.br/.well-known/security.txt

Contact: mailto:seguranca@exemplo.com.br
Expires: 2027-06-30T23:59:59Z
Preferred-Languages: pt, en
```

`Contact` e `Expires` são obrigatórios; o resto é opcional. O `Expires` existe para ninguém escrever a um endereço abandonado. O arquivo leva cinco minutos. O que custa é ter alguém que leia a caixa e responda com educação, mesmo ao *beg bounty*, o e-mail que cobra dinheiro por um achado trivial.

**Onde confunde:** "o site tem `security.txt`, então posso testar". Não pode. O arquivo diz *para onde escrever*, não dá permissão; a própria norma avisa isso. Quem dá permissão é uma política de testes, se houver.

**Se ele travar:** você acha uma carteira na rua. Abre o suficiente para saber de quem é e devolve. Não conta o dinheiro, não lê as cartas, não posta foto.

**Para ir mais fundo:** o padrão é a RFC 9116 (2022): arquivo em `/.well-known/`, só por HTTPS, com validade recomendada de menos de um ano, e `Policy` como campo que aponta para as regras. Se o dono não responde, existem coordenadores; o guia do CERT/CC, da Carnegie Mellon, é a referência do processo e descreve o papel deles.

### onde-treinar

**Comece por:** "então onde dá para atacar à vontade, hoje à noite?". Depois de três marcos de "não pode", ele merece a lista do que pode.

**A ideia:** lugar bom de treinar é aquele em que alguém com poder para isso disse sim. Há três tipos.

| Lugar | Quem disse sim |
|---|---|
| A oficina dele: o Balcão, o Juice Shop, uma cópia local de um sistema dele com dado inventado | ele mesmo, que é o dono da máquina e do alvo |
| Plataforma feita para ser atacada: a Web Security Academy da PortSwigger, o flAWS (nuvem, volta na 11.1), o FinBot da OWASP (agentes, volta na 9.5) | quem montou, por escrito, para os laboratórios da plataforma |
| CTF, a competição de desafios de segurança | a organização, para os alvos daquela prova |

**Mostre:** o flAWS diz, na página inicial, até onde vai o sim.

```
Scope:
Everything is run out of a single AWS account, and all challenges are
sub-domains of flaws.cloud.
```

É um termo de autorização em duas linhas: subdomínio de `flaws.cloud` pode; o resto da AWS, não. Peça que ele ache a frase equivalente em qualquer plataforma antes de começar. A Web Security Academy, por exemplo, diz na página de entrada que existe para aprender "in a safe and legal manner" (de forma segura e legal). Se não achar nada parecido, não é plataforma de treino.

**Onde confunde:** "a PortSwigger deixa atacar, então posso testar o site da PortSwigger". O sim vale para os laboratórios, não para a empresa. A outra confusão: "é só um site pequeno, ninguém usa". Ser pequeno não é ter autorizado.

**Se ele travar:** volte à pergunta única do módulo: "quem disse sim, e para quê?". Se ele não sabe responder com nome e escopo, a resposta é não.

**Para ir mais fundo:** o que se aprende num CTF é a técnica isolada; sistema de verdade mistura dez assuntos e não avisa que há uma falha. Por isso a trilha usa os dois: a plataforma para o golpe, o Balcão para o sistema inteiro.

### dado-sintetico

**Comece por:** "um cliente manda o banco de produção num zip para você reproduzir um problema na oficina. O que tem de errado?".

**A ideia:** pense no que vive na oficina: alvos vulneráveis de propósito, código de terceiros e um agente que lê arquivos e manda o que leu para o provedor do modelo. É o pior lugar para o CPF de alguém. E o dado não é dele nem do cliente; é das pessoas que estão ali e não escolheram aquilo.

O laboratório também não precisa delas. Um teste precisa da **forma** do dado: um nome com acento e apóstrofo, um campo vazio, uma data impossível. **Dado sintético** é dado inventado com essa forma.

**Mostre:**

```
nome       Conceição D'Ávila de Teste          acento e apóstrofo, que costumam quebrar telas
cpf        123.456.789-00                      dígito verificador errado: não é de ninguém
email      conceicao@exemplo.test              .test é reservado e nunca chega a uma pessoa
telefone   (vazio)                             o campo que faltava no caso que quebrou
```

O Balcão já vem assim, com lojas e clientes inventados.

E se aparecer dado real, num print, num log, num arquivo que veio junto? **Pare** de usar. **Não copie** nem mostre ao agente. **Apague**, inclusive dos snapshots da caixa em que ele ficou. **Avise o dono**, dizendo o que entrou, quando e quem leu, o agente inclusive.

**Onde confunde:** "troquei os nomes, então virou sintético". Telefone, e-mail, endereço e a combinação de datas ainda apontam para a pessoa. Sintético se *inventa*; não se obtém riscando o real.

**Se ele travar:** pergunte de quem é o problema se a caixa vazar amanhã. Com dado inventado, de ninguém.

**Para ir mais fundo:** para a LGPD, dado pessoal é informação ligada a uma pessoa identificada *ou identificável*, e é por isso que tirar o nome não basta (art. 5º, I). Dado de saúde, religião ou biometria é sensível e tem regra mais dura (art. 5º, II). O resto é da 14.1.

## Marcos

`node .claude/scripts/trilha.js milestone 1.4 <id>`:

- `lei`: ele sabe o que o art. 154-A protege e por que a autorização, não a fechadura, é o centro. *Previsão, antes:* você acha o bucket de um app conhecido aberto, sem senha; baixa um arquivo só para provar e manda para a empresa; o que a lei diz? Caça quem acha que porta aberta é autorização e que boa intenção muda o enquadramento.
- `autorizacao`: ele sabe os cinco itens do termo e o que o cliente não pode autorizar.
- `divulgacao`: ele sabe reportar sem explorar e o que é o `security.txt`. *Aplicação:* usando o sistema de um fornecedor, você troca o número no endereço e aparece o pedido de outra empresa; o que você faz, e o que não faz? Boa resposta: reconhece que trocar o número já foi um teste que ninguém autorizou e não repete; fecha a página, anota a hora e o que apareceu; avisa o fornecedor em particular, contando exatamente o que fez, e espera; não abre outro número, não guarda o pedido alheio, não posta. Caça quem "confirma" abrindo mais dez números antes de avisar, e quem acha que a primeira troca não conta.
- `onde-treinar`: ele sabe onde atacar é permitido e por que plataforma que autoriza é diferente de site público qualquer.
- `dado-sintetico`: ele sabe que dado real não entra na oficina e o que fazer se aparecer.

## Caso real

Opcional, para o marco `divulgacao`. É a história por trás da varredura da 1.1, o CVE-2025-48757, contada pelo próprio pesquisador, Matt Palmer.

```
20/03/2025  acha a falha num site feito no Lovable e avisa primeiro em público, no X;
            a empresa nega e depois apaga os posts dela
21/03       manda e-mail à empresa, que confirma o recebimento no dia 24
14/04       outra pessoa publica a mesma falha; ele reenvia o aviso e abre um prazo de 45 dias
29/05       publica o CVE, com os dados mascarados
```

Há cuidado ali: o script só visitou as páginas iniciais, sem tentar áreas com login, e houve prazo antes de publicar. Há também pontos para discutir. O primeiro aviso foi público. O script visitou 1.645 projetos de terceiros e tentou pedir a tabela inteira em cada chamada que encontrou, e o relato não fala em autorização dos donos. E, numa checagem de maio, ele inseriu um registro num app de terceiro, marcado como pago.

Pergunte onde ele acha que estava a linha e o que faria diferente. Não julgue o pesquisador nem dê veredito legal: o objetivo é ele perceber que a linha se decide antes, por escrito, e não no meio da empolgação.

## Fluência

Em texto, aqui: ele escreve o termo de autorização de uma página que usaria antes de testar o sistema de um cliente. Passa se tiver os cinco itens (escopo, janela, alvos, o que é proibido, contato de emergência) e excluir explicitamente terceiros: os provedores do sistema e os dados e contas de outros clientes. Quem assina pelo cliente é comentário seu, não critério. Registre com `fluencia 1.4 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O comando é o mesmo; o que separa estudo de crime é quem autorizou, e para quê.
- Porta aberta não é convite, e copiar para provar já é obter.
- Termo tem escopo, janela, alvos, proibido e contato. O que não está escrito está fora, e o cliente não autoriza pelo provedor.
- Achei sem querer: paro na primeira evidência, aviso o dono em particular e espero.
- Laboratório precisa da forma do dado, nunca do dado de alguém.

Onde isso entra: o termo que ele escreveu hoje vira modelo para o próximo cliente, e todo produto dele ganha um `security.txt` com um contato que alguém lê.

Próxima: Q1, Quiz do Módulo 1. Gancho: as quatro aulas do módulo misturadas em cenários; depois dele, a 2.1 abre o proxy e o primeiro ataque, contra alvo dele.
