---
name: aula-15-1
description: Aula 15.1, Ciclo de desenvolvimento seguro para um time pequeno. O SSDF como mapa da trilha, o template que já nasce seguro, o pipeline que barra as falhas da trilha em menos de dez minutos, a revisão com o agente e o roteiro do dia do CVE crítico. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 15.1: Ciclo de desenvolvimento seguro para um time pequeno

**Goal:** o aluno transforma a trilha num processo que roda sem depender da memória dele: sabe onde cada módulo cai no SSDF, monta um template que já nasce seguro, um pipeline que barra as falhas da trilha sem fazer ninguém esperar, um checklist de PR e um `CLAUDE.md` que o agente segue, e tem escritos o prazo por severidade, o canal para quem acha uma falha e o roteiro do dia do CVE crítico.

Contexto para discorrer, do seu jeito: abra com uma sexta-feira. São seis da tarde, o cliente quer uma tabela nova no ar hoje, e o aluno sabe tudo o que a trilha ensinou. Sabe que tabela nova precisa de RLS. Pede ao agente, testa a tela, publica e vai embora. Na segunda descobre que esqueceu. Não faltou conhecimento; faltou alguma coisa que lembrasse por ele.

Até aqui a trilha ensinou **o que** verificar. Esta aula responde **quando** e **por quem**, num time de uma a cinco pessoas em que o "time de segurança" é o próprio dev. A resposta é quase sempre a mesma: tirar a regra da cabeça e pôr no repositório. O que mora na cabeça falha na sexta à noite; o que mora no repositório roda sempre.

O fio dos marcos segue o caminho de uma mudança: um mapa para ver o que falta no processo dele, o projeto que começa certo, o robô que confere, a revisão do que o robô não vê, e o dia em que o problema nasce no código de outra pessoa. As ferramentas já foram dadas uma a uma (8.1 a 8.6, 5.4, 9.10, 12.4): retome em uma linha, não reensine. Fica para depois: o ASVS como checklist (15.2). Estratégia de testes é da trilha de Arquitetura (9.3); montar o CI do zero e cuidar das dependências, da Infraestrutura (8.1, 8.2). Se o tempo apertar, encurte o `ssdf` para a tabela e guarde os minutos para `pipeline` e `vulnerabilidades`.

## Antes de começar

- **PR e CI** (8.5, 8.6): PR é o pedido para juntar uma mudança ao código principal. CI é o robô que roda tarefas a cada PR; *pipeline* é a sequência dessas tarefas.
- **RLS e teste pelo catálogo** (5.4): o banco decide quem vê cada linha, e um teste pergunta ao próprio Postgres se sobrou alguma tabela sem RLS.
- **CVE, KEV e EPSS** (8.3, 12.4): o número público de uma falha conhecida; a lista das que já foram usadas em ataque; a chance de alguém usar nos próximos 30 dias.
- **Matriz de autorização** (5.1): a tabela que diz quem pode fazer o quê com cada coisa.

## Como explicar

### ssdf

**Comece por:** "se um cliente perguntasse como você desenvolve com segurança, o que você responderia?". A maioria lista ferramentas. Pergunte: e quando alguém acha uma falha no seu sistema, o que acontece? O silêncio é a aula.

**A ideia:** ferramenta cobre um pedaço do trabalho, e é difícil ver o pedaço que falta. Para isso serve um mapa. O NIST, o instituto americano de padrões, publicou um: o **SSDF** (*Secure Software Development Framework*). São 19 práticas em quatro grupos, e cada grupo responde a uma pergunta.

**Mostre:** dê só as três primeiras colunas e peça que ele encaixe as aulas.

| Grupo | Nome | A pergunta | Onde a trilha cobriu |
|---|---|---|---|
| **PO** | preparar | o que combinamos, e com que ferramentas, antes de escrever código? | 0.2 e módulo 10 (máquina e agente), 14.1 e 14.2 (o que a lei exige), esta aula e a 15.2 |
| **PS** | proteger | alguém consegue mexer no código, ou no que eu publico, sem eu perceber? | 8.1 e 8.2 (chaves), 8.6 (CI), 10.1 (contas) |
| **PW** | produzir | o software sai bem desenhado, bem escrito e testado? | módulos 1 a 7 e 9, 8.3 a 8.5, 11.3, 12.1 a 12.3 |
| **RV** | responder | quando aparece uma falha, quem acha, quem corrige, o que muda depois? | 8.3 (varredura), 12.4, 13.1 (registro), 13.2 |

