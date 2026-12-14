# Referências, aula 11.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Todas as URLs foram conferidas em 13/12/2026. A Infraestrutura 3.4 explica como o Docker monta as regras de rede; aqui basta saber que elas vêm antes das do ufw e medir de fora.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `visto-de-fora`**

- **Nmap, *Port Scanning Basics*** — Nmap Reference Guide · ~4 min de leitura
  https://nmap.org/book/man-port-scanning-basics.html
  Os seis estados de porta na fonte, as 1.000 portas do padrão, e o aviso que a aula usa: o estado é como o nmap vê a porta dali, não uma propriedade dela.

**marco `ssh-e-sistema`**

- **Ubuntu, *OpenSSH server*** — Ubuntu Server documentation · ~8 min de leitura
  https://documentation.ubuntu.com/server/how-to/security/openssh-server/
  O quadro "Important" explica a armadilha: o `Include` fica no topo do `sshd_config` e o OpenSSH usa o primeiro valor, então o arquivo da pasta `sshd_config.d/` vence o principal.

- **OpenBSD, *sshd_config(5)*** — manual do OpenSSH · consulta
  https://man.openbsd.org/sshd_config
  A referência de cada diretiva citada, com o padrão dela. Abra para conferir, não para ler inteira.

- **jtesta/ssh-audit** — GitHub, licença MIT · ~4 min no README
  https://github.com/jtesta/ssh-audit
  A ferramenta do laboratório, sucessora mantida do projeto original: lista os algoritmos que o servidor oferece e marca os fracos.

- **Positron Security, *SSH Hardening Guides*** — ssh-audit.com · ~3 min por sistema
  https://www.ssh-audit.com/hardening_guides.html
  O conserto pronto por versão de sistema, dos mesmos autores. Copie para a VM e leia cada linha antes de aplicar.

- **Ubuntu, *Automatic updates*** — Ubuntu Server documentation · ~5 min de leitura
  https://documentation.ubuntu.com/server/how-to/software/automatic-updates/
  O `unattended-upgrades` vem instalado e ligado; a página mostra onde se escolhe de quais origens ele atualiza e se ele reinicia.

- **fail2ban/fail2ban** — GitHub, licença GPL-2.0 · ~2 min no README
  https://github.com/fail2ban/fail2ban
  Leia o aviso do próprio projeto: ele reduz tentativas erradas, não conserta autenticação fraca.

- **Docker, *Linux post-installation steps*** — Docker Docs · 2 min (o aviso)
  https://docs.docker.com/engine/install/linux-postinstall/
  A fonte da frase "estar no grupo `docker` é ser root".

- **CISOfy/lynis** — GitHub, licença GPL-3.0 · ~3 min no README
  https://github.com/CISOfy/lynis
  A auditoria do antes e depois; roda dentro da máquina e não manda nada para fora.

- **dev-sec/ansible-collection-hardening** — GitHub, licença Apache-2.0 · ~5 min
  https://github.com/dev-sec/ansible-collection-hardening
  Sirva como lista de conferência comentada, não como script para rodar às cegas.

**marco `firewall-docker`**

- **Docker, *Packet filtering and firewalls*, seção "Docker and ufw"** — Docker Docs · 1 min (a seção)
  https://docs.docker.com/engine/network/packet-filtering-firewalls/
  As três frases que provam a previsão: o tráfego do contêiner é desviado na tabela `nat`, antes das cadeias do ufw, e a sua configuração de firewall é ignorada.

- **Docker, *Port publishing and mapping*** — Docker Docs · ~4 min nas seções "Publishing ports"
  https://docs.docker.com/engine/network/port-publishing/
  O quadro "publishing container ports is insecure by default", o `127.0.0.1` como saída, e o aviso sobre versões anteriores à 28.0.0.

- **OWASP, *Docker Security Cheat Sheet*, regra 5a** — OWASP Cheat Sheet Series · ~3 min (a regra)
  https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
  O mesmo problema com as opções de conserto em ordem. O resto da folha é da 11.3.

**marco `servicos`**

- **Cloudflare, *Publish a self-hosted application to the Internet*** — Cloudflare One Docs · ~5 min de leitura
  https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/
  A política de acesso que falta a quem só criou o túnel: quem pode abrir o painel, decidido antes de o pedido chegar à máquina.

- **Tailscale, *Use ufw to lock down an Ubuntu server*** — Tailscale Docs · ~5 min de leitura
  https://tailscale.com/docs/how-to/secure-ubuntu-server-with-ufw
  A alternativa por rede privada: o SSH deixa de existir para a internet.

**Caso real**

- **Gal Nagli (Wiz Research), *Wiz Research Uncovers Exposed DeepSeek Database Leaking Sensitive Information, Including Chat History*** — Wiz Blog, 29/01/2025 · ~6 min de leitura
  https://www.wiz.io/blog/wiz-research-uncovers-exposed-deepseek-database-leak
  Da lista de subdomínios às portas 8123 e 9000, com as capturas: nenhum passo exige mais do que o aluno já sabe.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `ssh-e-sistema`**

- **David Malan, *CS50 Cybersecurity, Lecture 2: Securing Systems*, capítulo "SSH"** — YouTube, canal CS50, 01/10/2023 · trecho de 2 min 37 s, de 41:11 a 43:48
  https://www.youtube.com/watch?v=9phdZjF8qOk&t=2471s&hl=en&persist_hl=1
  Para quem nunca entrou num servidor por linha de comando: o que é o SSH e para que serve, antes de falar em endurecer. Corte em 43:48; quem quiser portas segue até 51:33.

**fechamento**

- **The Lazy SysAdmin, *6 SSH Security Settings You Should Change!*** — YouTube, 12/11/2026 · 13 min 27 s
  https://www.youtube.com/watch?v=NFhZpMI90ng&hl=en&persist_hl=1
  O passo a passo do bloco de SSH do laboratório, com chave, senha, root, firewall, fail2ban e o teste sem se trancar do lado de fora (capítulo em 11:09).

O vídeo inclui trocar a porta padrão. Diga o que a aula diz: isso diminui o ruído do robô e não fecha nada, porque `nmap -p-` acha a porta nova.
