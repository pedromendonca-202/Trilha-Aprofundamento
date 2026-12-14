---
name: aula-11-2
description: Aula 11.2, Endurecer uma VPS. O que o mundo vê (ss por dentro, nmap de fora), SSH só com chave e conferido, atualização que não cobre tudo, o firewall que o Docker atravessa, o que cada serviço escuta e por quê, e a medida antes e depois. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.2: Servidor: endurecer uma VPS

**Goal:** o aluno olha o próprio servidor como quem está do lado de fora (o que escuta, em que endereço, alcançável por quem), fecha o que não precisa estar aberto, deixa o SSH só com chave e sem root conferindo a configuração que vale de verdade, sabe por que uma porta publicada pelo Docker passa pelo ufw e como evitar, e prova o resultado medindo de novo, de fora.

Contexto para discorrer, do seu jeito: quem sai da Vercel para uma VPS (para o n8n ou um worker) recebe de volta tudo que a plataforma fazia calada: sistema, SSH, firewall, atualização. E IP público não fica esquecido: robôs varrem a internet o tempo todo, e subdomínio com certificado aparece nos logs de CT (3.2).

O que o mundo vê. Duas medidas que se completam. Por dentro, `sudo ss -tulpn` lista quem escuta, em que porta e, o mais importante, em que endereço: `127.0.0.1` só a própria máquina alcança; `0.0.0.0`, `[::]` e `*` são todas as interfaces. Por fora, `nmap`, de outra máquina: porta **aberta** tem programa respondendo, **fechada** respondeu que não há nada, **filtrada** não respondeu (um firewall descartou). O nmap sem opção testa só 1.000 portas TCP; `-p-` testa as 65.535, e painel em porta alta é justamente o que a varredura curta não mostra. O `ss` diz a intenção; o `nmap`, o resultado. Só o segundo vê o firewall do provedor e a armadilha do Docker, logo abaixo.

SSH. Senha em porta 22 pública é testada por robô dia e noite; chave não se adivinha. `PasswordAuthentication no`, `KbdInteractiveAuthentication no` (o outro caminho pelo qual a senha entra, e que muita gente esquece), `PermitRootLogin no`, login com usuário próprio e `sudo`. A armadilha: o `sshd` usa o **primeiro** valor que lê, e o Ubuntu inclui os arquivos de `/etc/ssh/sshd_config.d/` no topo, em ordem alfabética. Imagem de provedor costuma trazer ali um arquivo do cloud-init que religa a senha, e o seu `no` no arquivo principal não vale nada. Escreva em `sshd_config.d/10-endurecer.conf`, teste a sintaxe com `sudo sshd -t`, confira o valor efetivo com `sudo sshd -T | grep -i passwordauthentication` e só feche a sessão atual depois de entrar por uma segunda. O ssh-audit olha outra coisa, os algoritmos oferecidos, e aponta os fracos (a 3.1 explicou por quê). fail2ban e CrowdSec bloqueiam o IP que erra demais: com senha desligada, cortam ruído; não são a tranca.

Sistema. No Ubuntu, o `unattended-upgrades` já vem ligado e aplica correção de segurança todo dia. O que ele não faz: reiniciar (kernel novo só vale depois do reboot; veja `/var/run/reboot-required` ou agende a janela), atualizar pacote de repositório de terceiro, como o do próprio Docker, e trocar a imagem dos seus contêineres, que só muda quando você reconstrói e sobe de novo. Serviço roda com usuário próprio, sem root. Estar no grupo `docker` é ser root (11.3). Conta padrão de painel some antes de a porta abrir. Lynis dá uma nota e uma lista; o dev-sec hardening é a lista comentada de quem já fez. Nota é termômetro: cada sugestão é aceita ou recusada com motivo.

Firewall, e a porta que o atravessa. `ufw default deny incoming`, libera 22 (melhor só do seu IP ou da sua rede privada), 80 e 443; libere o SSH **antes** de ligar. Agora a surpresa: `docker run -p 5432:5432` publica em todas as interfaces e o ufw não barra, embora `ufw status` não mostre a porta. O Docker desvia o pacote na tabela `nat`, e ele segue para o contêiner sem passar pelas cadeias que o ufw controla. (O mecanismo é da Infraestrutura 3.4.) O que fazer, do melhor para o remendo: não publicar (contêineres na mesma rede Docker se falam pelo nome, sem `-p`); publicar em `127.0.0.1:5432:5432` e pôr um proxy reverso na frente do que for HTTP; manter o Docker na versão 28 ou mais nova, porque nas anteriores um vizinho da mesma rede alcançava porta publicada em localhost; filtrar na cadeia `DOCKER-USER`. O firewall do provedor é a segunda camada, que o Docker não alcança.

