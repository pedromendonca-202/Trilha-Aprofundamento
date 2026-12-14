# Material, aula 14.2: excluir a conta de verdade no Balcão

Roteiro do laboratório. Você conduz por etapas e não dita nome de tabela, rota nem arquivo: ele acha. Quando travar, pergunte onde mais o dado passa antes de apontar. Tudo na oficina, contra o Balcão local, com o titular fictício que o kit cria. Nunca com conta de pessoa real, nem "só para testar" no sistema dele em produção.

Quem pulou a 4.2, a 9.8 ou a 13.1 roda antes `./balcao aplicar 4.2`, `./balcao aplicar 9.8` e `./balcao aplicar 13.1`.

## 1. A consulta de prova vem primeiro

`./balcao titular semear` cria um cliente da loja A com conta, pedidos, conversa no chat, um arquivo enviado, uma conversa indexada no RAG, sessões abertas e eventos de auditoria. O comando imprime o ID, o nome, o email e o CPF fictícios, e não diz onde cada coisa foi parar.

Ele escreve `~/oficina/evidencias/14-2-prova.sql` (mais um script curto para o Storage) que procura pelos quatro valores:

- pelo ID em toda coluna `uuid` do schema do app e do Auth: a lista de colunas sai do `information_schema.columns`, não da memória;
- por nome, email e CPF nas colunas de texto e `jsonb`, incluídas as mensagens e os trechos do RAG;
- no Storage, pela API, pela pasta e pelo dono do objeto;
- no cache do assistente.

Rode antes de mudar qualquer coisa e guarde a saída. Se ela veio curta, é o inventário da 14.1 com buraco. `./balcao titular procurar` confere de fora: diz quantos tipos de lugar a prova dele deixou passar, sem dizer quais.

## 2. A exclusão

O botão "excluir minha conta" já existe na tela do cliente, e o servidor responde que a função não foi implementada. Antes do código, ele escreve a tabela: lugar, o que acontece (apaga, desliga do titular, guarda), por quê e até quando. O caso que dá conversa é o pedido pago. Apagar a venda estraga a contabilidade da loja; manter nome, endereço e telefone não se justifica depois da entrega. No laboratório, o pedido fica com data, itens e valor, sem ligação com a pessoa. Na vida real, o que o documento fiscal precisa guardar, e por quanto tempo, é pergunta para o contador e o jurídico do cliente.

A ordem, e por que cada passo está onde está:

1. Reautenticação, e um registro do pedido com estado (`pedido`, `em andamento`, `concluído`), o último passo feito e os códigos da pessoa em cada provedor. Esse registro não pode ter chave estrangeira para o usuário: no passo 6, ela apagaria o registro junto ou impediria a exclusão.
2. Conta inativa e sessões derrubadas. Se fosse no fim, a pessoa, ou quem roubou a sessão, criaria dado novo durante a exclusão.
3. Objetos do Storage, pela API. Um DELETE na tabela de objetos deixa o arquivo no disco sem registro que o ache.
4. Numa transação, o que está no Postgres: mensagens, trechos e embeddings, memória do assistente, dados pessoais, o vínculo do pseudônimo da auditoria (etapa 3); pedidos desligados da pessoa. O cache entra aqui se for tabela; se morar fora do banco, sai logo depois.
5. O pedido de exclusão aos provedores que guardam dado dela (email, pagamento, analytics), com os códigos do passo 1, porque as linhas já saíram. Pode falhar e repetir; quando todos responderem, apague os códigos do registro. No laboratório não há provedor real: ele só registra quais seriam.
6. O usuário do Auth, com a API de administração, no servidor. Se fosse antes do passo 3, o Supabase recusaria: ele ainda é dono de objeto.
7. O ID na lista de excluídos, guardada fora do banco (no laboratório, um arquivo em outro volume), com a data em que o último backup que contém a pessoa vence.

