---
name: aula-13-3
description: Aula 13.3, Backup, recuperação e ransomware. O backup como alvo do atacante, a cópia fora da conta que a credencial de produção não apaga, a chave longe do backup, restaurar no ponto anterior ao comprometimento sem trazer a porta dos fundos de volta, e por que backup não resolve extorsão por vazamento. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 13.3: Backup, recuperação e ransomware

**Goal:** o aluno trata o backup como alvo: mantém uma cópia cifrada fora da conta e das credenciais de produção, que nem quem invade o app nem quem rouba a chave da nuvem apaga; restaura no ponto anterior à invasão, confere que a porta dos fundos não voltou junto, e sabe o que o backup não resolve.

Contexto para discorrer, do seu jeito: backup se pensa contra o disco que falha e o `DROP` errado. O atacante procura o backup antes de mostrar a cara, porque sem backup a vítima paga. Comece pela pergunta: quem, hoje, apaga ao mesmo tempo o banco e todas as cópias dele? Se é uma conta só, há uma cópia só.

Fora da conta e das credenciais. A regra 3-2-1 (três cópias, dois meios, uma fora) é da Infraestrutura 9.2; em revisão curta, o "fora" que importa aqui não é geográfico, é de **autoridade**: outra conta, outra credencial, outro MFA. Outra região na mesma conta protege do incêndio, não do ladrão. No Supabase, apagar o projeto apaga também os backups guardados com ele: quem toma a conta de dono leva os dois. A cópia que resiste tem uma de duas formas. Imutável: o S3 Object Lock em modo compliance recusa apagar ou encurtar o prazo até para o usuário root da conta; em modo governance, quem tem a permissão certa passa. Só de acréscimo: o servidor aceita gravar e ler e recusa apagar, como o `rest-server --append-only` do restic. A limpeza das cópias velhas roda de outro lugar, com outra credencial; e com `--keep-within`, porque "guarde a última de cada semana" pode ser enganada por cópias falsas de data manipulada, que expulsam as boas.

RPO e RTO (revisão curta; a dona é a Arquitetura 5.7, quem fez pula). RPO é quanto dado se aceita perder; RTO, quanto tempo fora do ar. No Supabase, o Free não tem backup automático; Pro, Team e Enterprise têm diário, com 7, 14 e até 30 dias; o PITR, pago à parte, perde no pior caso uns 2 minutos. O terceiro número é de segurança e quase ninguém calcula: a **retenção tem de ser maior que o tempo de descoberta**. Na Coinbase (13.2), da invasão à descoberta do tamanho passaram mais de quatro meses; com 7 dias de retenção, todo backup que existe já nasceu contaminado. Guarde diárias por semanas e mensais por meses.

Cifrar, e a chave longe. O backup é a base inteira num arquivo, sem RLS e sem login: roubá-lo é mais fácil que roubar o banco. Cifre sempre. O restic cifra por padrão, com uma senha; a armadilha é que a mesma senha que grava também lê. O modelo de ameaças do próprio restic avisa: quem toma a máquina que faz o backup não apaga as cópias antigas de um repositório só de acréscimo, mas lê todas. Duas saídas: o backup roda numa máquina ou num job que não é o app, com credencial própria; ou se cifra com chave pública (`age`, da 8.2), e a privada mora fora, então produção escreve e não lê. A chave fica em dois lugares fora da conta: perdeu a chave, perdeu o backup; chave ao lado do backup é backup aberto. O dump não leva arquivos do Storage (só metadados), Edge Functions, variáveis de ambiente, configuração do Auth, senha de role nem a chave raiz do Vault (sem ela, o que o Vault cifrou volta ilegível). E leva, sem você querer, o segredo que o app guardou em tabela (8.2).

Restaurar depois de uma invasão não é restaurar depois de um erro. O backup mais recente tem os dados mais novos e o atacante dentro. A ordem: guardar o banco comprometido como prova (13.2); achar quando o comprometimento começou, pelos logs e pela auditoria, e não quando ele apareceu; escolher a cópia anterior; restaurar num lugar **novo**, nunca por cima; comparar com o comprometido, para trazer só os pedidos legítimos do intervalo, conferidos, e para ver o que ele plantou: usuário a mais, papel trocado, função `SECURITY DEFINER`, trigger, policy frouxa, job do `pg_cron`, role com login. `diff` entre os arquivos de esquema de duas cópias mostra isso em minutos. Antes de religar, trocar todas as credenciais, inclusive as que estavam no dump, e fechar o buraco por onde ele entrou. O que ele criou fora do banco (token de plataforma, membro na equipe, webhook) nenhuma restauração desfaz. E backup que nunca voltou não existe: na GitLab (2017, caso da Infraestrutura 6.6), o `pg_dump` falhava em silêncio, e o alerta por email era rejeitado.

