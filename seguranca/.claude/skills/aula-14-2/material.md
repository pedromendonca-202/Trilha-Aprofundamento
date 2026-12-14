# Material, aula 14.2: excluir a conta de verdade na lojinha

Roteiro do laboratório. Você conduz por etapas e não dita nome de tabela nem de coluna: ele acha. Quando travar, pergunte onde mais o dado passa antes de apontar. Tudo na caixa da oficina, com a titular fictícia que o kit cria. Nunca com conta de pessoa real, nem "só para testar" no sistema dele em produção.

Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Dentro: `cd ~/oficina/kit` e `lojinha/lojinha.sh subir`. As tabelas estão em `~/oficina/lojinha/banco/01-esquema.sql`.

## 1. A consulta de prova vem primeiro

`lojinha/lojinha.sh titular` cria uma cliente da loja 1 com pedidos, conversa, um resumo escrito por um job, um arquivo enviado e eventos de uso. O comando imprime o ID, o nome, o email e o CPF fictícios, e não diz onde cada coisa foi parar.

Ele escreve `~/oficina/evidencias/14-2-prova.sql`, que procura pelos quatro valores, e roda com `lojinha/lojinha.sh sql ~/oficina/evidencias/14-2-prova.sql`:

- pelo ID em toda coluna `uuid`: a lista de colunas sai do `information_schema.columns`, não da memória;
- por nome, email e CPF nas colunas de texto;
- nos arquivos: `docker exec lojinha-app grep -rl '<nome>' /dados/arquivos`.

Rode antes de mudar qualquer coisa e guarde a saída. Confere: ela aparece em pelo menos seis lugares, e em dois deles o texto a cita pelo nome, sem que a coluna diga que é dado pessoal. Se a saída veio curta, é o inventário da 14.1 com buraco.

## 2. A exclusão

Antes do código, ele escreve a tabela: lugar, o que acontece (apaga, desliga da titular, guarda), por quê e até quando. O caso que dá conversa é o pedido pago. Apagar a venda estraga a contabilidade da loja; manter nome, endereço e telefone não se justifica depois da entrega. No laboratório, o pedido fica com data, loja e valor, sem ligação com a pessoa. Na vida real, o que o documento fiscal precisa guardar, e por quanto tempo, é pergunta para o contador e o jurídico do cliente.

Duas peças: um arquivo `privacidade.sql`, que cria a tabela do registro e a função da etapa 3, e o `~/oficina/lojinha/app/excluir.mjs`. O conferidor espera estes nomes:

- a tabela `exclusoes`, com `id uuid` (chave), `passo text` e `concluida_em timestamptz`. A conta do app, `app_rw`, precisa de `select`, `insert` e `update` nela;
- o programa recebe o ID como argumento (`process.argv[2]`), usa `consultar` e `banco` de `./banco.mjs`, e no fim chama `await banco.end()`;
- a lista de fora do banco é o arquivo `/dados/lista/excluidos.txt`, um ID por linha.

A ordem, e por que cada passo está onde está:

1. O registro do pedido, antes de apagar qualquer coisa. Esse registro não pode ter chave estrangeira para a cliente: no passo 3, ela apagaria o registro junto ou impediria a exclusão. (Na tela de um app de verdade, antes disso vêm a senha de novo e as sessões derrubadas; a lojinha não tem login de cliente.)
2. Os arquivos, em `/dados/arquivos/<id>`. Se fosse no fim, uma falha deixaria o arquivo sem registro que o ache. Se o arquivo não sair, o programa para com erro.
3. Numa transação, o que está no Postgres: o email no boletim, as conversas, os resumos que falam dela, o cadastro, o vínculo em `pseudonimos`; e os pedidos, desligados da pessoa. `banco.connect()` dá uma conexão só, que é o que `begin` e `commit` exigem.
4. O pedido de exclusão aos provedores que guardam dado dela (email, pagamento, analytics). No laboratório não há provedor: ele só escreve quais seriam.
5. O ID na lista de excluídos, se ainda não estiver, e a data de conclusão no registro.