Agora rode de novo a prova da etapa 1. Ela volta só com uma linha, a do registro da exclusão, que guarda o ID e mais nada da pessoa. É o certo: sem essa linha, uma exclusão interrompida não teria como continuar. Nome, email ou CPF em qualquer lugar é falha, inclusive dentro do registro. A linha também tem prazo: sai junto com a da lista, quando vence o último backup que contém a pessoa. Se a empresa precisa provar por mais tempo que atendeu ao pedido é pergunta para o jurídico.

Depois ele prova a retomada: `./balcao caos storage fora` faz a API do Storage falhar; ele pede a exclusão, vê onde parou, confere que a conta já está inativa, roda `./balcao caos storage normal` e retoma. Tem de terminar sem erro e sem repetir efeito.

Pergunta boa para o meio: por que não um `ON DELETE CASCADE` a partir do usuário e pronto? O cascade resolve as linhas e é bem-vindo, mas não alcança Storage, provedor nem cache fora do banco, e leva junto os pedidos da loja.

## 3. A auditoria

A `audit_log` da 13.1 recusa UPDATE e DELETE, e isso não se desliga para atender um pedido. Ele cria uma tabela de vínculo (pseudônimo aleatório ↔ usuário), com acesso só do servidor, e os eventos passam a gravar o pseudônimo. Excluir é apagar a linha do vínculo.

Falta o passado: os eventos que já têm o ID. É uma migração única, feita com a role dona, fora do app, que troca ID por pseudônimo e recoloca os triggers na mesma transação. Registre quem fez e quando. Depois dela, a credencial do app continua sem conseguir alterar uma linha.

Teste de honestidade: sem a tabela de vínculo, os eventos ainda apontam a pessoa? IP fixo, texto livre ou o CPF dentro do campo de detalhes apontam. O que sobrar sai do evento ou entra na conta do prazo.

## 4. A retenção

Uma função no banco apaga os pedidos de lojas canceladas há mais de 90 dias, e o pg_cron a chama toda madrugada:

```sql
select cron.schedule('retencao-lojas', '0 3 * * *', 'select privado.reter_lojas(90)');
```

Pontos para conferir com ele: a função mora num schema que a API não expõe, e `anon` e `authenticated` não têm EXECUTE; "cancelada" é uma data, não um booleano, senão não há de onde contar; uma loja que reativou não pode ser apagada; e se o pedido tem arquivo no Storage, o SQL só marca, e quem apaga é o servidor, pela API. A prova é pgTAP: uma loja cancelada há 91 dias, uma há 89 e uma ativa; roda a função; a primeira some, as outras ficam. Por fim, ele olha `cron.job_run_details` e diz quem seria avisado se a última execução falhasse.

## 5. A decisão automatizada

A triagem marca pedidos como suspeitos e segura a entrega sem ninguém olhar. Ele acrescenta:

- o registro, no momento da decisão: pedido, resultado, regras que pesaram, os campos usados, modelo e versão do prompt, data. Só o necessário: copiar o pedido inteiro cria mais um lugar para apagar;
- o botão "pedir revisão" para o cliente, com o motivo em linguagem de gente;
- a tela em que uma pessoa da loja vê o registro, decide, escreve por quê e pode liberar o pedido. A decisão automática não é sobrescrita: ficam as duas.

Pergunte: quem revisa consegue discordar com o que está na tela, ou só repete a nota? Se só repete, falta contexto.

## 6. O que ele entrega

- A prova, antes e depois: no fim, só o registro da exclusão.
- A tabela de lugares, com o que ficou e o motivo.
- Um parágrafo para o titular, sem juridiquês: o que foi apagado, o que fica nos backups, até quando, e o que a loja guarda por obrigação.
- `./balcao verificar 14.2` passando.

## Extra: uma skill de LGPD, com crítica

O repositório `goul4rt/lgpd-skills` (MIT) traz 19 skills de agente para diagnóstico de LGPD em código. Antes de instalar, ele lê as skills como leu as da 10.2: o que mandam o agente rodar, ler e escrever. Roda na oficina, sobre a cópia do Balcão, e critica: o que ela achou que a prova dele não achou, o que apontou errado e que afirmação jurídica ela fez que precisaria de um advogado. O próprio README diz que nenhuma ferramenta que só lê o repositório certifica conformidade.