Depois ele marca, para cada linha, o que existe hoje **no processo dele**. Quase sempre PW está cheio, porque é a parte divertida, e RV está vazio. É o grupo do último marco.

**Onde confunde:** achar que é norma a cumprir, com selo no fim. O SSDF diz o que precisa existir, não como fazer, e ninguém certifica. Use como lista de perguntas. E nem tudo da trilha está nele: nuvem, servidor, borda, DNS e backup (11.1, 11.2, 11.4, 11.5, 13.3) são **operar** software; o SSDF trata de **fazer** software.

**Se ele travar:** um restaurante. Preparar é ter a receita e a cozinha limpa; proteger é trancar a despensa; produzir é cozinhar direito; responder é saber o que fazer quando um cliente passa mal. Quem só cuida da terceira cozinha bem até o primeiro problema.

**Para ir mais fundo:** o documento é o SP 800-218, versão 1.1, de fevereiro de 2022. A próxima versão do SSDF está em rascunho inicial desde 17/12/2025; ao citar para um cliente, cite a 1.1. O SP 800-218A acrescenta recomendações para IA e fala com três públicos: quem produz o modelo, quem produz um sistema que usa o modelo, que é o aluno, e quem compra esse sistema. Muita coisa ali é de treino e de pesos, e não é dele. O que é dele: tratar com cuidado o que entra e o que sai do modelo (validar, registrar, codificar a saída) e vigiar essas entradas e saídas em produção. Para escolher o próximo passo, a OWASP tem o **SAMM**: cinco funções, quinze práticas, cada uma com níveis. É régua de maturidade, não de aprovação.

### template-seguro

**Comece por:** a pergunta de previsão do marco, antes de explicar. Deixe ele dizer o que sai em cada projeto.

**A ideia:** quando há pressa, todo mundo segue o caminho mais fácil. O agente também, e com mais força: ele lê os arquivos que já existem e continua no mesmo estilo. Então não adianta o caminho seguro existir; ele precisa ser o **mais fácil**. Isso se chama **seguro por padrão**: para ficar inseguro é que dá trabalho.

Na prática, é um repositório modelo. Todo projeto novo começa como cópia dele, já com as decisões da trilha tomadas.

**Mostre:** o mesmo pedido ao agente, "cria uma tabela de avaliações de produto", em dois repositórios.

```sql
-- Projeto A: as outras tabelas não têm RLS nem teste. O que tende a sair:
create table public.avaliacoes (
  id bigint generated always as identity primary key,
  produto_id bigint not null, loja_id uuid not null, nota int, texto text
);

-- Projeto B: toda tabela tem RLS, policy por comando e teste.
-- O que tende a sair é a mesma create table e, logo abaixo, na mesma migração:
alter table public.avaliacoes enable row level security;
create policy "membro lê as da própria loja" on public.avaliacoes
  for select to authenticated
  using (loja_id in (select loja_id from public.membros where user_id = (select auth.uid())));
-- as policies de insert, update e delete, no mesmo molde
-- e um arquivo novo em supabase/tests/, no padrão dos outros
```

O pedido não mudou; mudou o que o agente tinha para imitar. E repare na palavra *tende*. Se um dia ele esquecer, o teste pelo catálogo do projeto B fica vermelho e diz o nome da tabela. No projeto A não há quem reclame. O template faz duas coisas: dá o exemplo e traz o alarme. O que ele não faz é decidir a regra. Se a vitrine deve mostrar as avaliações a qualquer visitante, essa policy está errada, e quem sabe disso é a matriz.

O que vem de fábrica, para ele comparar com os projetos que tem:

