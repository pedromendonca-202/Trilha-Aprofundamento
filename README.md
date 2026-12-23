# Trilhas de Aprofundamento

Quatro trilhas para quem já constrói sistemas com IA e quer sair do "vibe coding": **Segurança**, **Infraestrutura**, **Arquitetura** e **Codebase**. Cada trilha é uma pasta, a sala, que você abre no Claude Code; o Claude é o professor, dá uma aula por chat e registra o seu progresso no site, onde ficam o mapa, as anotações, o glossário e o "Meu padrão".

| Trilha | Pasta | O que se aprende |
|---|---|---|
| Segurança | `seguranca/` | Segurança de aplicações e de sistemas de IA, do modelo de ameaça ao ataque em laboratório. |
| Infraestrutura | `infraestrutura/` | As peças em que um sistema roda e como operá-las, da máquina Linux à nuvem e ao cluster, com infra de IA. |
| Arquitetura | `arquitetura/` | Como combinar as peças e decidir entre elas, inclusive em sistemas de IA. Rende mais depois de Segurança, sem exigir. |
| Codebase | `codebase/` | Como organizar um projeto para várias pessoas trabalharem nele: pastas, nomes, padrões, documentação, repositórios e contas. Curta e prática. |

As trilhas são independentes entre si; dentro de cada uma, a ordem das aulas é fixa.

## Instalar

1. **Claude.** Instale o aplicativo [Claude Desktop](https://claude.com/download) e use o Claude Code dentro dele, ou o [Claude Code](https://code.claude.com/docs/en/setup) no terminal. As trilhas assumem o aplicativo; pelo terminal também funciona, e aí o comando é `claude` dentro da pasta da trilha.
2. **Node.js.** Instale o [Node.js](https://nodejs.org/en/download) na versão LTS (22 ou mais nova). Os registros da sala (o começo de cada chat, o progresso, a proteção dos arquivos) são scripts em Node; sem ele, a aula não acontece.
3. **Docker.** Instale o [Docker](https://docs.docker.com/get-started/get-docker/): Docker Desktop no Windows (com WSL2) e no macOS, Docker Engine no Linux, com o Compose v2 (`docker compose`). Os laboratórios de Segurança rodam nele, na sua máquina. As trilhas de Arquitetura e Codebase não precisam de Docker.
4. **Git e o repositório.** Instale o [Git](https://git-scm.com/downloads) e clone este repositório (o botão **Code** da página dele no GitHub dá o endereço):

   ```
   git clone <endereço do repositório>
   ```

5. **O token.** Entre no site com o convite que você recebeu. Na página de cada trilha, a aba **Comece aqui** mostra o seu token daquela trilha: um token por trilha, pessoal como uma senha.

## Começar na sua máquina (o normal)

1. No Claude, abra **a pasta da trilha** como projeto (`seguranca/`, `infraestrutura/`, `arquitetura/` ou `codebase/`), e não a raiz do repositório.
2. No primeiro chat, o professor se apresenta e pede o seu primeiro nome e o token. Cole só o valor do token, do jeito que o site mostra. Ele confere o token com o site e a primeira aula começa ali mesmo.
3. Daí em diante, é um chat por aula. Ao fechar uma, abra um chat novo na mesma pasta para a próxima.

O token fica guardado em `~/.trilha-aprofundamento/<trilha>.json`, na sua pasta pessoal e **fora deste repositório**, que é público. Se ele vazar, peça outro a quem te convidou. Token de uma trilha não abre a pasta de outra: o professor avisa qual pasta abrir.

Se você pediu ao próprio Claude para instalar tudo e clonar o repositório, a aula não acontece nesse chat: feche o aplicativo, abra de novo e crie um chat novo escolhendo a pasta da trilha.

## Começar numa sessão na nuvem

Uma sessão do Claude Code na nuvem sempre começa na raiz do repositório. A raiz tem um roteador que descobre a sua trilha pelo token e carrega a sala certa; o progresso vem do site, então você continua de onde parou em qualquer máquina. Antes, no ambiente da nuvem que a sessão usa:

1. **Libere o site na rede.** Em **Network access**, escolha **Limited** e acrescente em **Allowed domains**, numa linha:

   ```
   trilha-aprofundamento.vercel.app
   ```

   Sem isso o computador da nuvem não fala com o site, e a trilha não abre.
2. **Ponha o token como variável do ambiente**, uma linha no formato `.env`:

   ```
   TRILHA_TOKEN=<o seu token>
   ```

   Sem a variável também funciona: o professor pede o token no primeiro chat, como na máquina.

Os laboratórios precisam da sua máquina (Docker, a oficina): numa sessão na nuvem a aula segue, e o laboratório fica para quando você estiver nela.

## Como funciona

- **Sala e oficina.** A pasta da trilha é a sala: aqui você tem aula, e o professor só conversa. Os laboratórios rodam na oficina, uma pasta irmã (`oficina-seguranca/`, `oficina-infraestrutura/`, `oficina-arquitetura/`, `oficina-codebase/`), aberta em outra janela do Claude Code. A oficina é sua: não vai para o repositório.
- **Uma aula por chat.** De 45 a 60 minutos, com marcos, perguntas e, às vezes, uma fluência (uma tarefa nova que você faz sozinho). Você pode fechar a janela a qualquer hora e retomar depois de onde parou.
- **Resumo com "Onde melhorar".** Toda aula termina com um resumo no chat: o que foi explicado, os conceitos, onde você tropeçou, onde melhorar (o que o professor observou e uma ação concreta) e o que revisar. Ele fica na aba Anotações do site, onde você marca, edita e revisa.
- **Sem nota.** O quiz de cada módulo tem perguntas fechadas, corrigidas depois da resposta. Laboratório e projeto são opcionais.
- **Alvo só seu.** Ataque, varredura, teste de carga e falha injetada só contra o que é seu e roda na sua máquina. O professor não ajuda a apontar nada disso para sistema de terceiro.
- **O que sobe para o site.** O progresso (aulas, marcos, tempo de aula, fluência, respostas do quiz), o resumo de cada aula e as sugestões que você mandar. Nunca a conversa inteira. A memória do professor sobre como você aprende fica em `trilha/aluno.md`, só na sua máquina.
- **Material de apoio.** No meio de uma conversa, peça `/referencias`; a bibliografia de cada trilha está no `REFERENCIAS.md` da pasta dela.
- **Sugestões.** A qualquer hora, digite `/sugestao` e diga o que você precisa ou sugere: vai para quem mantém a trilha, com as suas palavras, e a aula segue de onde estava.
- **Atualização.** O material recebe aula nova de tempos em tempos, e a sala se atualiza sozinha a cada chat novo. Se você mexer num arquivo da sala, a atualização para, para não apagar a sua mudança.

## Para quem mantém

`motor/` é a fonte do harness (hooks, CLI e testes); as cópias em cada sala saem de `node motor/sincronizar.js`. A suíte roda com `node motor/testes/rodar.js`. Não abra uma sessão de desenvolvimento na raiz do repositório nem numa pasta de trilha: as duas são salas, com as permissões de aluno.
