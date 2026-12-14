# Material da aula 13.3: roteiro do laboratório (o cofre e a volta)

Roteiro para você, o tutor, acompanhar o aluno; ele roda tudo na caixa da oficina (outra janela), nunca na sala. Alvo: a **lojinha**, o sistema pequeno do kit, com dado inventado. Tempo: cerca de 1 h 30 min.

## 0. Antes

- No computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Dentro: `cd ~/oficina/kit` e `lojinha/lojinha.sh subir`.
- Os arquivos dele ficam em `~/oficina/13-3`. Evidências em `~/oficina/evidencias/13-3.md`: cada passo com comando, saída e hora.
- O `backup.sh` roda na caixa, **fora** do contêiner do app. É a primeira decisão de segurança do laboratório: pergunte por quê antes de ele começar. (Se rodasse no app, quem tomasse o app teria a senha do backup.)
- Este banco é um Postgres comum, não um Supabase: não há `auth` nem `storage`. O que muda num projeto Supabase está no fim, em "No projeto dele".

## 1. O cofre e a cópia 1

1. `lojinha/lojinha.sh cofre` sobe o `rest-server` em modo só de acréscimo, com repositório por usuário e volume próprio, e grava em `~/oficina/13-3/.env` o endereço, com o usuário `copiador` e a senha dele no cofre. A senha do **repositório** restic, a que cifra as cópias, é ele quem cria:

   ```bash
   cd ~/oficina/13-3
   head -c 24 /dev/urandom | base64 > senha-restic.txt && chmod 600 senha-restic.txt
   ```

   Num sistema de verdade, ela iria também para um segundo lugar fora da máquina, como o gerenciador de senhas.
2. Deixe o terminal pronto para o restic e crie o repositório:

   ```bash
   set -a; . ./.env; RESTIC_PASSWORD_FILE=~/oficina/13-3/senha-restic.txt; set +a
   restic init
   ```

   **Esperado:** `created restic repository`. Se abrir outro terminal depois, repita a primeira linha nele, dentro de `~/oficina/13-3`.
3. `~/oficina/13-3/backup.sh`, escrito por ele com o agente, sem copiar daqui antes de tentar. Os três arquivos precisam ter estes nomes. O que precisa ter:

   ```bash
   #!/usr/bin/env bash
   set -euo pipefail
   cd ~/oficina/13-3
   set -a; . ./.env; RESTIC_PASSWORD_FILE=$PWD/senha-restic.txt; set +a
   D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
   docker exec lojinha-banco pg_dumpall -U postgres --roles-only > "$D/papeis.sql"
   docker exec lojinha-banco pg_dump -U postgres --schema-only loja > "$D/estrutura.sql"
   docker exec lojinha-banco pg_dump -U postgres --data-only loja > "$D/dados.sql"
   test -s "$D/papeis.sql" && test -s "$D/estrutura.sql" && test -s "$D/dados.sql"
   tar -C "$D" -cf - . | restic backup --stdin --stdin-filename lojinha.tar --tag lojinha
   ```

   Três perguntas sobre o script: o que acontece se o dump falhar no meio (`set -e` e `pipefail` param; sem eles, o caso GitLab); por que o dump não fica em disco em claro (o `trap`); quem fica sabendo se ele falhar às 3h (nada, ainda: é o alerta que falta, 13.1).
4. `bash ~/oficina/13-3/backup.sh`. É a **cópia 1**. **Esperado:** `snapshot ... saved`. Anote o id, com `restic snapshots`, e confira que o dump levou as contas: `restic dump latest lojinha.tar | tar -xO ./dados.sql | grep -c 'flordesal.test'` não pode dar zero.

## 2. Vida e invasão

1. `cd ~/oficina/kit && lojinha/lojinha.sh desastre plantar`. O comando diz só "Pronto": houve pedidos novos e legítimos, e alguém entrou e deixou coisas. Não diga quais nem quantas, e peça que ele não abra o `plantio.sql`.
2. Rode o `backup.sh`: **cópia 2**. Ela tem dados mais novos e o atacante dentro.

## 3. O ataque ao backup

*Previsão, antes do primeiro comando:* das duas situações, sem a credencial do cofre (é o que o app tem) e com a do `backup.sh`, qual apaga a cópia 1? E qual lê?

1. **Com o que o app tem.** Ele não conhece nem o usuário nem a senha do cofre: `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3005/copiador/config`. **Esperado:** `401`.
2. **Com a credencial do `backup.sh`:** `restic forget <id da cópia 1>`. **Esperado:** uma mensagem comprida de erro, com `403 Forbidden` no meio, e a cópia continua na lista. Tente também `restic forget --keep-last 1 --prune`: o restic imprime um plano que parece sucesso. Mande listar de novo com `restic snapshots`: quem acredita na mensagem em vez de conferir o estado cai nos dois lados, atacando e defendendo.
3. **O que ela ainda faz:** `restic dump <id da cópia 1> lojinha.tar | tar -t`. Lê tudo. A conclusão que ele escreve com as próprias palavras: só de acréscimo protege a integridade e a disponibilidade do backup, não a confidencialidade.
4. Quem apaga cópia velha, então? Alguém com acesso ao volume do cofre, por outro caminho e com outra credencial, usando `--keep-within`.

## 4. Desastre

