---
name: aula-0-2
description: Aula 0.2, a oficina como uma caixa sem as credenciais do aluno, com VM descartável, alvo em rede Docker interna, navegador de laboratório e o agente contido desde o primeiro dia. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.2: A oficina: uma caixa sem as suas credenciais

**Goal:** o aluno entende por que `127.0.0.1` não isola nada do que a trilha vai rodar, monta a oficina numa VM descartável sem nenhum token de produção, com o alvo numa rede Docker interna, aberto só no navegador de laboratório e com o agente contido, e prova cada isolamento com um teste que poderia ter falhado.

Contexto para discorrer, do seu jeito: abra pela pergunta que guia a aula: quando a execução de código acontecer, e ela vai acontecer de propósito, onde ela cai e o que tem lá? A trilha roda alvos com execução remota de código (vulnerable-node, WebGoat, MCP vulnerável) e clona repositórios de terceiros com um agente que roda comandos. Código alheio com o usuário dele alcança o `.env` de cada cliente, `~/.ssh` e os tokens das CLIs. `127.0.0.1` só impede outra máquina de conectar, não o navegador dele: qualquer página aberta no navegador do dia a dia manda requisição para `localhost`. Um formulário ou um `fetch` sem leitura chega e o efeito acontece (CSRF local). Um alvo com injeção de comando exposto assim vira execução disparada por um site qualquer. Para ler a resposta, o atacante usa DNS rebinding: o domínio dele passa a apontar para 127.0.0.1 e a página segue sendo a mesma origem; conferir `Host` quebra o truque, e alvo vulnerável não confere. O Chrome 142 passou a pedir permissão para site público alcançar a rede local e o loopback (Local Network Access). Ajuda, mas só no Chrome, só para página pública, e até alguém clicar em "Permitir". E cookie não isola por porta (RFC 6265, 8.5): um XSS em `localhost:3000` lê os cookies do app dele em `localhost:5173`. Não dá para deixar o alvo inalcançável; dá para a exploração cair numa caixa sem nada para levar.

A caixa recomendada é uma VM Ubuntu no Multipass: kernel próprio, nada do host dentro além do que ele puser, snapshot para voltar. Duas armadilhas. A instância `primary`, criada por `multipass shell` sem nome, monta o home dele automaticamente. E o disco padrão de 5 GB não comporta a trilha. O devcontainer é mais leve, mas "não montei o home" não basta, por três motivos. A extensão Dev Containers reaproveita o credential helper do git e repassa o agente SSH, então `ls ~/.ssh` vazio não prova nada. Para rodar alvos em Docker lá dentro, ou se monta o socket do Docker, e quem controla o daemon tem privilégio de root, ou se usa contêiner privilegiado. E a pasta montada é um canal de escrita de volta ao host. O que entra na caixa: Docker, Node.js LTS, Git, Supabase CLI e o Claude Code com a conta do Claude, a única credencial que entra de propósito (caixa suspeita: sair da conta e descartar a VM). O que nunca entra: token do GitHub com escrita, token da Vercel, chave do Supabase de produção, credencial de nuvem, `~/.ssh` do host, `.env` de cliente, dado real. O que o agente lê vai para o provedor do modelo, com ou sem sandbox. Dentro da caixa, conte com root: o grupo `docker` é root, e tudo bem, porque a fronteira é a VM. Ela também não precisa se esconder (o OtterCookie, do caso real, verifica se está numa VM). Precisa só não ter nada para levar.

Rede: `docker network create --internal lab` cria uma rede sem rota para fora; os contêineres dela falam entre si pelo nome. Duas sutilezas da documentação: o contêiner ainda alcança o IP do gateway, portanto qualquer serviço da VM escutando em `0.0.0.0`; e a VM alcança o contêiner direto. Para abrir o alvo no navegador sem dar saída a ele, um proxy reverso (a `borda`) fica nas duas redes e publica a porta, e o alvo fica só em `lab`. Publicar sem endereço (`-p 3000:80`) abre em todas as interfaces, e o Docker desvia esse tráfego antes das regras do ufw: firewall ligado não protege porta publicada. Na VM, ele publica no IP da VM, numa rede privada entre host e VM que, no padrão do Multipass, a LAN não alcança; quem criou a VM com rede em ponte (`--bridged` ou `--network`) perde isso. Fora de VM, `127.0.0.1` explícito.

