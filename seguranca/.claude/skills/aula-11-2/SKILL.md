---
name: aula-11-2
description: Aula 11.2, Endurecer uma VPS. O que o mundo vê (ss por dentro, nmap de fora), SSH só com chave e conferido, atualização que não cobre tudo, o firewall que o Docker atravessa, o que cada serviço escuta e por quê, e a medida antes e depois. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.2: Servidor: endurecer uma VPS

**Goal:** o aluno olha o próprio servidor como quem está do lado de fora (o que escuta, em que endereço, alcançável por quem), fecha o que não precisa estar aberto, deixa o SSH só com chave e sem root conferindo a configuração que vale de verdade, sabe por que uma porta publicada pelo Docker passa pelo ufw e como evitar, e prova o resultado medindo de novo, de fora.

Contexto para discorrer, do seu jeito: comece pelo dia em que a Vercel não basta. O cliente quer um n8n, ou um worker que roda vinte minutos, e ele aluga uma VPS: uma máquina Linux na internet, com um endereço só dela. Em minutos está no ar. O que ele talvez não perceba é que, junto com a máquina, recebeu de volta tudo o que a plataforma fazia calada: o sistema, o acesso remoto, o firewall, as atualizações.

"Mas ninguém conhece esse endereço." Ninguém precisa conhecer. Há robôs que batem em todos os endereços da internet, o tempo todo, porque são poucos bilhões e isso cabe em horas. E se ele tirou um certificado para `n8n.cliente.com.br`, o nome está num registro público (3.2).

O fio da aula é uma desconfiança saudável: **o que eu configurei não é o que está valendo, até eu medir de fora**. Ela aparece três vezes. No arquivo de SSH que você editou e foi ignorado. No firewall que nega tudo e deixa passar. E na medição do fim, que repete a do começo.

Fica para depois: o que vai dentro do contêiner (11.3), esconder o servidor atrás da borda (11.4), registro e alerta (13.1). Como o Docker monta as regras de rede é da Infraestrutura 3.4.

## Antes de começar

Pergunte se ele tem uma VPS e o que roda nela: esses serviços viram o exemplo da aula. Quatro ideias bastam:

- **Porta:** um número que diz com qual programa da máquina se fala. Uma porta só "existe" se há um programa **escutando** nela.
- **`127.0.0.1`** (0.2): o endereço com que a máquina fala consigo mesma. De fora ninguém chega nele.
- **Firewall:** uma lista de regras que decide que tráfego entra. O **ufw** é o jeito simples de escrever essas regras no Ubuntu.
- **Contêiner e `-p`:** um contêiner tem rede própria. `-p 5432:5432` liga uma porta da máquina a uma porta dele, e isso se chama **publicar**.

Só se varre o que é seu, e na VPS alugada depois de conferir as regras do provedor. Contra o IP vizinho, nunca (1.4). O laboratório usa uma VM nova, na máquina dele.

## Como explicar

### visto-de-fora

**Comece por:** "se eu te desse só o IP do seu servidor, o que eu descobriria em dez minutos, sem senha nenhuma?".

**A ideia:** há dois jeitos de olhar, e eles respondem a perguntas diferentes.

**Por dentro**, o comando `ss` lista os programas que estão escutando. O número da porta chama a atenção, mas a informação valiosa é o **endereço** ao lado. `127.0.0.1` quer dizer "só atendo quem já está na máquina". `0.0.0.0`, `[::]` ou `*` quer dizer "atendo por qualquer rede", e isso inclui a internet.

**Por fora**, de outra máquina, o `nmap` bate em cada porta e anota a reação:

- **aberta:** um programa atendeu;
- **fechada:** a máquina respondeu "não há ninguém aqui";
- **filtrada:** silêncio. Um firewall jogou a batida fora.

O `ss` mostra o que os programas pretendem. O `nmap` mostra o que o mundo consegue.

