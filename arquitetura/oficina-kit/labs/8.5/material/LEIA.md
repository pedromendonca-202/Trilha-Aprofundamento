# 8.5 Sistema herdado: avaliar e sanear

O **Prontinho** é um sistema de agenda, lembretes e resumo de consulta com IA, usado por clínicas. Quem fez foi o Caio, com um agente e ajuda avulsa de duas pessoas, e o Caio saiu. A Nara, dona do negócio, contratou você: "funciona, só está lento de manhã. Dá para pôr mais uma funcionalidade até o fim do mês?". Reserve 45 minutos.

Você vai responder com três coisas: o que o sistema é de verdade, o que pode dar errado e em que ordem consertar. E vai consertar dois itens, com prova.

- `prontinho/`: o repositório herdado, com o histórico do Git. **É aqui que você muda.**
- `ferramentas/`: o que mede e experimenta. **Não mexa.** Elas sobem o sistema limpo, com dado de mentira, fazem o trabalho e fecham.
- `caderno/casos/herdado.md`, na oficina: o relatório que a Nara vai receber. O esqueleto já está lá.

Abra o terminal em `labs/8.5` e o Claude da oficina na mesma pasta. Ele pode ler tudo, desenhar o grafo e escrever código. Severidade, prazo e o que fica de fora são decisão sua. O sistema usa as portas 4850 a 4852 e o banco a 4859, só na sua máquina. Aqui não há Supabase nem provedor de IA de verdade: `ferramentas/ambiente.mjs` faz o papel dos dois.

## 1. O que o sistema é (10 min)

Leia o `prontinho/README.md` e marque cada frase que promete alguma coisa. Agora confira contra o código e o banco:

```
node ferramentas/olhar-banco.mjs
```

Peça ao Claude da oficina, em modo de leitura: "liste quem importa quem em `src/` e `app.mjs`; para cada tabela, quais arquivos leem e quais escrevem; e todo caminho que chega ao banco sem passar por `app.mjs`. Cite arquivo e linha, e diga o que não conseguiu confirmar". Confira duas citações você mesmo.

*Esperado:* seis tabelas, e uma diferente das outras na coluna RLS. E um caminho até o banco que o README jura que não existe. Se não achou, abra `painel/painel.js`.

Procure também o que já saiu do repositório e continua no histórico:

```
git -C prontinho log --all --diff-filter=D --name-only --format="%h %ad %s" --date=short
```

*Esperado:* um arquivo apagado em março. Veja o que havia nele com `git -C prontinho show <commit>`. Apagar do repositório não apaga do histórico: chave que passou por ali precisa ser trocada.

## 2. Onde dói (5 min)

Preveja: qual arquivo mais mudou? Depois rode:

```
node ferramentas/mexidas.mjs
```

*Esperado:* 22 commits, e um arquivo na frente com folga, sempre acompanhado de outro. Leia os títulos dos commits dele (`git -C prontinho log --oneline -- <arquivo>`). Que pedido se repete? O arquivo mais feio de `src/` é outro: quantas vezes ele mudou?

## 3. O que pode dar errado (10 min)

Antes de medir, escreva as suas suspeitas na tabela do `herdado.md`, a partir do código. Para cada arquivo de `src/`, pergunte: e se dois pedidos chegarem juntos? E se o mesmo pedido chegar de novo? E se o outro lado demorar?

Para o backup, a única prova que vale é voltar o arquivo:

```
node ferramentas/restaurar.mjs
```

*Esperado:* quatro tabelas que existem hoje e não existem no backup.

Só agora meça o resto:

```
node ferramentas/experimentar.mjs
```

*Esperado:* cinco medidas ruins. Na linha 2, o experimento segura as gravações por um instante, para os vinte pedidos chegarem juntos mesmo: é o azar que em produção leva semanas para acontecer. O modelo de mentira leva 4 segundos; no Prontinho de verdade ele leva 40. Para cada medida, ache a linha de código que a explica. O que não estava nas suas suspeitas entra na tabela agora.

## 4. O relatório (10 min)

Preencha o `herdado.md`. Uma linha por risco:

| Risco | Onde | Pilar | Severidade | Esforço | Prazo | Situação |
|---|---|---|---|---|---|---|
| (exemplo) quem saiu da empresa ainda entra no painel do provedor | conta do provedor | segurança | alta | P | 30 | plano |

Em **Risco**, diga o que acontece e com quem, sem jargão. Em **Onde**, o arquivo ou a tabela. Esforço P é até um dia, M até uma semana, G mais que isso. Depois o plano, o que não mexer e as três decisões, cada uma com `Decidimos`, `Recusamos` e `Piora`.

## 5. Dois consertos (10 min)

O primeiro não é escolha: feche o vazamento entre clínicas. O segundo é seu, entre os que estão na tabela com prazo de 30 ou 60 dias. Os que tratam de crédito são os mais curtos. O do resumo é o mais longo, e o contrato dele é este: `POST /resumos` responde logo com `{ id, estado }`, e `GET /resumos/<id>` chega a `{ estado: "pronto", texto }`, mesmo que o app caia no meio.

- O painel vai continuar falando direto com o banco por enquanto; trocar isso é item de plano. O conserto do vazamento é no banco.
- Mudança no banco é arquivo novo em `prontinho/banco/`, de `006_` em diante. Os cinco primeiros já rodaram em produção.
- A sua migration roda sobre o banco **com dado dentro**, e dado de sistema herdado é sujo. Se ela falhar, leia o erro: ele aponta algo que já aconteceu com um cliente.
- Um commit por conserto. Rode `experimentar.mjs` de novo depois de cada um e compare o número com o de antes.
- Na tabela, troque `plano` por `feito` na linha do que consertou. Se a coluna **Onde** cita mais de um arquivo, ponha primeiro o do conserto: é por ele que a conferência escolhe a prova.
- Se o segundo conserto não couber hoje, pare aqui e volte outro dia. O que está feito não se perde, e a conferência diz só o que falta.

Quando terminar, confira. Daqui, de `labs/8.5`, é assim:

```
node ../../../arquitetura/oficina-kit/kit.mjs conferir 8.5
```

Leva até um minuto. A conferência usa o sistema por fora e recria o banco do zero; ela não lê o seu código, só o que ele faz.

## Se algo sair diferente

- **"a porta 4850 está em uso"**: ficou um Prontinho aberto. Feche a janela do `subir.mjs` com Ctrl+C.
- **O painel ficou vazio depois do conserto**: ligar o RLS sem política fecha para todo mundo, inclusive para a dona do dado. Veja como a tabela `consultas` faz em `banco/001_inicio.sql`.
- **"could not create unique index"**: já existe linha repetida. Isso é um achado: escreva na tabela quem recebeu crédito a mais.
- **Quer ver a tela**: `node ferramentas/subir.mjs` e abra http://127.0.0.1:4850. Ctrl+C fecha.
- **Quer recomeçar**: `git -C prontinho reset --hard inicio` e `git -C prontinho clean -fd`, ou `preparar 8.5 --recomecar`, que guarda o que você fez.
