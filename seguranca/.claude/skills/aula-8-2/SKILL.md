---
name: aula-8-2
description: Aula 8.2, Vazou. O roteiro de segredo vazado na ordem certa (conter, rotacionar, confirmar, investigar, limpar, avisar), rotação com duas chaves e raio de explosão, credencial curta e federada por OIDC, gestão de chaves com envelope e o inventário criptográfico, e a chave de LLM com teto de gasto. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.2: Vazou: rotação, gestão de chaves e inventário criptográfico

**Goal:** o aluno executa o roteiro de segredo vazado na ordem certa, com a rotação antes da limpeza e a confirmação de que a chave velha morreu, desenha o sistema para que uma chave vazada alcance pouco e possa ser trocada sem derrubar nada, troca chave estática por credencial curta onde dá, e mantém o inventário de onde cada chave, algoritmo e certificado mora, quem usa e quando vence.

Contexto para discorrer, do seu jeito: são seis da tarde. Ele abre o repositório público de um cliente e vê, num commit das duas, a chave secreta do Supabase. O coração acelera e a mão vai sozinha para o git: apagar o arquivo, reescrever o histórico, forçar o push. Vinte minutos depois a chave sumiu da tela, e ele respira. Só que a chave continua funcionando, na mão de quem a copiou às duas e cinco.

Essa cena é a aula. Esconder um segredo não o desarma; o que o desarma acontece no painel de quem emitiu a chave, não no git. O fio dos marcos vai da noite do vazamento ao desenho que a torna pequena: a ordem dos passos, como trocar uma chave sem derrubar o sistema, como fazer cada chave alcançar pouco, como não ter chave guardada, e a lista que diz quais chaves existem.

Sala, sem oficina; reserve uns vinte minutos para a fluência no fim. Para caber, comece a fluência dentro da aula: a terceira linha do inventário, pedida em `inventario-cripto`, já pode ser do sistema dele. Se o tempo apertar, deixe de fora os "Para ir mais fundo" e conte o caso em três frases. A operação de segredos e a montagem de OIDC são da Infraestrutura 8.3 e 11.1: se ele as fez, encurte `duas-chaves` e `oidc`. Fica para depois: segredo e OIDC no CI (8.6), resposta a incidente inteira (13.2), aviso de dado pessoal (14.1), que campos cifrar (Arquitetura 6.5).

## Antes de começar

- **Segredo** (8.1): o valor que dá poder a quem o copia. Apagar o original não alcança as cópias.
- **Revogar e rotacionar:** revogar é fazer a chave parar de valer, no provedor. Rotacionar é trocar por uma nova *e* revogar a velha.
- **Token assinado** (3.4): um texto que diz quem é o portador, com prazo, e uma assinatura que qualquer um confere e só o emissor produz.
- **Cifra** (3.1): embaralhar com uma chave; sem a chave, o texto não volta.

## Como explicar

### rotacionar-primeiro

**Comece por:** a pergunta de previsão do marco, com a cena das 18h. Deixe ele dizer o primeiro comando.

**A ideia:** depois que um segredo sai, você tem dois problemas, e eles não têm o mesmo peso. Um é que o valor está *visível*. O outro é que o valor *funciona*. Limpar o histórico mexe só no primeiro, e nem isso resolve, porque as cópias ficam. Fazer a chave parar de valer resolve o segundo, e aí o primeiro quase deixa de importar: o que está exposto é uma chave que não abre nada.

Daí sai a ordem. Seis passos, cada um com o seu porquê:

1. **Conter.** O segredo ainda está saindo? Se ele está no bundle publicado ou num log que continua sendo escrito, a chave nova vai vazar pelo mesmo furo. Feche o furo. Num `.env` parado no histórico não há nada saindo: passe direto ao 2.
2. **Rotacionar.** Crie a nova, ponha em tudo que usa, revogue a velha.
3. **Confirmar que a velha morreu.** Chame com ela e veja a recusa.
4. **Investigar o uso,** a partir da *exposição*, não da descoberta.
5. **Limpar o histórico,** se ainda quiser. É faxina, não defesa.
6. **Avisar** quem depende da chave, o dono da conta (às vezes é o cliente) e, se houve acesso a dado pessoal, seguir o caminho da 13.2 e da 14.1.

**Mostre:** as duas versões da mesma noite.

```
14:00  a chave entra no repositório público
18:00  você descobre

Pela limpeza                                Pela rotação
18:05  reescreve o histórico, força push    18:05  cria a chave nova
18:25  a chave sumiu da tela                18:15  app no ar com a nova
18:26  a chave velha responde 200           18:20  revoga a velha
       em qualquer terminal do mundo        18:21  a chave velha responde 401
                                            18:22  olha os logs das 14:00 até 18:20
```