**Mostre:** a mesma máquina pelos dois lados. O ufw está ligado e libera só 22 e 80. Os dois `python3` são programas de mentira, postos ali para o exemplo. Saídas reais, encurtadas.

```
por dentro:  $ sudo ss -tlnp
0.0.0.0:22       sshd
0.0.0.0:5678     python3          ← um painel de teste
127.0.0.1:6379   python3          ← outro, só para a própria máquina
0.0.0.0:5432     docker-proxy     ← um Postgres em contêiner

por fora:  $ nmap -p 22,80,443,5432,5678,6379 <ip>
22/tcp   open      ssh
80/tcp   closed    http           ← liberada no firewall, mas ninguém escuta
443/tcp  filtered  https
5432/tcp open      postgresql     ← ué?
5678/tcp filtered  rrac           ← o programa quer atender; o firewall não deixa
6379/tcp filtered  redis
```

Percorra com ele porta por porta, menos a 5432: diga "guarde essa; ela é o terceiro marco".

**Onde confunde:** três coisas. O `nmap` sem opções testa só 1.000 portas TCP, escolhidas entre as mais comuns. Painel em porta alta é justo o que escapa; `nmap -p-` testa as 65.535. A palavra ao lado da porta (`rrac`, `redis`) é um palpite pelo número, não prova do que roda ali. E medir de dentro da própria máquina não vale: esse tráfego não passa pela porta da rua, e o ufw o deixa passar sempre.

**Se ele travar:** um prédio à noite. O `ss` é a lista de salas com gente trabalhando, que o porteiro tem. O `nmap` é alguém na calçada testando cada porta. Se a lista diz uma coisa e a calçada diz outra, quem manda é a calçada.

**Para ir mais fundo:** a varredura com `-p-` contra um firewall que descarta demora, porque cada porta é silêncio e o `nmap` insiste: contra a máquina acima, levou 1 min 45 s numa rede local. `ss -tulpn` inclui UDP; no `nmap`, UDP é outra varredura (`-sU`), mais lenta e menos certa. E o estado é como o `nmap` viu dali: de dentro da rede do provedor a mesma porta pode aparecer aberta. Conte aqui o caso real.

### ssh-e-sistema

**Comece por:** a pergunta de conceito do marco. Conte a história (senha desligada no fim do arquivo, serviço reiniciado, colega ainda entra com senha) e deixe ele investigar em voz alta.

**A ideia:** o **SSH** é a porta de administração: quem entra por ela manda na máquina. Duas decisões valem quase tudo.

**Chave em vez de senha.** Uma senha pode ser adivinhada, e há robôs tentando dia e noite em toda porta 22 que encontram. Uma chave SSH é um par: a metade secreta fica no seu computador, a pública no servidor, e ninguém adivinha a secreta. Com a senha desligada, o robô pode tentar para sempre.

**Sem login como root.** Você entra com um usuário seu e usa `sudo` quando precisa. Quem ataca passa a ter de saber também o nome do usuário, e fica registrado quem fez o quê.

Agora a armadilha, que resolve o mistério do começo. O `sshd`, o programa do servidor, usa o **primeiro** valor que encontra para cada opção. No Ubuntu, a linha que inclui a pasta `/etc/ssh/sshd_config.d/` fica no **topo** do arquivo principal. Então o que está na pasta é lido antes e vence. E muita imagem de provedor traz ali um arquivo que liga a senha, criado pelo `cloud-init`, o programa que prepara a máquina no primeiro boot.

**Mostre:** saídas reais de um Ubuntu 24.04.

```
/etc/ssh/sshd_config
   linha 12:   Include /etc/ssh/sshd_config.d/*.conf
                    └─ 50-cloud-init.conf:  PasswordAuthentication yes   ← lido primeiro: vale
   última:     PasswordAuthentication no                                 ← o seu: ignorado

$ sudo sshd -T | grep -i passwordauthentication
passwordauthentication yes
```

O `sshd -T` não lê arquivo para você; ele diz o que **está valendo**.