Navegador: o do Burp já vem pronto para o proxy e para HTTPS sem a CA do Burp no sistema, onde ela faria o computador inteiro confiar no que aquela chave assinar. E o histórico do Burp guarda cada cookie: o navegador do dia a dia passando por ele põe as sessões dos clientes num arquivo. Agente: as regras vão no `~/.claude/settings.json` da VM, que vale em toda pasta da caixa, e um deny do usuário vence um allow de projeto. Três limites para dizer já. A regra casa texto, e `git -C . push` passa por `Bash(git push *)`. O sandbox só cerca comandos de shell (a ferramenta Read e os hooks ficam fora). E `docker` não roda no sandbox, então todo pedido "unsandboxed" é uma decisão dele. Isso vale dentro da VM, não no lugar dela.

Sala e oficina: a sala é a teoria; o laboratório roda depois, na caixa, pelo roteiro do `material.md` desta skill. Referencie as quatro regras da 0.1. Fica para depois: permissões, hooks e sandbox a fundo (10.2); repositório malicioso, inspeção e localhost (10.3); contêiner e imagem (11.3).

## Antes de começar

Confira que a 0.1 fechou e pergunte o sistema operacional e a RAM do host (16 GB recomendados; com 8 GB, a VM começa com 4 GB). No Windows, qualquer edição serve, inclusive a Home, com o recurso Virtual Machine Platform ligado. O Claude Code que importa aqui é o de dentro da caixa: 2.1.341 ou posterior, a versão em que o sandbox passou a esconder `~/.ssh`, `~/.aws` e outras credenciais dos comandos; o bloco 2 do roteiro confere. O laboratório é o pré-requisito de todos os outros: quem o pular faz as salas sem prática até montar. Você não roda comando na oficina; ele roda e cola a saída.

## Marcos

`node .claude/scripts/trilha.js milestone 0.2 <id>`:

- `localhost-nao-e-fronteira`: ele sabe que o navegador dele alcança qualquer serviço local, o que o Chrome 142 mudou e o que não mudou. *Previsão, antes:* um alvo com injeção de comando roda em `127.0.0.1:3000` no notebook; ele abre um blog com script malicioso no navegador de sempre. O script dispara a injeção? Lê a resposta? Caça quem acha que `127.0.0.1` só é alcançável por quem está dentro da máquina.
- `a-caixa`: ele sabe o que entra e o que nunca entra, e por que VM e não devcontainer. *Conceito:* num devcontainer sem o home montado, `ls ~/.ssh` volta vazio; isso prova que as chaves dele ficaram de fora? Caça quem confunde "não montei a pasta" com "a credencial não entrou".
- `rede-interna`: ele sabe o que `--internal` corta e o que não corta, e por que publicar sem endereço expõe. *Aplicação:* o alvo precisa abrir no navegador e não pode falar com a internet; como ele liga as duas coisas? Caça quem dá ao alvo uma segunda rede com saída "só para publicar a porta".
- `navegador-de-lab`: ele usa o navegador do Burp, ou um perfil sem login, e sabe por que a CA não vai para o sistema.
- `agente-contido`: ele sabe o que as regras e o sandbox seguram, o que não seguram, e onde o arquivo mora.

## Caso real

Contagious Interview (Microsoft Security, 11/03/2026), ativa desde pelo menos dezembro de 2022: um falso recrutador de empresa de cripto ou de IA pede um "teste técnico", clonar e rodar um pacote npm ou abri-lo no VS Code confiando no autor, e uma tarefa do repositório baixa um backdoor que coleta `.env`, carteiras, cofres de senha e chaves. Lição: teste técnico é código de estranho; numa caixa sem credenciais, o ataque leva um snapshot. A 10.3 detalha.

## Laboratório

Roteiro em `material.md`, em blocos; ele cola a saída de cada um. **Passa se:** o Juice Shop abre no navegador do Burp pelo IP da VM e `ss -tln` não mostra a porta em `0.0.0.0`; de dentro do contêiner do Juice Shop a saída para a internet falha, e o controle fora de `lab` sai; na caixa, `gh` sem login, `~/.ssh` só com `authorized_keys`, sem `~/.aws`, sem agente SSH nem credential helper, e `multipass info` mostra `Mounts: --`; o Claude Code da caixa não revela o valor do `.env` de teste e o `curl --noproxy` dele falha; `multipass list --snapshots` mostra `limpa`.

Próxima: 1.1, Pensar como atacante. Gancho: a oficina ficou pronta pensando em quem pode atacar o próprio aluno; a 1.1 faz essa pergunta sobre os sistemas que ele entrega.