E a confirmação do passo 3, no terminal, com projeto e tabela fictícios. O primeiro comando prova que o endereço está certo; sem ele, um erro de digitação também pareceria "recusada".

```bash
URL="https://projeto-ficticio.supabase.co/rest/v1/clientes?select=id&limit=1"
curl -s -o /dev/null -w '%{http_code}\n' "$URL" -H "apikey: $CHAVE_NOVA"     # 200
curl -s -o /dev/null -w '%{http_code}\n' "$URL" -H "apikey: $CHAVE_VELHA"    # 401
```

O painel confirma pelo outro lado: a secreta apagada some da lista, e as legadas aparecem como desligadas.

**Onde confunde:** três coisas.
- O guia do Supabase abre com "corrija a causa antes de rotacionar". Parece contradizer "rotacione primeiro", e não contradiz: causa é o furo, o passo 1. Limpar o histórico é outra coisa, o passo 5.
- "Se eu revogar agora, o site cai." Se alguém está *usando* a chave neste momento, revogue já e aceite a queda: minutos fora do ar custam menos que o banco lido. Para saber, gaste um minuto nos logs do provedor, olhando a última hora. Na dúvida, trate como em uso.
- "Ninguém usou, olhei os logs de hoje." A janela começa às 14h, não às 18h.

**Se ele travar:** perderam a chave da sua casa, com o endereço no chaveiro. Você procura a chave na rua ou troca a fechadura? Procurar é a limpeza.

**Para ir mais fundo:**
- O próprio GitHub manda revogar primeiro, diz que depois disso em geral nem é preciso reescrever o histórico, e só recomenda a reescrita para o que não se revoga, como dado pessoal. O suporte deles só remove cópias em cache quando trocar a credencial não resolve o risco. Se reescrever, a ferramenta é o `git filter-repo`.
- Log tem prazo. No Supabase, em dezembro de 2026, os logs de API e banco duram 1 dia no plano Free, 7 no Pro, 28 no Team. Se a exposição foi há seis dias, exporte o que houver antes de qualquer outra coisa do passo 4.
- O que procurar: leitura grande ou fora de hora, endereço estranho, consumo no painel de cobrança, e **persistência**, que é o atacante deixando outra porta: usuário novo, chave nova, função nova.
- Se vazou a `service_role` legada, desligar as legadas é metade. Elas são tokens assinados por um segredo do projeto, e o guia manda revogar também esse segredo, porque quem ainda confia nele aceita a chave vazada. E não religue as legadas para socorrer um cliente esquecido: religar devolve a chave vazada.

### duas-chaves

**Comece por:** "você revogou a velha e, três segundos depois, o site caiu. O que faltou?". Faltou alguém já estar usando a nova.

**A ideia:** trocar sem parar exige um período em que **as duas chaves valem juntas**. São quatro movimentos, nesta ordem: criar, distribuir, confirmar, revogar. O erro é pular o terceiro, porque sempre há um lugar esquecido usando a velha.

**Mostre:**

```
chave velha   ████████████████████████████░░░░░░    revogada só aqui
chave nova                ██████████████████████████
              criar ──► distribuir ──► confirmar ──► revogar
                        app, worker,    todo mundo
                        cron, webhook   usa a nova?
```

Na Vercel, o passo "distribuir" tem uma pegadinha. Trocar a variável no painel não muda o que está no ar: só deploy **novo** recebe o valor novo. Trocou a variável, refaça o deploy, e só então revogue.

**Onde confunde:** achar que rotação em emergência e rotação de rotina são a mesma receita. Na rotina, a sobreposição é longa e tranquila. Com abuso em curso, ela encolhe a zero.

**Se ele travar:** a troca de turno de um hospital. O novo plantonista chega antes de o antigo sair. Ninguém manda o antigo embora e depois liga para o novo.

**Para ir mais fundo:** deploys antigos guardam o valor com que foram construídos. Um *rollback*, ou um preview antigo ainda aberto, volta a usar a chave velha e quebra depois da revogação. E há credencial que não aceita duas ao mesmo tempo: o Postgres guarda uma senha só por usuário, então trocá-la invalida a anterior na hora (a conexão já aberta continua até fechar). Contorno: um segundo usuário do banco com as mesmas permissões, e você alterna entre os dois.

### raio-de-explosao

**Comece por:** o cenário da aplicação do marco, a agência com doze clientes e uma chave só. Pergunte o que acontece com os outros onze.

