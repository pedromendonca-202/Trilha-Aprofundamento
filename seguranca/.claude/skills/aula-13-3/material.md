# Material da aula 13.3: roteiro do laboratório (o cofre e a volta)

Roteiro para você, o tutor, acompanhar o aluno; ele roda tudo na oficina (outra janela), nunca na sala. Alvo: só o Balcão dele, com dado inventado. O que vem do kit está marcado: se o kit mudar um nome, vale o do kit. Tempo: cerca de 1 h 30 min.

## 0. Antes

- Balcão de pé (`./balcao subir`). Ajuda ter feito a 13.1: a `audit_log` encurta o passo 4. Quem pulou roda `./balcao aplicar 13.1`.
- Pasta: `~/oficina/13-3`. Evidências em `~/oficina/evidencias/13-3.md`: cada passo com comando, saída e hora.
- O `backup.sh` roda na VM, **fora** do contêiner do app. É a primeira decisão de segurança do laboratório: pergunte por quê antes de ele começar. (Se rodasse no app, quem tomasse o app teria a senha do backup.)

## 1. O cofre e a cópia 1

1. `./balcao cofre subir` (kit) sobe o `rest-server` em modo só de acréscimo, com repositório por usuário e volume próprio, e grava em `~/oficina/13-3/.env` o endereço, o usuário `copiador` e a senha dele no cofre. A senha do **repositório** restic é ele quem cria (`RESTIC_PASSWORD_FILE`), e ela vai para um segundo lugar fora da VM, como o gerenciador de senhas.
2. `restic init`.
3. `backup.sh`, escrito por ele com o agente, sem copiar daqui antes de tentar. O que precisa ter:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd ~/oficina/13-3 && set -a && . ./.env && set +a
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
( cd ~/oficina/balcao
  supabase db dump -f "$D/roles.sql" --role-only
  supabase db dump -f "$D/schema.sql"
  # sem os dois -x, a restauração para: ninguém além do Supabase escreve nessas tabelas
  supabase db dump -f "$D/data.sql" --use-copy --data-only \
    -x "storage.buckets_vectors" -x "storage.vector_indexes"
  # o schema.sql não leva auth nem storage; este é só para comparar, não para restaurar
  supabase db dump -f "$D/gerenciados.sql" --schema auth,storage )
test -s "$D/schema.sql" && test -s "$D/data.sql"
tar -C "$D" -cf - . | restic backup --stdin --stdin-filename balcao.tar --tag balcao
```

   Três perguntas sobre o script: o que acontece se o dump falhar no meio (`set -e` e `pipefail` param; sem eles, o caso GitLab); por que o dump não fica em disco em claro (o `trap`); quem fica sabendo se ele falhar às 3h (nada, ainda: é o alerta que falta, 13.1).
4. Rode. É a **cópia 1**. Anote o id (`restic snapshots`) e as contagens: `./balcao contagens` (kit) imprime o número de linhas de cada tabela da aplicação e de contas. Confira que o dump levou as contas do Auth: `restic dump latest balcao.tar | tar -xO ./data.sql | grep -c 'auth"."users'` não pode dar zero.

## 2. Vida e invasão

1. `./balcao desastre plantar` (kit). O comando diz só "pronto": houve pedidos novos e legítimos, e alguém entrou e deixou coisas. Não diga quais nem quantas.
2. Rode o `backup.sh`: **cópia 2**. Ela tem dados mais novos e o atacante dentro.

## 3. O ataque ao backup

*Previsão, antes do primeiro comando:* das duas credenciais, a do app e a do `backup.sh`, qual apaga a cópia 1? E qual lê?

1. **Com o que o app tem.** `./balcao atacante` (kit) abre um contêiner com as mesmas variáveis de ambiente do app. Sem usuário no cofre, qualquer pedido volta 401.
2. **Com a credencial do `backup.sh`,** na VM: `restic forget <id da cópia 1>`. O cofre recusa com `403 Forbidden` e a cópia continua na lista. Tente também `forget --keep-last 1 --prune`: o restic imprime um plano que parece sucesso. Mande listar de novo com `restic snapshots`: quem acredita na mensagem em vez de conferir o estado cai nos dois lados, atacando e defendendo.
3. **O que ela ainda faz:** `restic dump <id da cópia 1> balcao.tar | tar -t`. Lê tudo. A conclusão que ele escreve com as próprias palavras: só de acréscimo protege a integridade e a disponibilidade do backup, não a confidencialidade.
4. Quem apaga cópia velha, então? Alguém com acesso ao volume do cofre, por outro caminho e com outra credencial, usando `--keep-within`.

## 4. Desastre

Cronômetro ligado. `./balcao desastre apagar` (kit) derruba uma tabela e deixa um bilhete numa tabela nova. O app quebra.

1. **Prova antes de tudo:** um dump do banco como está, com outra etiqueta (`--tag prova`), e `./balcao logs` salvo em arquivo.
2. **Quando começou?** Duas fontes: a `audit_log`, e a comparação das cópias. Extraia as duas e compare:

```bash
for id in <copia1> <copia2>; do mkdir -p $id && restic dump $id balcao.tar | tar -x -C $id; done
diff <copia1>/schema.sql <copia2>/schema.sql
diff <copia1>/roles.sql <copia2>/roles.sql
diff <copia1>/gerenciados.sql <copia2>/gerenciados.sql
```

   O `schema.sql` entrega função, trigger e policy dos schemas do app. O `gerenciados.sql` entrega o que alguém pendurou em `auth` e `storage`; se os dois saírem iguais, ali está limpo. Conta e papel estão nos dados: compare as tabelas de contas e de membros. Se a invasão escreveu direto no banco, a `audit_log` do app pode não ter nada: é um achado, não um erro dele.
3. **Escolha** a cópia e diga por quê, antes de restaurar.
4. **Banco novo:** `./balcao banco-novo` (kit) sobe um Postgres do Supabase vazio e imprime `NOVO_DB_URL`. Antes de restaurar, tire dele as permissões automáticas:

```bash
psql "$NOVO_DB_URL" --variable ON_ERROR_STOP=1 <<'SQL'
alter default privileges in schema public revoke all on tables    from anon, authenticated, service_role;
alter default privileges in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;
SQL
```

   O motivo: cada tabela criada ali nasce com as permissões padrão **do banco novo**, e o dump só diz o que conceder, não o que tirar. Sem esse passo, a `audit_log` pode voltar com UPDATE e DELETE para a `service_role`, e uma função, executável por `anon`. As permissões certas vêm do dump, logo depois.
5. **Restaure**, na ordem da documentação do Supabase:

```bash
psql --single-transaction --variable ON_ERROR_STOP=1 \
  --file roles.sql --file schema.sql \
  --command 'SET session_replication_role = replica' \
  --file data.sql --dbname "$NOVO_DB_URL"