- **Banco:** RLS ligado, policy por comando, teste pgTAP com dois tenants (dois clientes) pelas duas portas (5.4); conexão direta com `verify-full` e uma role que não é dona das tabelas (3.2, 5.2).
- **Servidor:** matriz e camada de acesso a dados (5.1), schema estrito na entrada (7.1), limite de tentativas (7.3), webhook verificado (7.4).
- **Navegador:** CSP com nonce e cabeçalhos (2.5), e a decisão de onde mora a sessão, escrita (2.2).

**Onde confunde:** "então é só mandar o agente fazer com segurança". Pedido é intenção, e intenção depende de alguém lembrar. Outro engano é montar o template uma vez e esquecer: ele envelhece. Toda falha achada num projeto vira melhoria no modelo.

**Se ele travar:** o cinto de segurança. Dá para pedir que todos lembrem de pôr, ou fazer o carro apitar. O template é o apito.

**Para ir mais fundo:** comece pequeno. O melhor template é o último projeto bom dele, sem o que é do cliente, com uma página dizendo o que cada peça protege. E projeto antigo não se refaz: leve as peças uma a uma, começando pelo teste do catálogo, que sozinho já diz onde estão os buracos.

### pipeline

**Comece por:** "o robô do CI rodou todas as ferramentas e deu tudo verde. O que você sabe agora?". Guarde a resposta.

**A ideia:** um pipeline é mais simples do que parece. Ele roda um comando atrás do outro e, de cada um, olha **um número**: o código com que o programa terminou. Zero quer dizer "siga"; qualquer outro, "pare". O robô não lê a saída nem entende o que é uma falha. Verde quer dizer só isto: todos terminaram com zero.

**Mostre:** o miolo de um pipeline local. Quinze linhas, sem mágica.

```bash
#!/usr/bin/env bash
reprovou=0
etapa() {                          # etapa <bloqueia|avisa> <nome> <comando...>
  modo=$1; nome=$2; shift 2
  "$@"; codigo=$?                  # roda o comando e guarda o número com que ele terminou
  if [ "$codigo" -eq 0 ]; then echo "$nome: passou"
  elif [ "$modo" = bloqueia ]; then echo "$nome: BARROU (saiu com $codigo)"; reprovou=1
  else echo "$nome: aviso (saiu com $codigo)"; fi
}
etapa bloqueia segredos     gitleaks git --redact .
etapa bloqueia regras       semgrep scan --config ci/semgrep/       # tem um defeito aqui
etapa bloqueia dependencias osv-scanner scan -r .
exit $reprovou
```

Suponha que existe uma chave secreta num arquivo do navegador e que a regra da 8.4 a encontra. A saída:

```
  1 finding
regras: passou          ← achou a falha e deixou passar
```

O Semgrep, por padrão, mostra o achado e termina com zero. Com `--error` no comando, termina com 1 e a linha vira `BARROU`. É a armadilha mais comum de pipeline copiado da internet, e só se descobre de um jeito: plantando uma falha e vendo se ele reclama.

Agora, quem vê o quê. Cada ferramenta conhece uma classe e é cega para o resto:

| Etapa | O que ela enxerga | O que fazer com o achado |
|---|---|---|
| gitleaks, com a regra que você escreveu na 8.1 | segredo no código e no histórico | bloqueia |
| Semgrep com as suas regras (8.4) | a forma que você descreveu, como a chave em arquivo `"use client"` | bloqueia |
| osv-scanner (8.3) | dependência com falha conhecida | bloqueia tudo o que não foi triado: ele não separa por gravidade. O que você decidiu aceitar vai para o `osv-scanner.toml`, com motivo e data, e volta a barrar quando a data vence |
| zizmor (8.6) | workflow perigoso, como título de PR dentro de `run:` | bloqueia o grave |
| Trivy (11.3) | falha conhecida na imagem | bloqueia a crítica com correção |
| `supabase test db` (5.4) | tabela sem RLS, cliente que lê o de outro direto no banco | bloqueia |
| ZAP baseline (6.6) | cabeçalho de segurança ausente no app rodando | avisa; bloqueia o que você marcou |
| regressão de IA (9.10) | ataque que já funcionou e voltou | bloqueia a parte sem modelo |
| teste por rota, gerado da matriz (5.1) | rota que entrega a uma loja o dado de outra, **se a rota estiver na matriz** | bloqueia |