Antes do conserto, a ordem que evita perder o servidor. Muita VPS chega só com o `root`. Se você desligar a senha e o root sem ter por onde entrar, quem fica do lado de fora é você:

```
1. na VPS, como root:           adduser voce && usermod -aG sudo voce
2. no seu computador:           ssh-keygen -t ed25519            ← pule se já tem uma chave
3. no seu computador:           ssh-copy-id voce@<ip>            ← leva a metade pública, enquanto a senha ainda vale
4. numa janela nova:            ssh voce@<ip>                    ← tem de entrar sem pedir a senha do servidor
5. nessa mesma janela:          sudo whoami                      ← tem de responder root
6. só agora: desligar a senha e o root
```

No Windows, rode o passo 3 no Git Bash, porque o SSH do sistema não traz o `ssh-copy-id`. Se a VPS já nasceu sem aceitar senha, ele falha: entre como root e cole a linha do seu arquivo `.pub` em `/home/voce/.ssh/authorized_keys`, com a pasta e o arquivo pertencendo a `voce`.

O conserto do passo 6 é um arquivo que venha antes na ordem alfabética:

```
$ cat /etc/ssh/sshd_config.d/10-endurecer.conf
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no

$ sudo sshd -t && sudo systemctl restart ssh      ← -t confere a escrita antes de reiniciar
$ sudo sshd -T | grep -Ei 'passwordauth|kbdinter|permitroot'
permitrootlogin no
passwordauthentication no
kbdinteractiveauthentication no
```

A segunda linha do arquivo fecha o outro caminho por onde uma senha entra, um diálogo de perguntas e respostas. O Ubuntu já o traz desligado; outros sistemas, não. E a regra de ouro, mesmo com tudo testado: só feche a sessão atual depois de **entrar por uma segunda**.

Falta o sistema. No Ubuntu, um programa chamado `unattended-upgrades` já vem ligado e instala as correções de segurança todo dia. Ótimo, e engana, porque há três coisas que ele não faz (se o relógio apertar, conte a tabela em uma frase):

| O que fica de fora | Por quê | O que você faz |
|---|---|---|
| reiniciar a máquina | vem desligado | se existe `/var/run/reboot-required`, há correção instalada e não aplicada: agende a janela |
| pacotes de repositório de terceiros, como o do próprio Docker | só olha as origens da lista dele | acrescenta a origem ou atualiza à mão |
| o que está dentro dos contêineres | a imagem é uma foto | reconstrói a imagem e sobe de novo (11.3) |

**Onde confunde:** achar que mudar a porta do SSH protege. Diminui o barulho no log, e só: `nmap -p-` acha a nova. O mesmo vale para **fail2ban** e **CrowdSec**, que bloqueiam por um tempo o IP que erra demais. Com a senha desligada, eles cortam ruído. A tranca é a chave.

**Se ele travar:** dois bilhetes na geladeira sobre o mesmo assunto, e a regra da casa é obedecer ao de cima. Você colou o seu embaixo. Não adianta escrever com letra maior; tem de colar mais alto.

**Para ir mais fundo:**
- Cada serviço roda com usuário próprio, sem root. E estar no grupo `docker` equivale a ser root, porque o grupo comanda o Docker (11.3).
- Painel recém-instalado com usuário e senha de fábrica: troque ou apague a conta **antes** de a porta abrir.

### firewall-docker

**Comece por:** ligar o firewall, que a pergunta supõe ligado. A regra é negar tudo que entra e abrir só o que tem dono:

