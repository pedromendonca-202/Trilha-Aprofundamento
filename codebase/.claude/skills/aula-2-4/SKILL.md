---
name: aula-2-4
description: Aula 2.4, GitHub de empresa. O aluno põe os repositórios numa organização com dois donos, dá a cada pessoa só o cargo de que precisa, separa a regra que a máquina impede da que é só combinada e desenha a entrada e a saída de alguém. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.4: GitHub de empresa

**Goal:** o aluno desenha uma organização em que qualquer pessoa pode sair amanhã sem nada parar e sem nada ficar aberto para ela, sabe quais regras da `main` o plano dele faz valer, e escreve o combinado do time do tamanho do time.

Contexto para discorrer, do seu jeito: comece com uma pergunta desconfortável. Se o Caio sair da Farol hoje, em bons termos, o que para? Quase todo time pequeno responde "nada, ele entrega as senhas". Depois olha, e descobre que o `motor` está na conta pessoal dele, que a publicação do conteúdo usa um token dele, e que só ele consegue convidar a próxima pessoa. E há a pergunta inversa, que quase ninguém faz: o que ele **continua** conseguindo abrir daqui a seis meses?

As duas perguntas valem também para férias, doença e notebook roubado, e são a régua da aula inteira. Na 2.1 ele fez o mapa das contas de serviço; hoje é a do código. Como dividir o trabalho e resolver o conflito entre duas pessoas é a 2.5.

## Antes de começar

- **Segunda pessoa na conta** (2.1): cada serviço com dois que mandam. Hoje a mesma regra vale para o GitHub.
- **Pedir e impedir** (1.4): o texto pede, a máquina impede. A CI com `npm run verificar` é a máquina; falta o GitHub não deixar passar por cima dela.
- **Proteger a `main` é proteger a produção** (2.1): o merge publica, então quem pode juntar pode publicar.

## Como explicar

### conta-da-empresa

**Comece por:** "de quem é o repositório `motor`?". No endereço dele, depois de `github.com`, vem `caio/motor`. Caio o criou num sábado, e deu acesso à Ana.

**A ideia:** no GitHub há dois tipos de lugar para um repositório morar. Na **conta pessoal**, ele é da pessoa: só ela apaga, transfere ou muda as regras. Na **organização**, ele é de uma entidade que não tira férias, e as pessoas entram e saem dela com a própria conta. Ninguém cria uma conta "da empresa" para dividir a senha: a organização não tem login, e é isso que a faz funcionar. Cada ação fica com o nome de quem fez, e tirar uma pessoa não mexe nas outras.

A organização tem **donos**, que podem tudo: convidar, remover, pagar, apagar. Um dono só é o mesmo problema da conta pessoal com outro nome. Se ele perde o celular, ninguém mais consegue nem convidar um substituto. O GitHub recomenda pelo menos dois. Mais que o necessário também atrapalha: dono passa por cima de qualquer cargo, então quatro donos em quatro pessoas é uma empresa sem cargos.

**Mostre:**

```
caio/motor     mora na pessoa       Caio sai, o repositório sai
farol/motor    mora na organização  Caio sai, o repositório fica

organização farol
  donos      Ana e Bia       convidam, pagam, mudam regra
  membros    Caio e Téo      trabalham; o alcance vem do time
```

**Onde confunde:** "mas o Caio é quem mais mexe no `motor`, ele tem de ser o dono". É a mesma palavra para duas coisas. Ser dono da organização é ter a chave do prédio. Cuidar do `motor` é responder por ele, e para isso o cargo de escrita basta.

**Se ele travar:** a organização é o prédio da empresa, e o repositório é uma sala. Hoje o `motor` fica na garagem da casa do Caio. Ele empresta a chave com boa vontade, e continua sendo a garagem dele.

**Para ir mais fundo:** transferir um repositório leva issues, PRs, segredos e chaves de deploy, e os endereços antigos redirecionam. Nunca crie outro repositório com o nome antigo no lugar antigo: isso apaga o redirecionamento para sempre. Depois de transferir, confira a ligação com Vercel, Railway e Supabase, que não encontramos documentada como garantida. A organização também pode exigir o segundo fator de todos, e para cinco pessoas essa é a primeira chave a ligar.

### menor-alcance

**Comece por:** Téo escreve as aulas, no repositório `conteudo`. Hoje ele consegue mudar a `main` do `painel`. Ele nunca quis isso. Por que é um problema, se todos confiam nele?