A régua do "bloqueia": **pouco alarme falso e dano alto**. O que não cumpre as duas avisa, e vira tarefa com prazo. No osv-scanner, que não tem meio-termo, a régua se aplica na triagem. Bloquear tudo parece mais seguro e produz o contrário: depois de três alarmes falsos, alguém aprende a pular a etapa. O mesmo vale para a demora. Um pipeline de meia hora ensina o time a fazer merge no vermelho; mire em menos de dez minutos.

**Onde confunde:** é a hora da pergunta de conceito do marco. Cubra a última linha da tabela e procure quem pegaria "esta rota nova, que usa a chave secreta, entrega o pedido de outra loja". Nenhuma das outras oito: a regra "pedido é de uma loja" não vem em ferramenta nenhuma, e o teste do banco não passa pela rota. Ela está escrita na matriz dele, e a última etapa só confere as rotas que estão lá. Verde quer dizer "nenhum erro do tipo que eu sei procurar".

**Se ele travar:** a esteira de raio X do aeroporto. Ela acha metal muito bem. Passar por ela não prova que o passageiro tem passagem.

**Para ir mais fundo:**
- *Ferramenta que não rodou.* O osv-scanner termina com 128 quando não acha pacote nenhum para analisar e com 127 em erro geral. Um script que só trata o 1 como falha fica desligado sem ninguém saber. No de cima, tudo que não é zero barra: falhar fechado, a 6.7 dentro do CI.
- *Alarme falso* se cala no ponto, com motivo e data, nunca desligando a regra inteira.
- *O pipeline também é alvo.* Em 19 de março de 2026, com credenciais roubadas, um atacante publicou um Trivy malicioso (0.69.4) e reescreveu 76 das 77 etiquetas da `trivy-action` para um programa que roubava segredos do CI (CVE-2026-33634). Quem chamava a ação pela etiqueta rodou o ladrão achando que rodava o scanner. Daí as regras da 8.6: ferramenta fixada por SHA ou digest, `permissions:` mínimo e nenhum segredo no job que não precisa.
- O ZAP baseline só observa: navega pelo site por cerca de um minuto e não ataca. Tudo sai como aviso até você marcar a regra como `FAIL` no arquivo de configuração.

### revisao-e-agente

**Comece por:** volte à rota que entrega o pedido de outra loja. Desta vez ninguém a pôs na matriz, e o pipeline ficou todo verde. "Quem sobrou para pegar isso?" Sobrou quem revisa, e quem escreveu.

**A ideia:** o robô confere o que tem forma. O resto depende de alguém fazer as perguntas certas, e a 8.5 ensinou quais. Falta fazê-las **sempre**, inclusive na sexta à noite. Duas peças pequenas resolvem: cinco perguntas fixas na descrição do PR, que quem abre responde, e um `CLAUDE.md` com as regras que o agente deve seguir ao escrever.

**Mostre:** o PR respondido.

```
Adiciona exportação de pedidos em CSV

De quem é o dado?      da loja da sessão
Quem pode?             dono sim, atendente não (matriz.md, linha "exportar pedidos")
O que entra de fora?   o período; schema estrito, no máximo 90 dias
O que sai?             número, data e total; sem CPF e sem telefone
O que foi apagado?     nada
```

Cada resposta se confere no diff, em um minuto. A resposta que não vem é onde está a falha.

Agora as regras do agente. A documentação do Claude Code recomenda escrever instrução concreta o bastante para ser verificada, e essa é a régua. Dê as quatro frases e peça que ele separe:

| Frase no `CLAUDE.md` | Dá para conferir num diff? |
|---|---|
| "Escreva código seguro." | não: o que faltaria para alguém dizer que foi descumprida? |
| "Toda tabela nova vem com RLS, uma policy por comando e teste de dois tenants, na mesma migração." | sim |
| "Cuidado com dados sensíveis." | não |
| "Nunca desligue teste, regra ou etapa do CI para o pipeline passar. Pare e me avise." | sim |