```

   Pergunte o que faz a linha do meio: desliga triggers durante a carga, para que a restauração não dispare os efeitos de cada linha de novo (emails, auditoria).
6. **Reaplique o que é seu em `auth` e `storage`.** Copie das migrations do projeto para um `reaplicar.sql` e rode com `psql "$NOVO_DB_URL" --file reaplicar.sql`. No Balcão são o trigger `ao_criar_usuario`, em `auth.users`, e as quatro policies `logos_*`, em `storage.objects`, todos na migration que termina em `_base.sql`. Não copie do `gerenciados.sql`: se o atacante passou por lá, o que ele plantou viria junto. Sem este passo, cadastro novo fica sem perfil e o envio de logo é recusado.

## 5. Conferência e fim do cronômetro

1. `./balcao contagens --url "$NOVO_DB_URL"` bate com a anotação da cópia 1.
2. Traga da cópia 2 os pedidos legítimos do intervalo, e só eles, por lista de colunas, nunca a tabela inteira. Pedido criado pela conta plantada não volta.
3. Nada plantado no banco novo: conta, papel, função, trigger, policy, inclusive em `auth` e `storage`. Escreva a consulta de cada um.
4. Troque as credenciais que estavam ao alcance do atacante (senha do banco, chave secreta, segredos que estavam em tabela). O dump não leva senha de role: a `app_rw` volta sem nenhuma e precisa de uma nova.
5. `./balcao usar-banco "$NOVO_DB_URL"` (kit) aponta o app para o banco novo.
6. Confira com o app vivo: crie uma conta e veja se ela ganhou perfil; suba um logo; com a chave secreta, tente apagar uma linha da `audit_log`, como na 13.1. *Esperado:* os dois primeiros funcionam, e o terceiro responde "permission denied". Se a resposta for "audit_log só aceita inserção", só o trigger segurou, e a permissão voltou: faltou o preparo da seção 4, passo 4. Apague a conta e o logo de teste, para as contagens continuarem batendo.
7. Pare o cronômetro: esse é o RTO deste método. O RPO é o que ficou para trás entre a cópia 1 e o desastre, menos o que ele recuperou à mão.
8. `./balcao conferir 13.3`.

## O que perguntar no fim

- Se a invasão fosse de 40 dias atrás, que cópia você teria? (Retenção contra tempo de descoberta.)
- O bilhete diz que os dados foram copiados. O que muda agora que o sistema voltou? (Nada na extorsão; começa a 13.2: avaliar e comunicar.)
- No sistema real dele, quem é o `copiador`, quem é o cofre, e onde está a segunda cópia da senha?