Painel e banco. Banco nunca escuta na internet, nem com senha forte: a próxima falha do banco não pede senha. Painel (n8n da 7.5, Portainer) fica atrás de VPN ou túnel. Túnel não é login: um Cloudflare Tunnel sem política de acesso publica o painel para o mundo. Entre serviços da mesma rede, TLS com certificado que o cliente confere (o `verify-full` da 3.2) ou rede privada que só eles alcançam, por decisão escrita.

Sala e oficina. A 1.2 (menor privilégio), a 3.2 (CT, `verify-full`) e a 7.5 (n8n exposto) já foram dadas: referencie. Esta é a aula dona do endurecimento de VPS. Fica para depois: a imagem e os privilégios do contêiner (11.3), esconder a origem atrás da borda (11.4), log e alerta (13.1).

## Antes de começar

Pergunte se ele tem uma VPS: os serviços dela viram o exemplo da aula. `nmap` só contra o que é dele, conferindo antes as regras do provedor; contra o IP vizinho, nunca (1.4). O laboratório usa uma VM nova.

## Marcos

`node .claude/scripts/trilha.js milestone 11.2 <id>`:

- `visto-de-fora`: ele lê o endereço de escuta no `ss`, distingue aberta, fechada e filtrada no `nmap` e sabe o que cada ferramenta não vê.
- `ssh-e-sistema`: ele desliga senha e root, confere o valor efetivo e sabe o que a atualização automática não cobre. *Conceito:* você pôs `PasswordAuthentication no` no fim do `/etc/ssh/sshd_config`, reiniciou o serviço, e um colega continua entrando com senha. O que aconteceu, e que comando mostraria a verdade? Caça quem confia no arquivo que editou em vez da configuração efetiva.
- `firewall-docker`: ele explica a porta que fura o ufw e as saídas. *Previsão, antes:* o ufw nega tudo menos 22, 80 e 443; você sobe um Postgres com `-p 5432:5432`. O que o `nmap` de fora mostra na 5432, e o que o `ufw status` mostra? Caça quem acha que uma regra de negar por padrão vale para tudo que entra.
- `servicos`: ele justifica cada porta aberta, ou fecha. *Aplicação:* uma VPS de cliente tem n8n na 5678, Postgres na 5432, um Redis e o site. Para cada um: quem precisa alcançar, em que endereço escuta e o que fica na frente? Caça quem resolve trocando a porta ou só com senha.
- `medir-de-novo`: ele repete as quatro medições e compara com as de antes.

## Caso real

DeepSeek (janeiro de 2025). Mapeando os cerca de 30 subdomínios públicos da empresa, a Wiz olhou além das portas 80 e 443 e, em minutos, achou dois servidores com as portas 8123 e 9000 abertas: um ClickHouse sem autenticação nenhuma, que aceitava SQL pelo navegador. Lá dentro, mais de um milhão de linhas de log com histórico de conversas em texto puro, chaves de API e detalhes do backend, com controle total do banco. A empresa fechou logo depois do aviso. Lição: um `nmap -p-` contra si mesmo teria achado antes.

## Laboratório

Na oficina, outra janela. É ★. O alvo é uma **segunda** VM, descartável, nunca a própria oficina: `multipass launch 24.04 --name vps --cpus 2 --memory 2G --disk 10G`, no host. Roteiro no `material.md`; o resumo:

1. Antes: Lynis e `ss -tulpn` dentro da `vps`; `nmap -p-` e ssh-audit de fora dela (da VM `oficina` ou do host). Guarde as quatro saídas.
2. SSH só com chave e sem root, conferido com `sshd -T`; ufw negando por padrão; `unattended-upgrades` conferido; fail2ban. Sempre com uma segunda sessão aberta.
3. Postgres com `-p 5432:5432`: mostre `ufw status` sem a 5432 e o `nmap` com ela **aberta**. Corrija para `127.0.0.1:5432:5432` e meça outra vez.
4. Depois: as mesmas quatro medições, lado a lado.

Passa se o índice do Lynis sobe, o ssh-audit não aponta nenhuma falha (avisos podem ficar, com motivo), o `nmap` mostra só 22 e o que ele decidiu abrir em 80/443, e a 5432 aparece aberta numa medição e some na seguinte.

Próxima: 11.3, Contêineres e imagens.