```
sudo ufw default deny incoming
sudo ufw allow OpenSSH        # ANTES de ligar: sem esta linha, você se tranca do lado de fora
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Se você tem IP fixo ou uma VPN, aperte o SSH: no lugar da linha do OpenSSH, `sudo ufw allow from <seu-ip> to any port 22 proto tcp`. Só o seu endereço chega à porta 22. Com internet de casa, cujo IP costuma mudar, essa regra um dia tranca você do lado de fora; aí fique com a primeira, e a chave segura a porta.

Agora a pergunta de previsão do marco. Com esse ufw no ar, você sobe um Postgres com `-p 5432:5432`. Peça as duas previsões, a do `nmap` e a do `ufw status`, antes de qualquer explicação. Depois mostre: era a linha estranha do primeiro marco.

**A ideia:** o ufw vigia uma porta do prédio: a do tráfego que **termina** nesta máquina. Só que o pacote para o contêiner não termina nela. Assim que ele chega, antes de o ufw olhar, o Docker troca o destino: "não é para a máquina, é para o contêiner lá atrás". A partir daí ele é um pacote **de passagem**, que segue por outro corredor, onde quem escreveu a regra foi o próprio Docker. E a regra diz "pode passar".

Ninguém desobedeceu ao ufw. Ninguém perguntou a ele.

**Mostre:**

```
pacote para IP:22     ─────────────────────────► [ufw confere] ─► sshd
pacote para IP:5678   ─────────────────────────► [ufw confere] ✕
pacote para IP:5432   ─► Docker troca o destino ─► corredor do Docker ─► contêiner
                                                   (o ufw nunca viu)

$ sudo ufw status                      $ nmap -p 22,5432 <ip>
OpenSSH    ALLOW    Anywhere           22/tcp    open   ssh
80/tcp     ALLOW    Anywhere           5432/tcp  open   postgresql
```

Nada no `ufw status` avisa. Só a medição de fora conta a verdade.

Os consertos, do melhor para o remendo:

1. **Não publique.** Se quem usa o banco é outro contêiner, os dois na mesma rede do Docker se falam pelo nome (`banco:5432`), sem `-p` nenhum. Publicar serve para quem está *fora* do Docker.
2. **Publique só para a própria máquina:** `-p 127.0.0.1:5432:5432`. Um programa da VPS alcança; a internet, não. Repetindo a medição: `5432/tcp filtered`.
3. **Para o que é web,** deixe um **proxy reverso** na frente: um programa (Caddy, nginx) que atende na 443, cuida do HTTPS e repassa para `127.0.0.1`. Se o próprio proxy roda em contêiner, as portas 80 e 443 dele também passam pelo ufw sem perguntar. Aqui não faz mal: são as que você quer abertas.
4. **Em volta de tudo,** o firewall do provedor, que fica fora da máquina e que o Docker não alcança.

**Onde confunde:** a reação natural é escrever `ufw deny 5432`. Não muda nada: a regra geral já negava, e o pacote não passa por ali. O outro engano é pôr o banco para escutar em `127.0.0.1` **dentro do contêiner**. Cada contêiner tem o seu próprio `127.0.0.1`; assim nem os outros contêineres chegam a ele.

**Se ele travar:** um prédio com portaria e, ao lado, uma garagem com elevador direto para as salas. O porteiro tem ordem de barrar todo mundo e cumpre. Quem publica uma porta no Docker entra pela garagem. Não se resolve dando outra ordem ao porteiro; resolve-se fechando a garagem.

**Para ir mais fundo:**
- Em nomes: a troca de destino é feita na tabela `nat`, e o ufw cuida das cadeias `INPUT` e `OUTPUT`. O ufw até informa "deny (routed)", negar o que está de passagem, e o contêiner continua aberto, porque as regras do Docker são consultadas antes.
- Se precisar filtrar uma porta publicada por IP de origem, o lugar é a cadeia `DOCKER-USER`, que o Docker consulta primeiro e não apaga.
- Use Docker 28 ou mais novo. Nas versões anteriores, uma máquina ligada à mesma rede física alcançava portas publicadas em `127.0.0.1`.
- Sem endereço, o `-p` publica também em IPv6 (`[::]`). Ao medir, lembre do endereço IPv6 da máquina (`nmap -6`).

### servicos

**Comece por:** "para cada porta aberta, me diga o nome de quem precisa dela". Porta sem dono é porta para fechar.

**A ideia:** a decisão cabe em três perguntas, sempre na mesma ordem. **Quem precisa alcançar?** **Em que endereço, então, escuta?** **O que fica na frente?** Quase todo serviço cai em um de três grupos:

- **O mundo precisa:** o site, e os webhooks e formulários do n8n, que existem para receber de fora. Ficam públicos, atrás do proxy, com HTTPS.
- **Só você e o time precisam:** painéis, como o **editor** do n8n (7.5) ou o Portainer, que administra contêineres pelo navegador. Ficam atrás de VPN ou de túnel com login.
- **Só outros programas precisam:** banco, Redis (memória rápida que guarda filas e contadores), fila. Nunca na internet, nem com senha forte. A senha protege do palpite; não protege da próxima falha do próprio banco, que pode nem chegar a pedir senha.

Duas palavras do segundo grupo. **VPN** é uma rede privada por cima da internet: só os aparelhos que você cadastrou se enxergam, como se estivessem na mesma sala. **Túnel** é levar uma porta de um lugar a outro por dentro de uma conexão já protegida. O mais simples você já tem, porque é o próprio SSH:

```
ssh -L 5678:127.0.0.1:5678 voce@<ip>      # no seu computador; deixe a janela aberta
```

Leia assim: a porta 5678 **do meu computador** passa a dar na `127.0.0.1:5678` **da VPS**. Abra `http://localhost:5678` no navegador e aparece o editor do n8n. Quem não entra por SSH não chega a ele: a chave é o login.