**A ideia:** **raio de explosão** é tudo que um segredo vazado alcança. Você não controla se uma chave vai vazar; controla o tamanho do raio. A regra é dar a cada um a sua: uma chave por **componente** (a rota de webhook, o worker, o relatório), por **ambiente** (produção e teste) e, quando você entrega para vários clientes, por **cliente**.

Isso tem um segundo efeito, menos óbvio. Chave compartilhada transforma toda rotação numa parada geral. Quem tem medo de parar adia, e a chave vazada continua viva por semanas. Chave separada é o que torna a rotação barata o bastante para você fazer.

**Mostre:**

```
Uma chave para todos                      Uma chave por cliente
vazou no projeto da padaria               vazou no projeto da padaria
 → gasta a cota dos doze                   → gasta a cota da padaria, até o teto dela
 → a fatura não diz quem gastou            → o painel mostra qual disparou
 → trocar = mexer em 12 projetos hoje      → trocar = 1 projeto, 10 minutos
```

A chave de LLM merece uma frase própria, porque ela é dinheiro. Ponha um **teto de gasto no provedor**, e não só no seu código: quem roubou a chave fala direto com o provedor e nunca passa pelo seu código. E um alerta de consumo que chegue a uma pessoa, porque o primeiro sinal de uma chave de LLM vazada costuma ser a conta.

**Onde confunde:** alerta não é teto. Com o alerta, chega um e-mail e o consumo continua; com o teto, o provedor passa a recusar. Leia na tela dele qual dos dois está configurado.

**Se ele travar:** um hotel em que todos os quartos abrem com a mesma chave. Um hóspede perde a dele. Quantas fechaduras você troca?

**Para ir mais fundo:**
- Conferido em dezembro de 2026. Na OpenAI há teto por organização, por projeto e por chave, mas ele só recusa se a opção de limite rígido estiver ligada; sem ela, é só alerta. Na Anthropic, o teto mensal vale para a organização e para cada *workspace*, e a doc avisa que o limite no workspace padrão pode não contar parte do uso: dê um workspace próprio a cada cliente.
- A `service_role` legada era uma só, e trocar o segredo que a assinava invalidava todas as legadas juntas. As secretas novas são várias e independentes.
- Na Vercel, uma política opcional do time obriga cada Secret a ter um valor em produção diferente do dos outros ambientes.

### oidc

**Comece por:** "e se não houvesse chave nenhuma guardada?". Deixe soar impossível por um instante.

**A ideia:** uma chave guardada é um segredo parado à espera de alguém. Dá para trocá-la por outra coisa: uma **prova de identidade que dura pouco**. Em três passos:

1. Você combina uma vez com a nuvem: "confie no que a Vercel disser sobre o meu projeto, só em produção".
2. Quando a função roda, a Vercel lhe entrega um token assinado que diz quem ela é.
3. A função mostra o token à nuvem, que confere a assinatura e a regra e devolve uma credencial temporária.

Esse jeito se chama **federação por OIDC**, o mesmo protocolo do "Entrar com Google" (4.3), só que quem faz login é um programa. O GitHub Actions faz igual com cada tarefa do CI.

**Mostre:** o pedaço do token que importa, e a regra que o lê.

```
Token que a função recebe, assinado pela Vercel:
  sub: "owner:minha-agencia:project:loja:environment:production"
  exp: daqui a pouco

Regra na AWS, escrita uma vez:
  aceito quem a Vercel assinou,  SE  sub == "owner:minha-agencia:project:loja:environment:production"

um preview do mesmo projeto      sub termina em :preview         → recusado
alguém com o token de ontem      exp no passado                  → recusado
```

Repare no que sumiu: não há `AWS_SECRET_ACCESS_KEY` em lugar nenhum. O atacante que copiar todas as variáveis do projeto não leva uma chave que dure. Leva um token que vence, com um alcance escolhido por você.

**Onde confunde:** "o token também pode ser roubado, então dá na mesma". Pode, e quem o rouba age até ele vencer. A diferença é não haver prêmio guardado: um vazamento descoberto uma semana depois já não vale nada. O outro engano é escrever a regra frouxa. Se ela aceita qualquer projeto do time, ou qualquer branch do repositório, o prêmio volta.

**Se ele travar:** o crachá de visitante. A portaria confere quem você é e imprime um que vale só hoje e só para o quinto andar. A empresa não deu chave a ninguém; perdido o crachá, amanhã ele é papel.