**A ideia:** o risco não é o Téo. É o que alcança as coisas **por meio** do Téo: o agente dele na pasta errada, o notebook esquecido, o token que vazou. O cargo é o tamanho do estrago possível num dia ruim, e não uma nota de confiança. Dito assim, ninguém se ofende ao receber menos.

O alcance de alguém é o **maior** valor entre três fontes: a **permissão-base**, que vale para todo membro em todo repositório; os **times** em que a pessoa está; e o acesso dado a ela direto. Como vale o maior, um time com pouco acesso não reduz nada se a base for larga. Por isso se começa por baixo: base em leitura, e escrita só pelo time.

Os cargos que um time pequeno usa são três: **leitura** (vê e comenta), **escrita** (envia código e aprova PR) e **administração** (muda as regras daquele repositório). Prefira sempre o time à pessoa: quando o Téo sair do time `conteudo`, o acesso some de todos os lugares de uma vez.

**Mostre:** o cálculo, com ele preenchendo a última coluna.

| | Base | Time | Vale |
|---|---|---|---|
| Téo no `painel`, hoje | escrita | nenhum | **escrita** |
| Téo no `painel`, base em leitura | leitura | nenhum | **leitura** |
| Téo no `conteudo`, base em leitura | leitura | `conteudo`: escrita | **escrita** |
| Ana no `painel` | leitura | nenhum | **tudo** (é dona da organização) |

**Onde confunde:** achar que leitura é o certo para tudo. Num time de cinco, todos lerem tudo costuma ajudar: quem não vê o código do outro inventa uma cópia. Fecha-se a leitura quando há um motivo com nome, como gabarito de prova ou dado de aluno. E aí o corte é por repositório, porque o GitHub não dá acesso a uma pasta só (2.3).

**Se ele travar:** "o que é a pior coisa que o agente de IA do Téo consegue fazer hoje à tarde, sem ninguém clicar em nada?".

**Para ir mais fundo:** há outros três cargos no meio: triagem, moderação e manutenção. O mundo fora da empresa entra como **colaborador externo**: só no repositório em que foi convidado, sem a base e sem time. Um programa que precisa de acesso não deve usar o token de uma pessoa, porque ele nasce com o alcance dela e morre quando ela perde o acesso; é caso de *GitHub App*, uma identidade da própria organização.

### trava-na-main

**Comece por:** a Farol combinou no grupo que ninguém envia direto para a `main`. Na sexta, às 19h, Caio enviou. Ele não mentiu nem esqueceu: tinha pressa, e o comando funcionou. Pergunte o que faltou.

**A ideia:** faltou o comando não funcionar. No GitHub, isso se chama **ruleset**, um conjunto de regras que vale para uma branch. Cada regra responde a um acidente que acontece de verdade:

| Regra | O acidente que ela impede |
|---|---|
| só entra por PR | o push direto de sexta às 19h |
| a checagem `verificar` tem de passar, com a branch atualizada | o merge com a CI vermelha, ou verde contra uma `main` que já mudou (2.5) |
| não apagar nem reescrever o histórico | o `--force` que some com o commit do colega |
| aprovação de outra pessoa, em tudo ou só em certas pastas | a mudança que só o autor, ou só a IA dele, leu |
| ninguém na lista de exceção | "a regra não vale para mim" |

As três primeiras quase não custam. A quarta custa espera, e é a que se decide: ninguém aprova o próprio PR, então exigir uma aprovação supõe **duas pessoas disponíveis, sempre**. Num time de dois, isso para o trabalho nas férias de um.

O **CODEOWNERS** completa: um arquivo que diz quem é chamado para revisar cada pasta. Sozinho ele convida; com a regra que exige o dono da pasta, obriga. Use onde errar custa caro: migrations, login, `.github/`. Lê-se de cima para baixo, e **vale a última linha que casar**. Uma linha com `*` dá dono a tudo, e com a regra ligada todo PR passa a esperar alguém.

**Mostre:** um arquivo que parece certo. Quem é chamado num PR que muda `.github/workflows/ci.yml`?

```
/.github/        @ana @bia
*                @farol/plataforma       ← a última que casa: apagou a de cima
```

E o certo: do geral para o específico, e os dois nomes na mesma linha, porque em linhas separadas só o último vale.

```
*                @farol/plataforma
/.github/        @ana @bia
```

**Onde confunde:** escrever a regra, ver na tela e achar que ela vale. No plano grátis, regra e CODEOWNERS só valem em repositório **público**. No privado, o arquivo está lá, bonito, e ninguém é chamado. Sem pagar, o que resta é um combinado, e então ele precisa ser tratado como combinado: escrito, e lembrado.