**Onde confunde:** tratar o `CLAUDE.md` como tranca. A própria documentação diz que ele é contexto, não configuração imposta (10.2): o agente costuma seguir, e pode não seguir. Quem barra é o CI, e quem protege o CI é uma pessoa ter de aprovar mudança em `ci/` e `.github/`. O segundo engano é a revisão por IA como carimbo: "ela não achou nada" quer dizer "nada do que ela sabe e foi mandada procurar".

**Se ele travar:** peça a última instrução que o agente dele ignorou. Era verificável? Reescrevam juntos até ser.

**Para ir mais fundo:** o `/security-review` examina sob demanda as mudanças do branch. A Action `claude-code-security-review` comenta no PR, e o README dela avisa duas coisas: não é protegida contra injeção de prompt, então só serve para PR de quem você confia; e descarta por padrão negação de serviço, limite de requisições e redirecionamento aberto. Camada extra, nunca a única. Quando a feature cruza uma fronteira (dado novo, terceiro novo, IA lendo texto de fora), as quatro perguntas da 1.3 entram na descrição do PR, antes do código.

### vulnerabilidades

**Comece por:** a pergunta de aplicação do marco, da agência de Belém. Deixe ele montar a ordem; a explicação corrige a dele. Ele já tem as cinco perguntas da 6.5, e agora precisa delas para quatro clientes ao mesmo tempo.

**A ideia:** o resto da aula evita falhas que ele mesmo escreveria. Esta é diferente: ele não mexeu em nada, e hoje de manhã o sistema ficou vulnerável, porque alguém publicou uma falha numa peça que ele usa. Vai acontecer de novo. O que se faz num dia calmo, antes, são três papéis curtos.

**O prazo.** Sem prazo escrito, "corrigir logo" vira "quando der". Quem manda nele é a evidência: está exposto à internet? alguém já está atacando (KEV)? Um ponto de partida para time pequeno, a ajustar:

| Situação | Prazo |
|---|---|
| exposta à internet e no KEV | hoje, e procurar sinal de que já entraram |
| exposta e crítica, fora do KEV | 3 dias |
| exposta e alta | 14 dias |
| o resto | 60 dias, ou a próxima atualização |

**O canal.** Por onde um estranho que achou uma falha avisa você? Um `SECURITY.md` no repositório ou um `security.txt` no site, com um endereço que alguém lê e um prazo de resposta (12.4). Sem canal, o aviso não chega, ou chega em público.

**O roteiro do dia**, com os nomes dos sistemas já escritos, para ninguém pensar às pressas.

**Mostre:** a página da agência, preenchida. É o dia do React2Shell, com clientes fictícios. Leia linha por linha e pergunte o que aconteceria sem ela.

```
                        padaria                    clínica        escola         loja (parada em 2025)
1 usa? que versão?      16.0.4                     15.5.3         14.2.30        15.1.2
2 conter                regra no WAF               regra no WAF   não afetada    tirada do ar
3 corrigir e publicar   16.0.7                     15.5.7         -              -
4 versão NO AR          16.0.7, ok                 15.5.7, ok     14.2.30, ok    não responde, ok
  previews antigos      2 vivos, apagados às 15h   protegidos     -              apagados
5 procurar sinais       nada achado                nada achado    -              nada achado
6 trocar segredos       feito às 16h               feito          -              feito
7 avisar o cliente      feito                      feito          "não afetou"   feito
8 olhar de novo em      uma semana, porque falha grande atrai pesquisa no mesmo código
```

Três coisas para ele achar. A quarta coluna é o sistema de que ninguém lembrava, e só aparece para quem tem a lista. A linha dos previews existe porque, na Vercel, cada deploy antigo tem endereço próprio e continua servindo o código daquele dia. E o passo 6 vem depois do 3 e do 4, com os previews fechados: trocar a chave com a porta aberta é entregar a chave nova. Se ele não lembrar do WAF da linha 2, é o filtro da borda que barra ataque conhecido (11.4): ganha tempo, não corrige.