**Para ir mais fundo:** "curta" quer dizer de minutos a horas. Na AWS, a credencial temporária vai de 15 minutos a 12 horas, conforme a configuração; o token que a função da Vercel recebe vale 2 horas. No GitHub, repositório criado depois de 15 de julho de 2026 usa um formato novo no `sub`, com identificadores numéricos: confira o seu antes de escrever a regra. A regra completa confere também o `aud`, o campo que diz para quem o token foi feito; o exemplo acima traz só o `sub`, que é onde se erra. A mesma ideia no banco se chama **segredo dinâmico**: o cofre cria um usuário de Postgres para aquele pedido, com prazo, e o apaga depois.

### inventario-cripto

**Comece por:** "quantas chaves o seu sistema tem? Diga um número." Depois contem juntos: banco, LLM, webhook, e-mail, assinatura de JWT, deploy, certificado do domínio. O número dele costuma ser a metade.

**A ideia:** ninguém troca o que não sabe que existe. O **inventário criptográfico** é uma tabela com uma linha por chave, certificado ou segredo, e ela responde no dia ruim: onde mora, quem usa, quem pode trocar, quando vence, quem é o dono.

**Mostre:** duas linhas preenchidas, e peça a terceira.

| O que é | Algoritmo | Onde mora | Quem usa | Quem troca | Vence | Última troca | Dono |
|---|---|---|---|---|---|---|---|
| Chave secreta do Supabase, worker | não se aplica (valor sorteado) | Vercel, projeto `worker` | worker de e-mail | Ana, Beto | não vence | 02/12/2026 | Ana |
| Certificado de `app.loja.com.br` | ECDSA P-256 | plataforma | visitantes | automático | 12/03/2027 | automático | Beto |

"Onde mora" é a coluna que mais ensina. Cifrar um dado só muda alguma coisa se a chave estiver **longe** dele. Um backup cifrado com a chave na mesma pasta é um backup aberto. Uma coluna cifrada no Postgres com a chave numa tabela do mesmo banco, também: quem leva um leva o outro.

Mas, se a chave mora longe, cada leitura teria de mandar o dado até ela. A saída tem nome, **envelope encryption**, e usa duas chaves:

```
cadastro da Ana  ──cifrado com──►  chave de dados nº 1    (pequena, fica ao lado do dado, CIFRADA)
cadastro do Beto ──cifrado com──►  chave de dados nº 2    (idem)
                                        │ cifradas com
                                        ▼
                                   chave-mestra            (nunca sai do KMS)
```

O **KMS** é o serviço que guarda a chave-mestra e não a entrega a ninguém: você manda a chave pequena, ele devolve aberta. O dado grande nunca sai do lugar. Pare aqui e faça a pergunta de conceito do marco, antes de explicar a rotação.

A resposta, depois que ele tentar: trocar a chave-mestra é abrir e fechar de novo só as chaves pequenas. Os cadastros nem são tocados.

**Onde confunde:** "cifrei, então está protegido". Pergunte sempre de quem. Cifra em repouso protege de quem leva o disco ou o backup. Não protege de quem está dentro do programa que sabe abrir, como mostra o caso desta aula. E, se quem vazou foi uma chave de *dados* já aberta, trocar a mestra não adianta: aquele dado precisa ser cifrado de novo.

**Se ele travar:** o cofre da recepção do hotel. Cada quarto tem a sua chave, e as chaves dos quartos ficam dentro do cofre. Mudou o segredo do cofre? Você não troca a fechadura dos quartos.

**Para ir mais fundo:**
- Três casas para uma chave, do melhor para o pior: no KMS, ela nunca sai, e você pede a operação; no cofre, ela sai para quem tem permissão, com registro; em variável de ambiente, sai para qualquer código do processo (8.1).
- No AWS KMS, a rotação nem abre as chaves pequenas: o serviço guarda a versão velha da mestra só para ler o que ela já fechou. A documentação avisa que isso não ajuda em nada se a chave vazada foi uma de dados.
- Toda chave tem um ciclo de vida: gerar, distribuir, guardar, usar, trocar, tratar como comprometida, destruir. Destruir a chave também é um jeito de apagar o que ela cifrou.
- Quando um segredo precisa estar no repositório, o `sops` cifra só os valores de um YAML, JSON ou `.env` e deixa os nomes legíveis, então o diff mostra *qual* mudou sem mostrar o conteúdo. A chave pode ser do `age` ou de um KMS.
- A coluna de algoritmo é o plano para o pós-quântico (3.1): no dia de trocar um algoritmo, a lista diz onde ele está. No ASVS 5.0, política de ciclo de vida de chaves e inventário criptográfico são o 11.1.1 e o 11.1.2.