**Se ele travar:** faça-o dizer, regra por regra, qual acidente dos últimos meses ela teria impedido. A que não tiver resposta fica de fora.

**Para ir mais fundo:** lido em 14/12/2026, para repositório **privado** de organização. Confira na página de preços antes de decidir.

| | Free | Team, US$ 4 por pessoa por mês |
|---|---|---|
| Organização, times, cargos | sim | sim |
| Ruleset e CODEOWNERS | não | sim |
| Exigir aprovação antes de publicar (*environment*) | não | não; só no Enterprise, US$ 21 |

Para a Farol, quatro pessoas, são US$ 16 por mês para o combinado virar trava. Conjuntos de regras se somam, e prevalece o mais rígido. O nome da checagem exigida tem de ser idêntico ao do job na CI; se alguém renomeia o job, todo PR fica esperando uma checagem que nunca chega. Linha do CODEOWNERS com time que não existe ou sem escrita é ignorada, sem aviso no PR.

### entrada-e-saida

**Comece por:** a lista do que o Caio usou nos últimos dois anos: a conta do GitHub, o convite da Vercel, a chave de deploy que ele criou para o servidor, a `DATABASE_URL` que ele copiou para testar, o clone no notebook. Ana clica em "remover da organização". O que fecha?

**A ideia:** fecha a primeira, e só ela. Há duas listas para montar, e a maioria só pensa em uma:

- **O que para**, porque dependia da conta dele: o que só ele mandava, e tudo que rodava com o token pessoal dele.
- **O que continua aberto**, porque nunca dependeu da conta dele: o que ele **sabe** (senha, endereço do banco), o que não está ligado a ninguém (chave de deploy) e a conta dele em cada outro serviço.

O acesso se remove; o segredo se **troca**. Não há como fazer alguém desver um valor, e trocar não é desconfiança: é o que torna a saída limpa para os dois lados, porque ninguém vai suspeitar de quem saiu se algo acontecer depois.

Então existe um roteiro, escrito antes, com quem faz cada passo. E a pergunta que o testa: se quem sai é justamente quem faz o passo, quem faz? A entrada é a mesma lista ao contrário, e é na entrada que ela se escreve, porque cada acesso dado sem anotar é um que ninguém lembra de tirar.

**Mostre:**

| Passo | O que é | Quem faz, se não for quem sai |
|---|---|---|
| 1. remover da organização do GitHub | some de times e repositórios | Ana ou Bia |
| 2. remover de Vercel, Supabase e Railway | são outras contas, cada uma no seu painel | Ana ou Bia |
| 3. trocar os segredos que a pessoa viu | `DATABASE_URL` e o que mais estiver no mapa | Bia ou Ana |
| 4. refazer as chaves de deploy que ela criou | continuam valendo depois da remoção | Bia ou Ana |
| 5. passar adiante as tarefas e os PRs abertos | o trabalho, e não só o acesso | quem cuida do repositório |

**Onde confunde:** tratar a saída como assunto de briga. Quem mais ganha com o roteiro é quem sai bem: não recebe mensagem num domingo, três meses depois, porque um serviço parou. Avise a pessoa antes, com o dia e a lista.

**Se ele travar:** devolver o crachá não devolve a senha do wi-fi. Ela continua na cabeça da pessoa até alguém trocar.

**Para ir mais fundo:** o GitHub documenta as duas metades. O token pessoal fica inativo quando a pessoa perde o acesso. A chave de deploy continua ativa, porque está ligada ao repositório, e não tem data de validade. O clone na máquina também fica: pede-se que a pessoa apague, e confia-se. Na entrada de quem publica, lembre a vaga paga da Vercel (2.1).

### decisao-do-time

**Comece por:** "quais PRs precisam mesmo esperar alguém?". Ele vai dizer "todos" ou "nenhum". Peça um caso em que a resposta dele atrapalha.

**A ideia:** toda regra cobra um pedágio de cada mudança, todo dia, para impedir um acidente de vez em quando. Vale onde o acidente é caro. Há um jeito conhecido de separar isso, o **Ship / Show / Ask**: *ship* é juntar direto; *show* é abrir o PR, deixar a máquina verificar, juntar e conversar depois; *ask* é esperar a resposta. Para um time de cinco, uma boa partida é: banco, login, permissão, dinheiro, dado pessoal e contrato entre sistemas são sempre *ask*; o resto é *show*. Como a `main` só aceita PR, o *ship* fica de fora. E a máquina sabe fazer isso: zero aprovações para todos, mais a exigência do dono nas pastas do CODEOWNERS, sem a linha do `*`.