Um **Cloudflare Tunnel** tem o mesmo nome e outro efeito: dá ao painel um endereço público. Por isso precisa de uma política de acesso, que diz quem entra.

**Mostre:** o compose de uma VPS de cliente, antes e depois. Está encurtado: só imagem e portas.

```yaml
# antes: tudo publicado "porque um precisa do outro"
services:
  site:   { image: site-do-cliente:1.4, ports: ["80:3000"] }
  n8n:    { image: n8nio/n8n:3.5.7,     ports: ["5678:5678"] }
  redis:  { image: redis:8,             ports: ["6379:6379"] }
  banco:  { image: postgres:17,         ports: ["5432:5432"] }
```

```yaml
# depois
services:
  proxy:  { image: caddy:2, ports: ["80:80", "443:443"] }                 # o único público: repassa ao site e, do n8n, só /webhook/* e /form/* (7.5)
  site:   { image: site-do-cliente:1.4 }                                  # o proxy chega pelo nome: site:3000
  n8n:    { image: n8nio/n8n:3.5.7, ports: ["127.0.0.1:5678:5678"] }      # a porta é só para o editor, por túnel ou VPN; o proxy chega por n8n:5678
  redis:  { image: redis:8 }                                              # sem ports: só os vizinhos alcançam
  banco:  { image: postgres:17 }                                          # idem
```

De quatro portas para o mundo, sobraram as duas do proxy. Entre os contêineres nada parou de funcionar, porque os do mesmo compose já estavam na mesma rede. O que vem de fora para o n8n, como o aviso de pagamento, continua chegando, mas só pelos dois caminhos que o proxy repassa. O editor sumiu da internet.

**Onde confunde:** "pus um Cloudflare Tunnel, está protegido". **Túnel não é login.** Ele não abre porta no servidor, e isso engana: sem a política de acesso, qualquer pessoa com o endereço abre o painel. A própria doc manda criar a política antes do túnel. E "troquei para a porta 46379": a varredura completa passa por ela.

**Se ele travar:** a planta de um restaurante. O salão é para todos. O escritório, só para quem tem crachá. A cozinha, só para quem trabalha lá, e ela não precisa de porta para a rua para mandar comida ao salão.

**Para ir mais fundo:** a conversa *entre* serviços também merece decisão. Ou ela usa TLS com certificado que o cliente confere, como o `verify-full` da 3.2, ou corre numa rede privada que só os dois alcançam. As duas servem; o que não serve é não ter decidido. Escreva qual foi e por quê. Uma rede privada no estilo Tailscale resolve dois problemas de uma vez: até o SSH pode deixar de existir para a internet.

