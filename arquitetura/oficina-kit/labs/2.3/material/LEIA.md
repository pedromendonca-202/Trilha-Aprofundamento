# Laboratório 2.3: a fronteira que ninguém conferia

De 30 a 40 minutos. O Claude da oficina pode escrever código com você. A previsão, e a escolha de quem importa quem, são suas.

Aqui está um pedaço do Agendê: um programa só, com quatro módulos.

```
src/rotas/                 o que o mundo chama: fatura, resumo, whatsapp
src/modulos/
  agenda/       index.ts (a porta)  +  interno/ (só deste módulo)
  atendimento/  index.ts            +  interno/
  cobranca/     index.ts            +  interno/
  ia/           index.ts            +  interno/
```

Rafa e Lúcia combinaram: um módulo só importa a **porta** do outro, o `index.ts`. O que está em `interno/` é de cada um. Ninguém nunca conferiu. **Há uma quebra dessa combinação no código.**

| Arquivo | O que é |
|---|---|
| `regras.cjs` | **é este que você muda**: as fronteiras, escritas para uma ferramenta conferir |
| `src/` | você muda no passo 4 |
| `fronteiras.md` | onde você escreve |
| `ver.mjs`, `pedido-da-terca.mjs`, `pedido-da-terca/` | não mexa |

Os comandos rodam de dentro desta pasta, que já nasce como um repositório Git.

## 1. Preveja (5 min)

Na terça chega um pedido: a IA deve parar de guardar o texto das conversas, porque ele traz dado de saúde. Só um arquivo muda, `src/modulos/ia/interno/historico.ts`, e ele continua com as mesmas funções e os mesmos tipos. Em `fronteiras.md`, parte **Previsão**: o que mais muda no Agendê?

## 2. Veja (5 min)

```
npm run ver
node pedido-da-terca.mjs
```

O primeiro mostra um mês de uso: a Clínica Aurora paga R$ 195,80 e o Salão da Praça, R$ 63,85. O segundo faz o pedido de terça numa cópia, sem tocar na sua pasta, e gera as faturas de novo.

Esperado: na cópia, a Aurora paga R$ 156,20 e o Salão, R$ 51,70. Nenhum erro apareceu, e os tipos continuam batendo. O Agendê só passou a cobrar menos.

Agora rode `npm run arch`. Esperado: `no dependency violations found`. Verde, porque ainda não há regra nenhuma: a ferramenta só acusa o que alguém mandou acusar.

## 3. Escreva as três regras (10 min)

Em `regras.cjs`, dentro de `forbidden`, todas com `severity: 'error'`:

1. nenhuma volta de imports;
2. `cobranca` não importa nada de `ia`;
3. ninguém importa o `interno/` de outro módulo. Vale para os módulos, para `src/rotas/`, e para o módulo que alguém vai criar mês que vem.

Para a terceira, a ferramenta deixa capturar um pedaço do caminho de quem importa, com parênteses em `from.path`, e usar o que foi capturado em `to.pathNot`, com `$1`. É assim que uma regra só diz "o interno de qualquer um, menos o seu". Pode pedir ao Claude a expressão, e peça também que ele explique cada pedaço.

Rode `npm run arch`. Esperado: `2 dependency violations`, e as duas linhas mostram o mesmo par, com uma seta entre quem importou e o que foi importado. É um import só, que quebra duas regras. Se continuar verde, a regra não casa com nenhum caminho: confira a barra no começo e o nome das pastas.

## 4. Corrija (10 min)

Primeiro a correção que vem à cabeça: a porta da `ia` passa a exportar as duas funções, e a cobrança importa da porta. Faça e rode `npm run arch`. Esperado: `3 dependency violations`. A regra 3 fica satisfeita, a regra 2 continua quebrada, e aparece algo novo: a **volta**, em duas linhas, com o caminho inteiro escrito. Você consertou uma regra e quebrou outra. Entenda a volta antes de seguir: a `ia` já importa a `cobranca`. Para quê?

Desfaça e pense na direção. Qual dos dois módulos muda mais? Quem deveria conhecer quem? A `cobranca` precisa de um número, e não do histórico das conversas. Quem sabe esse número, e em que momento?

Esperado no fim:

- `npm run arch` verde, com as três regras;
- `npm run ver` com as mesmas faturas do passo 2, R$ 195,80 e R$ 63,85;
- `node pedido-da-terca.mjs` com as duas faturas iguais, antes e depois.

Se a fatura do Salão da Praça zerou o uso de IA, você contou só os resumos: a resposta do WhatsApp também gasta tokens.

## 5. Quebre de propósito e guarde (5 min)

Traga a violação de volta por um minuto, em qualquer arquivo, e veja o `npm run arch` ficar vermelho. Desfaça. Escreva a segunda parte de `fronteiras.md` e faça o commit das regras e da correção (`git add -A`, `git commit -m "Fronteiras conferidas"`).

No seu projeto, a mesma linha `npm run arch` entra na verificação que roda em todo PR. Sem isso, a regra volta a ser combinação.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 2.3`. Leva de 10 a 40 segundos.
