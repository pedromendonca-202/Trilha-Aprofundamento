---
name: aula-12-2
description: Aula 12.2, Teste guiado, exploração com prova mínima e o agente como assistente. A ordem de teste que mais rende com o WSTG como controle de cobertura, o encadeamento de achados pequenos, a prova que não estraga nada, o que manual, scanner e agente acham, e o agente de código com escopo escrito. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.2: Teste guiado, exploração com prova mínima e o agente como assistente

**Goal:** o aluno conduz um mini-pentest com tempo marcado seguindo o WSTG, encadeia achados pequenos num impacto grande, prova cada um com o mínimo de acesso, compara o que o manual, o scanner e o agente acham e usa um agente de código como assistente sem perder o controle do escopo nem da prova.

Contexto para discorrer, do seu jeito: a 12.1 terminou num mapa; hoje ele vira teste. Com tempo marcado (*time-box*), a pergunta deixa de ser "o que dá para testar?" e vira "o que testo primeiro?". A numeração do WSTG não é ordem de retorno. No stack do aluno rende começar pelo que ninguém mais acha e mais custa: autorização (`WSTG-ATHZ`, com a matriz da 5.1 e duas contas abertas), depois lógica (`WSTG-BUSL`: preço, cupom, limite, etapas, corrida), sessão e login (`SESS`, `ATHN`), entrada (`INPV`), API (`APIT`) e cliente (`CLNT`). O checklist entra como controle: cada caso termina em passou, falhou, não se aplica ou **não testado**, e essa última coluna é a mais honesta do relatório. Duas horas divididas em blocos (por exemplo, 15 de mapa, 80 de teste, 25 de evidência) impedem o erro clássico: gastar uma hora e meia num XSS teimoso e não abrir a segunda conta.

Encadear. Achado isolado engana. Enumerar emails parece baixo; trocar o email sem confirmar o novo parece defeito de usabilidade; juntos, viram conta tomada. O atacante pensa em capacidade: cada achado responde "o que eu passei a ter?" (um ID, um email, um papel, uma escrita) e "o que isso abre?". Anote os dois por achado e as cadeias aparecem no papel. A severidade é a da cadeia, desde que cada elo tenha prova; cadeia com elo suposto é hipótese. E vale para a defesa: quebrar um elo derruba o ataque, então a correção mais barata pode não estar no elo mais assustador.

Prova mínima. Provar é mostrar que o limite cai, não usufruir da queda. Para IDOR: dois usuários seus, A lê **um** registro de B, e acabou; varrer os IDs de 1 a 5.000 não prova mais e vira vazamento de verdade. Para escrita: altere um campo de uma conta de teste e desfaça. Para execução de comando: `id` ou `hostname`, não um shell que fica. Para XSS: mostrar a origem onde o script roda. Nunca persistência, nunca negação de serviço, nunca dado real copiado. Registre na hora: requisição, resposta, conta usada e horário. O horário serve para o dono separar o seu teste de um ataque real nos logs (13.1). No Burp Community não há projeto salvo em disco: fechou, perdeu. Evidência vai para arquivo enquanto testa.

Ferramentas com parcimônia. O Repeater é onde se pensa. O Intruder da Community é uma demonstração, lenta de propósito: serve para lista curta; para lista longa, ffuf. O grupo de abas do Repeater enviado em paralelo cobre a corrida (7.7); a extensão Turbo Intruder fica para quando o ataque precisa de script ou de muitas tentativas. O full scan do ZAP faz spider e depois varredura **ativa**: ataca de verdade, grava lixo e pode demorar, então roda contra uma cópia. Sem contexto de login, ele só vê o que o anônimo vê. O sqlmap vem depois da prova manual, num parâmetro: é barulhento, e níveis de risco altos testam com condições que, dentro de um `UPDATE`, alteram a tabela.

O agente como assistente. Ele lê código rápido, gera variações de payload, explica uma resposta estranha, escreve o script da prova e critica o relatório. Três cuidados. **Escopo por escrito:** alvos, contas, janela e proibições (nada fora da lista, nada destrutivo, sem carga, sem exfiltrar nem para "testar"). Texto é instrução, não fronteira: a fronteira é a oficina sem credenciais e o sandbox com rede só para o alvo (10.2); e a página do alvo entra no contexto dele, então injeção (9.1) vale aqui. **Prova na mão:** num estudo da Semgrep (set/2025), o Claude Code apontou 46 falhas reais em 11 aplicações, e só 14% do que reportou era verdadeiro; o mesmo prompt no mesmo código deu 3, 6 e 11 achados. Os modelos melhoraram muito desde então, mas o erro mudou de lugar: menos falha inventada, mais gravidade inflada (Caso real). **Regra de negócio:** naquele estudo, IDOR foi onde o Claude Code foi melhor, e mesmo assim errou quase quatro em cinco. Ele vê que falta uma checagem; não sabe se atendente **deveria** ver o financeiro. Quem sabe é a matriz: entregue-a. E o Juice Shop está em todo canto da internet: acertar ali pode ser memória, não análise. Por isso a 12.3 usa um alvo que nenhum modelo viu.