**Onde confunde:** parar no `npm update`. Isso mudou um arquivo no computador dele, e o site só muda no deploy. "Terminado" é a versão lida no ar (6.5), os sinais procurados e o cliente avisado. Outro engano: "não uso esse pacote". Pode vir dentro de outro; `npm ls sharp`, por exemplo, mostra se ele está instalado e quem o trouxe.

**Se ele travar:** esqueça o CVE. "Escreva agora, de memória, todos os sistemas que você tem no ar e a versão do framework de cada um." O que faltar na lista é o que vai doer no dia. A lista é o primeiro item do roteiro.

**Para ir mais fundo:**
- *Atualização do dia a dia.* Dependabot e Renovate abrem PRs sozinhos. Faça-os esperar alguns dias (*cooldown*, 8.3), porque a versão maliciosa costuma ser descoberta nesse meio-tempo. A correção de segurança pula a espera nos dois, e é o que se quer.
- *De onde copiar o prazo.* A diretiva BOD 26-04 da CISA, de junho de 2026, usa as quatro perguntas da 12.4: quatro "sim" são 3 dias **e** uma perícia para saber se já entraram. O prazo acompanha os fatos: se a falha entra no KEV, ele encurta; se o sistema sai da internet, ele afrouxa. KEV e EPSS só falam de CVE; para a falha do código dele, manda a prova.
- *É requisito.* O ASVS pede, já no nível 1, o prazo escrito (15.1.1) e cumprido (15.2.1). É a ponte para a próxima aula.

## Marcos

`node .claude/scripts/trilha.js milestone 15.1 <id>`:

- `ssdf`: ele põe cada módulo da trilha num dos quatro grupos e diz qual grupo está mais fraco no processo dele hoje. Aceite outra casa se ele justificar.
- `template-seguro`: ele lista o que o template dele traz de fábrica e por que o caminho seguro precisa ser o fácil. *Previsão, antes:* você pede ao agente "cria uma tabela de avaliações de produto" em dois projetos, um com RLS e teste pgTAP em toda tabela, outro sem nada disso. O que sai em cada um? Caça quem acha que o agente decide pela segurança sem olhar o repositório.
- `pipeline`: ele sabe que o robô só olha o código de saída, liga cada ferramenta à classe que ela barra, decide o que bloqueia e o que avisa, e fixa as próprias ferramentas. *Conceito:* um PR deixa a loja A ler pedidos da B; gitleaks, Semgrep, osv-scanner e ZAP passam verdes. Que etapa deveria ter pego, e por que essas quatro não pegam? Resposta: o teste por rota derivado da matriz (ou o pgTAP, se a rota usa a sessão do usuário); as quatro não conhecem a regra do negócio. Caça quem lê pipeline verde como sistema seguro.
- `revisao-e-agente`: ele tem as cinco perguntas do PR e um `CLAUDE.md` com regras verificáveis, e sabe o que o revisor automático não vê.
- `vulnerabilidades`: ele tem prazo escrito, prioridade por exposição, KEV e EPSS, um canal de reporte e o roteiro do dia do CVE. *Aplicação:* uma agência de Belém mantém quatro sistemas de clientes em Next.js na Vercel, com previews antigos ainda no ar. Sai um CVE crítico de execução remota no React Server Components, já no KEV. Em que ordem você age, e o que conta como terminado? Caça quem para no `npm update`.

## Caso real

React2Shell, CVE-2025-55182, CVSS 10. A 6.5 contou a técnica: um pedido malformado fazia o servidor executar código, sem login. Aqui só interessa o relógio. Conte no marco `vulnerabilidades`, depois que ele montar a ordem.

```
29/11/2025   um pesquisador relata a falha, em particular
03/12        correção e divulgação, no mesmo dia
03/12        horas depois, a AWS já vê tentativas de grupos ligados ao Estado chinês
04/12        exploits públicos. A Vercel usa este dia, 13h no horário do Pacífico, como corte:
             quem estava no ar sem correção deve trocar todos os segredos
05/12        entra no KEV (hoje marcado como usado em ransomware)
11/12        mais falhas, achadas por quem foi olhar o mesmo código; uma das correções
             saiu incompleta e precisou de outra rodada em janeiro
```

