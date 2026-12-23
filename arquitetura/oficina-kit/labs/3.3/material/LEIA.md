# Laboratório 3.3: o aviso que se perde e o que credita duas vezes

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e as decisões são suas.

**A situação.** As clínicas compram créditos de IA no Agendê. Quem cobra é um provedor de pagamento, e ele avisa por webhook: "o pagamento tal mudou". O Agendê pergunta ao provedor quanto foi e credita. Num dia calmo, funciona. O cenário deste laboratório é um dia ruim.

| Arquivo | O que é |
|---|---|
| `provedor/politica.mjs` | **você muda.** Quando o provedor tenta de novo, e quando desiste |
| `agende/webhook.mjs` | **você muda.** O que o Agendê faz quando um aviso chega |
| `agende/trabalhador.mjs` | **você muda.** O que ele faz depois, com calma |
| `agende/tabelas.sql` | **você muda.** As tabelas do Agendê |
| `previsao.md` | **você preenche** |
| `cenario.mjs`, `provedor/provedor.mjs`, `agende/nao-mexa/` | não mexa. A conferência usa os originais |

Na vida real você está em um lado só: recebe avisos do seu provedor, ou envia avisos ao seu cliente. Aqui você faz os dois, para sentir o que cada lado deve ao outro.

Tudo roda na sua máquina, nas portas 4330, 4331, 4332 e 4339, com um Postgres de verdade que o cenário liga e desliga. Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Sem rodar nada, leia `provedor/politica.mjs` e `agende/webhook.mjs`, e o comentário no alto de `cenario.mjs`, que conta o dia ruim em cinco passos. Escreva a sua previsão em `previsao.md`.

## 2. Veja (3 min)

```
node cenario.mjs
```

Leva cerca de meio minuto. Esperado, com os números variando um pouco de máquina para máquina:

```
pagamentos confirmados no provedor............ 60
avisos de que o provedor desistiu............. 32
pagamentos sem crédito no Agendê.............. 27
créditos a mais............................... 22
avisos sem resposta em 1 s (fora da queda).... 19
95% das respostas em até...................... 1022 ms
aviso com a assinatura errada................. 200, CREDITOU
aviso de dez minutos atrás.................... 200, CREDITOU
```

Repare que o mesmo código perdeu dinheiro de uns e deu dinheiro a outros. Compare com a previsão antes de seguir.

Se aparecer "a porta está em uso", outro terminal ficou com este laboratório aberto: feche-o.

## 3. Quem envia: insistir, recuar, parar (8 min)

Em `provedor/politica.mjs`, faça `decidir` obedecer a quatro regras:

- a espera cresce a cada tentativa, começando em segundos e com um teto de algumas horas;
- há um pouco de sorteio na espera, para que os avisos que falharam juntos não voltem juntos;
- quem ficou um dia inteiro fora do ar ainda recebe; quem nunca mais responde deixa de receber, depois de alguns dias;
- `410` quer dizer "não me mande mais": para na hora.

Rode o cenário. Esperado: nenhum aviso desistido, nenhum pagamento sem crédito, e os créditos a mais **sobem**, para algo como 60. Não é defeito da sua política. Quem envia fez a parte dele, e agora a falta que aparece é a de quem recebe.

Se sobrarem pagamentos sem crédito, a sua espera cresce depressa demais no começo. No laboratório, uma hora de espera passa em 3,6 segundos.

## 4. Quem recebe: conferir, anotar, enfileirar, responder (15 min)

Em `agende/tabelas.sql`, crie a tabela dos avisos que já chegaram. A chave primária é o id do aviso, e uma coluna diz quando ele foi processado.

Em `agende/webhook.mjs`, na ordem:

1. confira a assinatura, sobre o corpo cru. Não passou, devolva `401` e mais nada;
2. abra uma transação. Dentro dela, anote o id do aviso; **se ele é novo**, enfileire a tarefa;
3. devolva `200`.

O trabalho demorado, que é perguntar ao provedor e creditar, vai para `agende/trabalhador.mjs`. Deixe a pergunta ao provedor fora da transação: ela demora, e transação aberta segura conexão do banco.

Rode o cenário. Esperado: nenhum aviso sem resposta, 95% das respostas bem abaixo de meio segundo, e `401, não creditou` nos dois avisos ruins. Se um pagamento sumiu, veja se a anotação e a tarefa estão na **mesma** transação.

## 5. A tarefa também se repete (5 min)

Se ainda sobram uns 5 créditos a mais, são os do passo 4 do cenário: a fila rodou de novo tarefas que já tinham terminado. Fila também entrega "pelo menos uma vez".

Faça `processar` creditar só quando for a primeira vez, e faça a marca de "processado" e o crédito valerem juntos. Dica: um `update` que só pega a linha ainda não processada diz, pelo `rowCount`, se a vez é sua.

Esperado no fim:

```
avisos de que o provedor desistiu............. 0
pagamentos sem crédito no Agendê.............. 0
créditos a mais............................... 0
avisos sem resposta em 1 s (fora da queda).... 0
95% das respostas em até...................... 153 ms
aviso com a assinatura errada................. 401, não creditou
aviso de dez minutos atrás.................... 401, não creditou
```

## 6. Feche (5 min)

No laboratório, cada pagamento tem um aviso só. Na vida real pode ter dois, com ids diferentes, e o id do aviso não pega esse caso: em produção, ponha também `unique` em `pagamento_id`, na tabela de créditos.

Preencha a segunda parte de `previsao.md`. Depois, na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 3.3
```

A conferência roda o dia ruim inteiro com o seu código e leva perto de um minuto. Se um item falhar uma vez e passar na outra, feche o que estiver pesando na máquina e rode de novo: o cenário mede tempo.