Sala e oficina. A 1.4 (escopo), a 5.1 (matriz), a 7.7 (corrida), a 8.5 (revisão) e a 12.1 (mapa) já foram dadas: referencie. Fica para depois: teste sem pista (12.3), CVSS, relatório e divulgação (12.4), teste contínuo no pipeline (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 12.2 <id>`:

- `por-categoria`: ele ordena as categorias pelo que rende no sistema dele, divide o tempo e marca o não testado.
- `encadear`: ele anota o que cada achado dá e o que abre, e sobe a severidade só com cada elo provado. *Aplicação:* no sistema de uma escola de dança, a busca de alunos devolve o email do responsável, e a tela de perfil troca o email sem confirmar o novo. O que mais você precisa saber para dizer que isso é conta tomada? Caça quem junta os dois e já declara crítico, sem perguntar se dá para trocar o email de **outra** conta ou como funciona o reset.
- `prova-minima`: ele prova com conta própria, um registro e nada persistente, e registra enquanto testa. *Previsão, antes:* você trocou o ID e leu o contrato de outro cliente de teste. Para o dono levar a sério, quantos contratos mais você baixa? Caça quem acha que volume é prova.
- `manual-x-scanner`: ele diz o que cada um acha, por que o full scan roda numa cópia e por que scanner sem login vê pouco.
- `agente-assistente`: ele escreve escopo e proibições, sabe que a fronteira é a caixa e reproduz tudo à mão. *Conceito:* o agente entregou doze achados com severidade, trecho de código e correção. O que falta para entrarem no relatório? Caça quem toma detalhe por prova.

## Caso real

Dois, um por marco. **Encadear:** no teste da Securitum na Eventory (2019, relatório público), o reconhecimento achou um subdomínio interno que aceitava login de qualquer conta com email da empresa; o site principal deixava trocar o email sem confirmar o novo. Trocar o email para o domínio da empresa abriu o sistema interno. O relatório registra isso como **um** achado, de severidade alta (EVENTORY-004), com os dois defeitos dentro e sem nota própria para cada um: o que foi pontuado é a cadeia. A recomendação quebra os dois elos (marcar no banco quem pode entrar no sistema interno e confirmar o email novo), e a versão 1.1 registra que o reteste, em 21/01/2020, confirmou a correção. **Agente:** o curl. Em 2025, cerca de 20% dos relatórios de segurança recebidos eram lixo de IA e perto de 5% eram válidos, cada um custando tempo de três ou quatro pessoas; em 31/01/2026 o projeto encerrou a recompensa em dinheiro. Em abril o quadro já era outro: quase todo relatório usa IA e a taxa de confirmação voltou a 15 ou 16%. Em novembro, um scanner de IA entregou 45 "vulnerabilidades": 5 confirmadas, 36 eram só bugs, 3 nem isso e 1 mandava trocar o certo pelo errado. Lição: o problema de hoje é a gravidade, e quem julga é gente.

## Laboratório

Na oficina, outra janela, duas horas de relógio. É ★. O alvo é o Juice Shop (ou o crAPI, se ele quer API).

1. **Escopo.** `./oficina pentest subir` põe de pé o alvo e uma cópia só para o ZAP. Complete `~/oficina/pentest-12-2/CLAUDE.md`: alvos, contas, janela, proibições e formato do achado. É o arquivo que o agente lê.
2. **Manual, primeiro.** Burp e checklist do WSTG (`checklist.md` na mesma pasta), com duas contas. Comece por autorização e lógica. O placar do Juice Shop fica fechado até o fim.
3. **Em paralelo.** `./oficina pentest zap` roda o full scan na cópia. Na última meia hora, abra o Claude Code nessa pasta e peça achados no formato do escopo.
4. **Triagem.** Reproduza à mão, no Repeater, cada achado do ZAP e do agente que queira manter. O que não reproduz vai para a coluna de falso positivo, com o motivo.
5. **Registro.** `achados.md`, um bloco por achado: ID do WSTG, requisição, resposta que prova, conta, hora, o que dá e o que abre.

Passa se houver 8 ou mais achados em pelo menos 4 categorias do WSTG, todos reproduzidos à mão, uma cadeia de dois passos com os dois elos provados e a tabela "achou o manual / o ZAP / o agente / falso positivo do agente". `./oficina conferir 12.2` confere a forma; a prova, ele mostra a você: escolha dois achados e peça para reproduzir.

Próxima: 12.3, Caçar sem pista: o Balcão cego e os mystery labs. Gancho: hoje ele sabia que o alvo era furado e por onde; na próxima, um Balcão novo, com falhas sorteadas, e ninguém diz nem a classe.