## Marcos

`node .claude/scripts/trilha.js milestone 8.2 <id>`:

- `rotacionar-primeiro`: ele sabe a ordem (conter, rotacionar, confirmar, investigar, limpar, avisar) e por que limpar não é defesa. *Previsão, antes:* a chave secreta do Supabase de um cliente foi commitada num repositório público às 14h; você viu às 18h. Qual é o primeiro comando, e o que reescrever o histórico às 18h05 resolve? Nesse cenário nada continua saindo, então rotacionar é mesmo o primeiro passo. Caça quem começa pelo `git filter-repo`.
- `duas-chaves`: ele sabe trocar com a velha e a nova válidas por um tempo, e confirmar antes de revogar.
- `raio-de-explosao`: ele separa chave por componente, ambiente e cliente, e sabe que alerta de gasto não é teto. *Aplicação:* uma agência atende doze clientes com uma única chave do provedor de LLM no `.env` de todos os projetos. Vazou de um deles. O que acontece com os outros onze, e como você desenha da próxima vez? Caça quem só pensa no cliente que vazou.
- `oidc`: ele explica por que credencial curta e federada tira o prêmio de quem rouba.
- `inventario-cripto`: ele sabe o que entra no inventário, onde cada chave deve morar e por que backup cifrado com a chave ao lado não protege. *Conceito:* por que envelope encryption torna a rotação da chave-mestra barata? Caça quem acha que trocar a chave-mestra é recifrar todos os dados.

## Caso real

CircleCI, dezembro de 2022 a janeiro de 2023. Ele já ouviu o começo na 4.2: um programa malicioso roubou do notebook de um engenheiro uma sessão já aberta. Agora conte a outra metade, vista por quem era cliente. Feche a aula com ela, depois do `inventario-cripto`.

A CircleCI guardava as chaves de muitas empresas, para publicar o código delas. Estava tudo cifrado em repouso. Não adiantou: o atacante tirou a chave de cifra de dentro de um processo em execução, que precisava dela para trabalhar. Em 4 de janeiro, o recado aos clientes foi: troquem **todos** os segredos guardados aqui.

Imagine receber isso. Que segredos eu tinha lá? Muita gente não sabia, e a empresa precisou publicar um script que listava, para cada cliente, o que havia guardado. O relatório também disse a janela de investigação: de 16 de dezembro, o dia em que o notebook foi infectado, até o dia em que cada um terminasse a rotação. Não desde o aviso.

Ligue de volta, um marco por frase: rotacionar antes de tudo; a investigação começa na exposição; cifra não protege de quem lê o processo; e aquele script era o inventário que faltava. Entre as lições, a própria empresa listou facilitar o uso de OIDC.

## Fluência

Em texto, aqui. Ele escolhe um sistema dele e escreve: (1) o roteiro de vazamento da chave secreta do Supabase e (2) o da chave do provedor de LLM, em que basta dizer o que muda em relação ao primeiro, com os passos na ordem, onde clicar ou que comando rodar, como confirmar que a velha morreu e que logs olhar, com a janela de tempo; e (3) o inventário criptográfico desse sistema, em tabela, com chaves, segredos de webhook, chave de assinatura de JWT, certificados e o que mais houver. Só nomes e lugares, nunca os valores.

Você confere se é o sistema dele e pergunta o que estiver vago ("onde você vê o uso da chave velha?"). Passa se a rotação vem antes de qualquer limpeza, há um passo explícito de confirmação da revogação e um de investigação de uso com janela começando na exposição, e todo item do inventário tem dono e vencimento (ou "não vence", dito). Registre com `fluencia 8.2 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Esconder não é revogar. Primeiro a chave para de valer, e eu confirmo com uma chamada; a faxina do histórico vem depois.
- Para trocar sem cair, as duas chaves valem juntas por um tempo: criar, distribuir, confirmar, revogar.
- Cada componente, ambiente e cliente tem a sua chave. Se vazar a de ___, o que cai no meu sistema é ___.
- A melhor chave é a que não existe guardada: prova de identidade que vence.
- Cifrar só protege se a chave mora longe do dado, e eu só troco o que está na minha lista.

Onde isso entra: o roteiro e o inventário da fluência vão para o repositório de cada sistema, sem nenhum valor dentro. São a primeira coisa que ele abre no dia em que vazar.

Próxima: 8.3, Dependências: código de terceiros com seus privilégios. Gancho: hoje alguém precisou errar para a chave sair; amanhã ninguém erra, e ela sai enquanto ele roda `npm install`.
