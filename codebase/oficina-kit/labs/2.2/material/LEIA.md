# Laboratório 2.2: o critério novo que custava três sistemas

De 30 a 40 minutos. O Claude da oficina pode escrever código com você; a previsão e as decisões são suas.

Aqui os sistemas são pastas vizinhas, para o laboratório caber. Na vida real cada um está publicado num lugar.

| Pasta | O que é |
|---|---|
| `motor/antigo.ts` | o programa que **já está** no computador dos alunos. Você não pode mudar |
| `motor/atual.ts` | a próxima versão dele. Você pode mudar |
| `site/receber.ts` | a porta: recebe, como texto, o evento que o motor envia |
| `site/pagina.ts` e `painel/turma.ts` | o que o aluno vê e o que a equipe vê |
| `painel/para-olhar.ts` | o que chegou e ninguém entendeu |

**O pedido da Ana.** "A nota da entrega passa a contar a explicação do aluno. Testes valem 5, clareza 2 e explicação 3. Continua aprovando com 7. Quem entregou pelo motor antigo, que não manda a explicação, fica com a regra de hoje: testes 7, clareza 3."

Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Sem rodar nada, leia os arquivos de `motor/`, `site/` e `painel/` e escreva em `donos.md`, na parte **Previsão**: quantos arquivos o pedido da Ana obriga a mudar hoje, de quantos sistemas, e o que acontece com quem não atualizar o motor.

## 2. Veja (5 min)

```
node ver.ts
```

Esperado: uma tabela com seis envios. Ache quem está aprovado numa tela e reprovado na outra, quem tem nota `NaN` e o envio que derrubou a porta. No fim, `Para alguém olhar: 0`. Se sair outra coisa, algum arquivo já foi alterado: recomece com `preparar 2.2 --recomecar`.

## 3. Um lugar para a regra (10 min)

Crie `regras/nota.ts` com duas funções exportadas:

- `calcularNota({ testes, clareza, explicacao })`, que devolve a nota com uma casa. Sem `explicacao`, vale a regra antiga.
- `aprovado(nota)`, que devolve verdadeiro ou falso.

Faça o site e o painel usarem as duas. Depois mude `motor/atual.ts`: ele envia `versao: 2` e as três medidas, e **não envia mais a nota**. O `motor/antigo.ts` continua enviando a dele, e quem recebe ignora.

Esperado em `node ver.ts`: lia `7.1 aprovado` e noa `6.9 reprovado` nas duas telas, e rui `6.9 reprovado` nas duas. Se rui saiu com 8.1, a explicação dele se perdeu no caminho.

## 4. Um contrato na porta (10 min)

Crie `contratos/entrega.ts` com a função `lerEntrega(texto)`. Ela recebe o texto cru e devolve uma de duas coisas:

```ts
{ ok: true, entrega }      // sempre no mesmo formato, venha da versão 1 ou da 2
{ ok: false, motivo }      // uma frase que ajude quem for olhar
```

Evento sem `versao` é da versão 1. Cada critério é número de 0 a 10. Campo a mais se ignora. Outro `tipo` de evento, versão desconhecida, campo que falta ou valor que não é número: `ok: false`, sem adivinhar.

Em `site/receber.ts`, use `lerEntrega`. O que não foi entendido vai para `banco.separados`, com o texto original e o motivo, e a resposta continua sendo da faixa 200, porque você guardou. Faça `painel/para-olhar.ts` mostrar essa lista.

Esperado em `node ver.ts`: ninguém com `NaN`, nenhum `caiu`, e `Para alguém olhar: 3`.

## 5. A máquina confere o contrato (5 min)

Crie `contratos/entrega.test.ts`, com `node:test`: um evento da versão 1 e um da versão 2 que têm de passar, e pelo menos um que tem de ser separado. Os dois primeiros saem de `motor/antigo.ts` e de `motor/atual.ts`, rodando de verdade: assim o teste quebra se um motor novo mudar de formato sem avisar.

```
node --test "contratos/*.test.ts"
```

Agora quebre de propósito: troque o nome de um campo só em `motor/atual.ts`, rode de novo e veja qual teste reclama. Desfaça.

## 6. Decida e leve para casa (10 min)

1. Preencha o resto de `donos.md`. A decisão é até quando a versão 1 é aceita.
2. Copie `contratos/entrega.ts` para `src/contratos/` do seu `modelo/`, com um teste. Lá não existem os motores, então escreva os dois eventos como texto dentro do teste: são os exemplos guardados do que já chegou. Feche, dentro de `modelo`, com `npm run arrumar`, `npm run verificar` e commit: lá os tipos são conferidos, e aqui não eram.
3. Escreva `guia/dados-e-contratos.md`, uma página, com as partes `## Donos`, `## Como se muda um contrato` e `## O que não entendemos`.

Na pasta da oficina: `node ../codebase/oficina-kit/kit.mjs conferir 2.2`