### medir-de-novo

**Comece por:** "você mudou quinze coisas. Como sabe que alguma funcionou?".

**A ideia:** repita as mesmas medições do começo, do mesmo lugar e com os mesmos comandos, e ponha lado a lado. Isso faz duas coisas que "configurei tudo" não faz: pega a mudança que não pegou, e pega a que quebrou algo. Uma medida sem a de antes não prova melhora; é só um número.

Às duas medidas que ele já conhece, `ss` e `nmap`, juntam-se duas. O **ssh-audit** pergunta ao servidor, de fora, que algoritmos de criptografia o SSH dele aceita, e marca os fracos (3.1). O **Lynis** roda dentro da máquina, faz centenas de testes e dá uma nota de 0 a 100, com uma lista de sugestões. Nota é termômetro, não objetivo: cada sugestão é aceita ou recusada com motivo escrito.

**Mostre:** o modelo da tabela, com o que a aula já mediu.

| Medida | De onde | Antes | Depois |
|---|---|---|---|
| portas abertas (`nmap -p-`) | de fora | 22, 5432 | 22 |
| senha no SSH (`sshd -T`) | de dentro | `yes` | `no` |
| entrar com senha | de fora | pede a senha | `Permission denied (publickey)` |
| algoritmos (`ssh-audit`) | de fora | várias linhas `[fail]` | nenhuma |
| índice do Lynis | de dentro | anote | maior, com as recusas explicadas |

A terceira linha é a melhor do conjunto: não confere a configuração, **tenta o ataque**.

**Onde confunde:** tratar a medição como formatura. O servidor muda: alguém sobe um contêiner com `-p` na terça, e na quarta a tabela está velha. Guarde os comandos e repita todo mês e depois de cada serviço novo.

**Se ele travar:** é o antes e depois de um exame de sangue. O remédio na gaveta não conta; o que conta é o segundo exame, no mesmo laboratório.

**Para ir mais fundo:**
- Num Ubuntu 24.04 de fábrica, o ssh-audit reprova alguns algoritmos, e traz o conserto pronto para cada versão do sistema.
- O projeto **dev-sec** é uma lista de endurecimento já decidida por quem faz isso há anos; leia como conferência, não como script.
- O `nmap` grava o resultado com `-oN arquivo`, e o projeto traz o `ndiff`, que compara duas varreduras salvas em XML (`-oX`). Com uma tarefa agendada em outra máquina sua, porta nova vira aviso.

## Marcos

`node .claude/scripts/trilha.js milestone 11.2 <id>`:

- `visto-de-fora`: ele lê o endereço de escuta no `ss`, distingue aberta, fechada e filtrada no `nmap` e sabe o que cada ferramenta não vê.
- `ssh-e-sistema`: ele desliga senha e root, confere o valor efetivo e sabe o que a atualização automática não cobre. *Conceito:* você pôs `PasswordAuthentication no` no fim do `/etc/ssh/sshd_config`, reiniciou o serviço, e um colega continua entrando com senha. O que aconteceu, e que comando mostraria a verdade? Caça quem confia no arquivo que editou em vez da configuração efetiva.
- `firewall-docker`: ele explica a porta que fura o ufw e as saídas. *Previsão, antes:* o ufw nega tudo menos 22, 80 e 443; você sobe um Postgres com `-p 5432:5432`. O que o `nmap` de fora mostra na 5432, e o que o `ufw status` mostra? Caça quem acha que uma regra de negar por padrão vale para tudo que entra.
- `servicos`: ele justifica cada porta aberta, ou fecha. *Aplicação:* uma VPS de cliente tem n8n na 5678, Postgres na 5432, um Redis e o site. Para cada um: quem precisa alcançar, em que endereço escuta e o que fica na frente? Faça a pergunta antes de mostrar o compose corrigido. Caça quem resolve trocando a porta ou só com senha.
- `medir-de-novo`: ele repete as quatro medições (`ss`, `nmap`, ssh-audit e Lynis) e compara com as de antes.