Ransomware e extorsão. No servidor clássico, cifram o disco. No banco exposto na internet, nem há malware: robôs acham a porta, entram com senha fraca, copiam (ou dizem que copiaram), apagam com `DROP` comum e deixam uma tabela com nome do tipo `README_TO_RECOVER`, o bilhete dentro. Segundo a Wiz (out/2025), uma base nova pode cair em horas, às vezes minutos. São dois danos: o **sequestro** tira a disponibilidade, e o backup resolve; o **vazamento** tira a confidencialidade, e nada resolve depois. Extorsão dupla é usar os dois; há quem só ameace publicar. Pagar compra a promessa de um criminoso. Contra o vazamento, o que vale foi feito antes: guardar menos (14.1), cifrar campo, não expor a porta, perceber cedo (13.1). Depois, é a 13.2: dado copiado é incidente a avaliar e comunicar mesmo com o sistema no ar em uma hora.

Sala e oficina. A 8.2 (chaves), a 13.1 (auditoria) e a 13.2 (prova e ordem) já foram dadas: referencie. Fica para depois: apagar o titular também dos backups (14.2); a mecânica de backup físico e o ensaio do sistema inteiro são da Infraestrutura 6.6 e 9.2.

## Marcos

`node .claude/scripts/trilha.js milestone 13.3 <id>`:

- `backup-como-alvo`: ele diz quem apaga banco e cópias ao mesmo tempo no sistema dele, e o que muda isso. *Previsão, antes:* uma locadora de vans de Porto Alegre guarda dumps diários em três regiões, no mesmo bucket replicado da conta que hospeda tudo. Roubaram a chave de administrador: quantas cópias sobram? Caça quem conta regiões em vez de contar autoridades.
- `rpo-rto`: ele dá os dois números do sistema dele e compara a retenção com o tempo que levaria para perceber uma invasão.
- `cifrar-backup`: ele sabe quem consegue ler o backup e onde a chave mora. *Conceito:* o app manda cópias para um repositório que só aceita acréscimo. Invadiram o app: o que o atacante ainda faz com os backups antigos? Caça quem lê "não apaga" como "está seguro".
- `restaurar-apos-invasao`: ele escolhe o ponto, o lugar e a conferência. *Aplicação:* o banco de uma rede de óticas foi apagado na sexta; a auditoria mostra um admin estranho criado na terça. Há cópia de todo dia. Qual você restaura, e o que faz com os pedidos de terça a sexta? Caça quem pega a de quinta porque perde menos.
- `extorsao`: ele separa sequestro de vazamento e diz o que resolve cada um.

## Caso real

Code Spaces (jun/2014). Hospedagem de código que anunciava redundância completa e plano de recuperação testado. Um DDoS abriu o ataque; o atacante, com acesso ao painel da AWS, deixou o pedido de dinheiro lá dentro. A empresa tentou retomar a conta, e ele começou a apagar: snapshots, buckets, imagens, instâncias. Em cerca de 12 horas, a maior parte dos dados, dos backups e até dos "backups externos" tinha sido apagada, e a empresa anunciou o fim. Nunca se soube como ele entrou. Lição: o plano cobria a falha da máquina; ninguém tinha perguntado o que acontece se a conta muda de dono.

## Laboratório

Na oficina, contra o Postgres do Balcão (★). Roteiro completo em `material.md`.

1. **Cofre.** `./balcao cofre subir`; escreva o `backup.sh` (dump em três arquivos, depois restic) e rode: cópia 1. Anote as contagens.
2. **Vida e invasão.** `./balcao desastre plantar`: há uso normal, e alguém entra. Rode o `backup.sh` de novo: cópia 2.
3. **O ataque ao backup.** Com tudo o que o contêiner do app tem, tente alcançar e apagar o repositório. Depois, com a credencial do próprio `backup.sh`. Anote o que cada uma consegue.
4. **Desastre.** `./balcao desastre apagar`, cronômetro ligado. Guarde a prova, ache a hora do plantio, escolha a cópia, restaure num banco novo.
5. **Conferência.** Contagens, o que foi plantado, credenciais trocadas, os pedidos legítimos do intervalo trazidos. Pare o cronômetro.

Passa se (`./balcao verificar 13.3`): nenhuma das duas credenciais apaga a cópia 1; o banco novo tem as contagens da cópia 1 mais os pedidos legítimos, sem nada do que foi plantado; e o tempo está anotado. Ele mostra a recusa do cofre, o `diff` que entregou o plantio e o RTO medido.

Próxima: 14.1, LGPD para quem constrói. Gancho: o melhor dado para vazar é o que você nunca guardou; na próxima, o que a lei deixa guardar, e por quê.