`cd ~/oficina/kit && lojinha/lojinha.sh desastre apagar` derruba duas tabelas e deixa um bilhete numa tabela nova. O comando mostra a hora: é o começo do cronômetro.

1. **Prova antes de tudo:** rode o `backup.sh` mais uma vez (o banco como está) e guarde o log, `lojinha/lojinha.sh logs > ~/oficina/13-3/log-do-app.txt`.
2. **O que mudou entre as cópias?** Extraia as duas e compare:

   ```bash
   cd ~/oficina/13-3
   for id in <copia1> <copia2>; do mkdir -p $id && restic dump $id lojinha.tar | tar -x -C $id; done
   diff <copia1>/papeis.sql <copia2>/papeis.sql
   diff <copia1>/estrutura.sql <copia2>/estrutura.sql
   diff <copia1>/dados.sql <copia2>/dados.sql
   ```

   Linhas com `\restrict` e `setval` mudam sempre; pode ignorar. **Esperado:** um papel novo, uma função com um trigger e uma permissão, uma conta nova de "dona", e três pedidos. Um dos pedidos não é de cliente nenhuma: que coluna entrega isso?
3. **Escolha** a cópia e diga por quê, antes de restaurar.
4. **Banco novo:** `cd ~/oficina/kit && lojinha/lojinha.sh banco-novo` sobe um Postgres vazio, ao lado do invadido.
5. **Restaure**, primeiro os papéis, depois estrutura e dados numa transação só (`C` é a pasta da cópia escolhida):

   ```bash
   C=~/oficina/13-3/<copia escolhida>
   grep -v 'ROLE postgres' $C/papeis.sql > /tmp/papeis.sql
   lojinha/lojinha.sh sql-novo /tmp/papeis.sql
   (echo 'begin;'; cat $C/estrutura.sql; echo 'set session_replication_role = replica;'; cat $C/dados.sql; echo 'commit;') > /tmp/volta.sql
   lojinha/lojinha.sh sql-novo /tmp/volta.sql
   ```

   **Esperado:** nenhuma linha com `ERROR`. O `grep` tira o papel `postgres`, que o banco novo já tem. Se errar no meio, `lojinha/lojinha.sh banco-novo` devolve um vazio, e ele recomeça daqui. Pergunte o que faz o `session_replication_role`: desliga triggers durante a carga, para que a restauração não dispare os efeitos de cada linha de novo (emails, auditoria).

## 5. Conferência e fim do cronômetro

1. Traga da cópia 2 os pedidos legítimos do intervalo, e só eles, por lista de colunas, nunca a tabela inteira. Num arquivo `pedidos.sql`, com os valores que o `diff` mostrou: `insert into pedidos (loja_id, cliente_id, total, endereco, criado_em) values (...);`. Rode com `lojinha/lojinha.sh sql-novo pedidos.sql`. O pedido que veio da conta plantada não volta.
2. Troque a senha que estava ao alcance do atacante. O `papeis.sql` traz a senha da conta do app, e ela volta **igual**: `echo "alter role app_rw password 'uma-senha-nova'" > /tmp/senha.sql && lojinha/lojinha.sh sql-novo /tmp/senha.sql`.
3. Confira que nada plantado está no banco novo: conta, papel, função, trigger. Escreva a consulta de cada um.
4. Pare o cronômetro e grave os dois números, em minutos, em `~/oficina/13-3/tempos.txt`:

   ```
   RTO: 35
   RPO: 10
   ```

   O RTO é o tempo desta volta. O RPO é o que ficou para trás entre a cópia 1 e o desastre, menos o que ele recuperou à mão.
5. `./oficina conferir 13.3`. **Esperado:** `13.3: passa`. `usuarios: 5 (na cópia 1, 4)` quer dizer que ele restaurou a cópia 2.
6. Para terminar: `lojinha/lojinha.sh parar`. Para repetir do começo: `lojinha/lojinha.sh de-novo` e `rm -rf ~/oficina/13-3`.

## No projeto dele, com o Supabase

- O dump sai em quatro arquivos: `supabase db dump -f roles.sql --role-only`, `supabase db dump -f schema.sql`, `supabase db dump -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"` (sem os dois `-x`, a volta para em `permission denied for table buckets_vectors`) e, só para comparar, `supabase db dump -f gerenciados.sql --schema auth,storage`.
- Antes de restaurar num projeto novo, tire dele as permissões automáticas: cada tabela criada ali nasce com as permissões padrão **do banco novo**, e o dump só diz o que conceder, não o que tirar. Sem isto, a `audit_log` pode voltar com UPDATE e DELETE para a `service_role`:

```sql
alter default privileges in schema public revoke all on tables    from anon, authenticated, service_role;
alter default privileges in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;
```

- Triggers e policies que ele pôs em `auth` e `storage` não voltam com a restauração. Reaplique-os a partir das migrations, nunca do `gerenciados.sql`: se o atacante passou por lá, o que ele plantou viria junto.
- O dump do Supabase não leva senha de role: a `app_rw` volta sem nenhuma e precisa de uma nova.

## O que perguntar no fim

- Se a invasão fosse de 40 dias atrás, que cópia você teria? (Retenção contra tempo de descoberta.)
- O bilhete diz que os dados foram copiados. O que muda agora que o sistema voltou? (Nada na extorsão; começa a 13.2: avaliar e comunicar.)
- No sistema real dele, quem é o `copiador`, quem é o cofre, e onde está a segunda cópia da senha?