## Caso real

DeepSeek (janeiro de 2025). Conte em `visto-de-fora`. A empresa estava em todos os jornais, e a equipe da Wiz resolveu olhar o que dela dava para ver de fora. Listou cerca de 30 subdomínios públicos; quase todos eram o que se espera, o chat, a documentação, a página de status. Aí olhou além das portas 80 e 443. Em dois endereços havia as portas 8123 e 9000 abertas.

Era um ClickHouse, um banco de dados, **sem senha nenhuma**. Ele aceitava SQL pelo navegador. Um `SHOW TABLES` bastou para achar uma tabela com mais de um milhão de linhas de log: histórico de conversas em texto puro, chaves de API e detalhes do backend, com controle total do banco. A Wiz avisou, e a empresa fechou logo. Não houve técnica avançada: foi a varredura que você acabou de ver, feita por outra pessoa. Um `nmap -p-` contra si mesmo teria achado antes.

## Laboratório

Na oficina, outra janela. Opcional, recomendado (★), cerca de duas horas. Só precisa do Docker Desktop e da caixa da 0.2. O alvo é a **`vps`**, um servidor descartável que o kit cria dentro da caixa, nunca a própria caixa. O roteiro completo está no `material.md`, com o resultado esperado e a saída para cada tropeço; o resumo:

1. **Antes.** `lab-11-2/vps.sh subir` e `lab-11-2/vps.sh entrar`. Lynis e `ss -tulpn` dentro da `vps`; `nmap -p-` e ssh-audit de fora dela, na caixa. *Esperado:* no `nmap`, só a 22 aberta, e o ssh-audit com linhas `[fail]`. O `ss` mostra também a 53 em `127.0.0.53`, do resolvedor de nomes, que de fora não existe.
2. **Endurecer.** Usuário com `sudo` e chave testados primeiro; depois SSH só com chave e sem root, conferido com `sshd -T`; ufw negando por padrão; `unattended-upgrades` conferido; fail2ban. Sempre com uma segunda sessão aberta. *Se ficar trancado do lado de fora:* `lab-11-2/vps.sh entrar` não passa pelo SSH e sempre abre; e `lab-11-2/vps.sh de-novo` devolve a máquina crua.
3. **Furar.** Postgres com `-p 5432:5432`: mostre o `ufw status` sem a 5432 e o `nmap` com ela **open**. Corrija para `127.0.0.1:5432:5432` e meça outra vez. *Esperado:* `filtered`.
4. **Depois.** As mesmas medições, lado a lado, e `./oficina conferir 11.2`. *Esperado:* `11.2: passa`.

Passa se o índice do Lynis sobe, o ssh-audit não aponta nenhuma falha (avisos podem ficar, com motivo), o `nmap` mostra só 22 e o que ele decidiu abrir em 80/443, e a 5432 aparece aberta numa medição e some na seguinte.

Quem não puder rodar faz em sala a versão de leitura: com as saídas deste texto, diz o que está errado em cada porta e escreve o conserto.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O endereço em que o programa escuta importa mais do que o número da porta.
- Arquivo editado não é configuração valendo: `sshd -T` por dentro, `nmap` por fora.
- Porta publicada pelo Docker não pergunta ao ufw. Ou não publico, ou publico em `127.0.0.1`.
- Banco e painel nunca ficam na internet; túnel sem login é a internet.
- No meu servidor, as portas abertas hoje são ___, e quem precisa de cada uma é ___.

Onde isso entra: no próximo servidor de cliente, a primeira coisa que ele guarda é a medição de antes, e a última é a de depois.

Próxima: 11.3, Contêineres e imagens. Gancho: hoje ele fechou a porta do contêiner; amanhã abre a imagem e acha lá dentro um segredo que tinha certeza de ter apagado.