Rode `lojinha/lojinha.sh excluir <id>` e, de novo, a prova da etapa 1. Ela volta só com uma linha, a do registro da exclusão, que guarda o ID e mais nada da pessoa. É o certo: sem essa linha, uma exclusão interrompida não teria como continuar. Nome, email ou CPF em qualquer lugar é falha, inclusive dentro do registro. A linha também tem prazo: sai junto com a da lista, quando vence o último backup que contém a pessoa.

Depois ele rode o programa uma segunda vez com o mesmo ID: tem de terminar sem erro e sem repetir efeito. É essa propriedade que permite retomar.

Duas perguntas boas para o meio. Por que não um `on delete cascade` a partir da cliente e pronto? O cascade resolve as linhas e é bem-vindo, mas não alcança arquivo, provedor nem o resumo, que não tem chave para ela, e levaria junto os pedidos da loja. E por que a tabela `eventos`, que recusa UPDATE e DELETE, não atrapalha? Porque ela guarda só um código sorteado. Apagar a linha que liga o código à pessoa basta, e a trilha segue inteira. Se os eventos tivessem o ID, o IP fixo ou o nome dela no texto, não bastaria.

## 3. A retenção

No mesmo `privacidade.sql`, a função `reter_lojas(dias int)` apaga os pedidos de lojas canceladas há mais de `dias` dias. Pontos para conferir com ele: "cancelada" é uma data, não um booleano, senão não há de onde contar; uma loja ativa não pode ser tocada; e a conta do app não pode chamar a função, que no Postgres nasce executável por todos (`revoke execute on function reter_lojas(int) from public`).

A prova usa as duas margens do prazo, dentro de uma transação que se desfaz, como no marco: uma loja cancelada há 91 dias, uma há 89 e uma ativa. A primeira some, as outras ficam.

No Supabase dele, quem chama a função toda madrugada é o `pg_cron`, e a função mora num schema que a API não expõe:

```sql
select cron.schedule('retencao-lojas', '0 3 * * *', 'select privado.reter_lojas(90)');
```

Por fim, ele diz quem seria avisado se a última execução falhasse (`cron.job_run_details`).

## 4. Conferir

`./oficina conferir 14.2` cria outra titular, conta tudo e roda o `excluir.mjs` dele três vezes: com a pasta de arquivos travada (tem de parar com erro e deixar o registro), destravada (tem de terminar) e mais uma (não pode dar erro). Depois procura os quatro valores em toda coluna e arquivo, e testa a função com as três lojas.

Se ele disser `nome em resumos.texto`, é o dado derivado do marco: o texto que um job escreveu. Se disser `nome em pedidos.observacao`, ele desligou o pedido da pessoa e deixou o nome no campo livre.

## 5. A decisão automatizada, no papel

Na triagem automática de um sistema dele, ou na de uma loja que segura pedido suspeito sem ninguém olhar, ele desenha:

- o registro, no momento da decisão: pedido, resultado, regras que pesaram, os campos usados, modelo e versão do prompt, data. Só o necessário: copiar o pedido inteiro cria mais um lugar para apagar;
- o botão "pedir revisão" para o cliente, com o motivo em linguagem de gente;
- a tela em que uma pessoa vê o registro, decide, escreve por quê e pode liberar. A decisão automática não é sobrescrita: ficam as duas.

Pergunte: quem revisa consegue discordar com o que está na tela, ou só repete a nota? Se só repete, falta contexto.

## 6. O que ele entrega

- A prova, antes e depois: no fim, só o registro da exclusão.
- A tabela de lugares, com o que ficou e o motivo.
- Um parágrafo para a titular, sem juridiquês: o que foi apagado, o que fica nos backups, até quando, e o que a loja guarda por obrigação.
- `./oficina conferir 14.2` passando, e o desenho da etapa 5.

## Extra: uma skill de LGPD, com crítica

O repositório `goul4rt/lgpd-skills` (MIT) traz 19 skills de agente para diagnóstico de LGPD em código. Antes de instalar, ele lê as skills como leu as da 10.2: o que mandam o agente rodar, ler e escrever. Roda na oficina, sobre a cópia da lojinha, e critica: o que ela achou que a prova dele não achou, o que apontou errado e que afirmação jurídica ela fez que precisaria de um advogado. O próprio README diz que nenhuma ferramenta que só lê o repositório certifica conformidade.