Entre a correção e o exploit público houve **um dia**. Não dava tempo de inventar o processo. A Vercel avisou ainda que deploys antigos podiam seguir vulneráveis com a produção já corrigida, e que o WAF ajuda mas não garante: são as linhas 4 e 2 da página.

E o dia volta. Entre agosto e outubro de 2026, o Next.js publicou cinco avisos críticos de execução remota; três nasciam no processamento de imagem, em bibliotecas que pouca gente sabe que usa. Em 1º de dezembro avisou, com duas semanas de antecedência, que a versão de 15/12 corrigiria oito falhas altas. A lição: o roteiro se escreve antes, e o anúncio de versão de segurança entra na agenda.

## Laboratório

★ Recomendado. Na oficina, em outra janela, com o roteiro do `material.md`. De uma hora e meia a duas horas, fora do relógio da aula. Tudo local: nada vai ao ar, e o segredo plantado é sorteado na hora e não abre nada. Os comandos rodam na caixa, em `~/oficina/kit`. O projeto é um app pequeno, em Node, sem banco: as peças de Supabase da tabela do marco ele confere nos projetos dele.

1. **Ler o template.** `lab-15-1/preparar.sh` instala as ferramentas e cria `~/oficina/template-15-1`. Ele compara com os projetos dele e anota o que falta em cada um. *Esperado:* `npm test`, na pasta do template, passa em 8 testes.
2. **Preencher o pipeline.** Em `ci/rodar.sh`, cada uma das sete etapas ganha comando e modo, `bloqueia` ou `avisa`. Grave tudo num commit. *Esperado:* no `main`, as sete etapas rodam e o script termina com zero, em menos de um minuto. *Se uma etapa passa rápido demais,* confira se ela rodou mesmo: a saída dela está acima do resumo.
3. **As seis falhas.** `lab-15-1/falhas.sh` cria um ramo com seis commits, uma falha em cada. Antes de rodar, ele lê os diffs e prevê: que etapa pega cada uma? *Esperado:* cada commit, isolado, derruba a etapa prevista, e ele guarda a linha da saída que prova. *Se uma falha passar:* a ferramenta não viu, viu e terminou com zero, ou não rodou?
4. **A sétima.** Num ramo de teste, ele apaga a checagem de loja da função `pedidoDaLoja` e roda tudo. *Esperado:* só a etapa `rotas`, o teste gerado da matriz, reclama. *Se ficou tudo verde,* essa etapa não rodou ou a rota não está na matriz. É o limite do pipeline, visto com os próprios olhos.

Passa se (`./oficina conferir 15.1`) o `main` passa, cada commit de falha derruba a etapa esperada, a sétima só para na `rotas` e o pipeline inteiro leva menos de 10 minutos. Rodar no GitHub é fora da caixa, no repositório dele.

Sem a caixa à mão: copie o script do marco `pipeline` para um projeto dele, deixe só as ferramentas que já tem instaladas, plante um segredo falso num ramo e veja o número mudar.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O que depende da minha memória falha na sexta à noite; o que mora no repositório roda sempre.
- O agente imita o que já existe, então o caminho seguro tem de ser o mais fácil.
- Verde quer dizer que todos os programas terminaram com zero. Eu só confio numa etapa que já vi ficar vermelha.
- No dia do CVE, terminar não é atualizar: é provar a versão no ar, procurar sinais, trocar segredos e avisar.
- No meu processo, o grupo mais fraco é ___, e o primeiro item que eu levo para o meu template é ___.

Onde isso entra: na próxima vez que ele começar um projeto, ele copia o template em vez de abrir uma pasta vazia. E a página com prazos, roteiro e canal fica no repositório, com os nomes dos sistemas dele.

Próxima: 15.2, ASVS 5.0 como padrão de verificação e o "Meu padrão". Gancho: agora o processo roda sozinho; falta saber se ele confere tudo o que deveria, e como provar isso a um cliente.