Com isso, ele escreve o **combinado do time**, uma página com o que a máquina não sabe cobrar: em quanto tempo se responde a um PR, quem substitui quem, o que é *ask*, onde se conversa, e como o próprio combinado muda (por PR). A regra de ouro é não escrever o que ninguém vai cumprir, porque a primeira regra ignorada ensina a ignorar as outras.

Mais duas peças poupam perguntas. O **modelo de PR** já abre com as perguntas que o revisor faria. O **formulário de tarefa** não deixa começar um trabalho sem dizer quando ele acaba. E um quadro de três colunas (a fazer, fazendo, feito) responde "quem está com isso?".

**Mostre:** um modelo de PR curto. A penúltima pergunta é a que mais ensina.

```markdown
## Por que mudou

## O que mudou

## Como conferir
Rode: 

## Como voltar atrás
- [ ] desfazer o merge resolve
- [ ] não resolve, porque fica para trás: 

## Onde quero os seus olhos
(inclua o que o agente escreveu e você ainda não leu com calma)
```

**Onde confunde:** copiar o processo de uma empresa de mil pessoas. Lá, quem revisa não conhece quem escreveu. Aqui, os cinco se falam todo dia. Se o modelo de PR tem vinte caixas, marca-se tudo sem ler, e ele deixa de existir.

**Se ele travar:** peça a última vez em que alguém do time esperou alguém. A regra que teria resolvido aquilo é a primeira linha do combinado.

**Para ir mais fundo:** repositório que saiu de uso se **arquiva**: fica só para leitura, dá para desfazer, e ninguém mais conserta o repositório errado. Antes, feche o que está aberto e ponha no README o endereço do substituto. Dá para guardar modelos padrão num repositório chamado `.github` da organização, mas ele precisa ser público, e o CODEOWNERS não entra nessa herança.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| organização com dois donos e segundo fator para todos | login único da empresa, com entrada e saída automáticas | cinco níveis de cargo para cinco pessoas |
| base em leitura e dois times | um time por sistema, e leitura fechada onde houver motivo | acesso pedido por formulário, com prazo |
| PR e checagem obrigatórios; aprovação onde errar custa caro | duas aprovações em banco e pagamento | duas aprovações em tudo |
| 3 a 5 linhas de CODEOWNERS | um dono por pasta | uma pessoa diferente por arquivo |
| roteiro de saída escrito e testado num simulador | revisão de acessos a cada três meses | auditoria mensal com ata |

## Marcos

`node .claude/scripts/trilha.js milestone 2.4 <id>`:

- `conta-da-empresa`: ele sabe que o repositório mora na organização, que cada um entra com a própria conta e que são pelo menos dois donos. *Aplicação:* só o Caio é dono, e perdeu o celular do segundo fator; o que a Farol não consegue fazer hoje? Convidar, remover, mudar regra, pagar; o código dos membros segue andando. Caça quem confunde dono da organização com responsável pelo código.
- `menor-alcance`: ele calcula o cargo que vale. *Previsão:* Téo está num time com leitura no `site`, e a base da organização é escrita; ele consegue enviar código para lá? Consegue, vale o maior. Caça quem acha que o time reduz.
- `trava-na-main`: ele liga cada regra a um acidente, sabe que a última linha do CODEOWNERS vence e que, no plano grátis, regra em repositório privado não trava nada. *Previsão:* um time de dois exige uma aprovação, e um deles sai de férias; o que acontece? Nada entra, ou alguém abre uma exceção e ela fica.
- `entrada-e-saida`: ele separa o que para do que continua aberto. *Aplicação:* Caio foi removido da organização; a publicação do `conteudo`, que usa o token dele, e o servidor que baixa o `motor` com a chave de deploy, o que acontece com cada um? A primeira para; o segundo continua, inclusive para quem tiver a chave. Caça quem acha que o botão de remover resolve.
- `decisao-do-time`: ele decidiu, por escrito, quantas aprovações, onde, e o que fica só combinado, para o projeto **dele**. *Para ele defender:* qual acidente cada regra impede, quem espera por causa dela, e o que o faria mudar o número. Passa se ele sabe dizer o custo. Caça quem só copiou a lista.

## Caso real

RubyGems, setembro de 2025. É o serviço de onde o mundo Ruby baixa bibliotecas. Conte sem nomes e sem tomar lado, porque há versões em disputa. A entidade que cuida do serviço quis encerrar o acesso de duas pessoas que saíam, e não havia roteiro. Alguém removeu pessoas no nível mais alto do GitHub, sem saber que isso tirava tudo de uma vez, de todos os times e repositórios, e que só se refazia por convite. No mesmo dia, cortou-se o acesso individual de uma delas à nuvem, e ninguém trocou a senha da conta principal, que era compartilhada. Entre 19 e 30 de setembro, essa senha foi usada sem autorização. A entidade diz não ter achado dano a dados de usuários. Use depois de `entrada-e-saida`: o primeiro erro é da lista "o que para", o segundo é da lista "o que continua aberto", e os dois cabem numa página escrita antes.

## Laboratório

Na oficina, de 30 a 40 minutos. O objetivo é redesenhar os acessos da Farol até qualquer pessoa poder sair. Os acessos são um arquivo, e nenhuma conta é tocada. Da pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs preparar 2.4
```

O `LEIA.md` da pasta `labs/2.4` tem cada passo. Peça a ele:

1. **Prever e tirar o Caio.** Escrever o que para e o que fica aberto, e só então `node labs/2.4/simular.mjs sair caio`. *Esperado:* quatro coisas param e cinco continuam abertas. *Se ele acertou todas as que param e esqueceu as abertas*, é o resultado mais comum, e é a aula.
2. **Redesenhar.** Mudar o `acessos.json` e rodar `node labs/2.4/simular.mjs` a cada mudança. *Esperado:* o resumo chega a zero para as quatro pessoas. *Se Ana é dona e o passo do Supabase ainda falha para ela*, o passo só tem a própria Ana: falta quem faça quando é ela quem sai.
3. **Os arquivos.** Consertar o `CODEOWNERS` do rascunho e escrever o modelo de PR e o formulário de tarefa no `modelo`. *Se a conferência disser que uma linha nunca vale*, outra mais abaixo casa com os mesmos arquivos.
4. **O guia.** `guia/github.md`, com os papéis no lugar dos nomes.

O Claude da oficina pode editar o JSON e o YAML. Quem são os donos, quantas aprovações e onde, é decisão dele.

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 2.4` termina assim:

```
ok     acessos.json continua sendo a Farol inteira
ok     quem quer que saia, nada para
ok     quem quer que saia, o roteiro fecha tudo o que ficou aberto
ok     ninguém pode mais, nem menos, do que o trabalho pede
ok     os donos foram escolhidos, e o porquê está escrito
ok     onde o merge publica, a main tem trava de verdade
ok     o que saiu de uso está arquivado, e só isso
ok     modelo/.github/CODEOWNERS: toda linha vale e tem dono que existe
ok     modelo/.github/CODEOWNERS: sempre há alguém além do autor
ok     o modelo de PR faz as perguntas que importam
ok     o formulário de tarefa diz quando ela está pronta
ok     guia/github.md está escrito com as suas palavras

2.4: passa (12 de 12)
```

A conferência vê se os acessos fecham; o julgamento é seu. Pergunte: por que estes dois donos? O que a sua regra de aprovação custa numa semana comum? Qual linha do combinado você acha que o time vai ignorar primeiro, e por que ela está lá?

**O que entra no modelo e no guia:** `modelo/.github/` com `CODEOWNERS`, modelo de PR e formulário de tarefa; `guia/github.md`, com donos, cargos, regras da `main`, entrada, saída e o combinado. Um commit no `modelo` fecha.

**Em dupla:** um escolhe em segredo quem sai, e se é férias ou demissão. O outro só tem o `guia/github.md` e narra os passos em voz alta. Cada "acho que" vira uma linha no guia. Depois troquem, e discutam o combinado até os dois assinarem.

**Opcional, no GitHub de verdade:** numa organização grátis de teste, com um repositório **público** e vazio de qualquer dado real, criar um ruleset na `main` (exigir PR, bloquear force push) e tentar enviar um commit direto. *Esperado:* o GitHub recusa o push. *Se passar,* veja se o ruleset está ativo (*Active*), se ele aponta para a `main` e se a conta dele está na lista de exceção.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O código mora na organização, cada um entra com a própria conta, e há sempre mais de um dono.
- O cargo é o tamanho do estrago num dia ruim, e vale o maior entre a base, o time e o acesso direto.
- Regra que a máquina não impede é combinado. No meu plano, as que impedem são ___.
- Remover a pessoa fecha a conta dela; o que ela sabe, só trocando. Quem faz isso no meu time, se quem sair for eu, é ___.

Próxima: 2.5, Várias pessoas mexendo na mesma coisa. Gancho: as portas estão certas, e agora duas pessoas entram ao mesmo tempo. O que acontece quando os dois PRs estão verdes, e a `main` quebra quando eles se juntam?
