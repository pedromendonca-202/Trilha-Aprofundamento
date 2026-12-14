---
name: aula-10-3
description: Aula 10.3, Repositório malicioso, localhost e isolamento. Os gatilhos que executam código ao abrir ou instalar um projeto alheio, o teste técnico do falso recrutador, o que ler antes, a caixa onde abrir, e por que servidor em localhost precisa de token e checagem de Host e Origin mesmo depois do Chrome 142. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 10.3: Repositório malicioso, localhost e isolamento

**Goal:** o aluno conhece os caminhos pelos quais abrir ou instalar um projeto alheio executa código, inspeciona antes, abre o que não é de confiança numa caixa sabendo o que ela protege e o que não, e protege os servidores que deixa em localhost com token e checagem de `Host` e `Origin`, sabendo o que o Chrome 142 mudou e o que não mudou.

Contexto para discorrer, do seu jeito: abra pela frase da aula, abrir é executar. Cinco gatilhos que ninguém clica. (1) Scripts de ciclo de vida do npm: `preinstall`, `install`, `postinstall` e `prepare` do próprio projeto rodam num `npm install` sem argumentos, e um `binding.gyp` na raiz vira `node-gyp rebuild` sozinho. npm 12, pnpm e Bun bloqueiam por padrão os scripts das dependências (8.3), mas não os do projeto que você abriu, e a lista de exceções mora num arquivo que o atacante escreveu. (2) Tarefa do VS Code com `"runOn": "folderOpen"`: roda ao abrir a pasta, nunca em modo restrito, e só sozinha se `task.allowAutomaticTasks` deixar (o padrão hoje pergunta uma vez). (3) Configuração de agente versionada: hook e bloco `env` do `.claude/settings.json`, servidores do `.mcp.json`, instrução no README ou no CLAUDE.md (10.2). A doc do Claude Code tem uma tabela do que roda antes de você confiar na pasta, e com `claude -p` o diálogo nem aparece: hooks rodam e servidores do `.mcp.json` conectam sem perguntar. (4) Hook de git: o clone não traz `.git/hooks`, mas um `prepare` que aponta `core.hooksPath` para uma pasta versionada (é o que o husky faz) põe código do repositório em todo `git commit`. (5) Devcontainer: `postCreateCommand` roda no contêiner, com o que estiver montado e repassado, e `initializeCommand` roda no **host**: o devcontainer que vem no repositório foi escrito pelo atacante e não serve de caixa. O Workspace Trust do VS Code e a confiança de diretório do agente são o clique que libera quase tudo isso, e a doc do VS Code avisa que extensão maliciosa ignora o modo restrito.

O falso recrutador junta tudo. Contagious Interview, ativa desde pelo menos dezembro de 2022: a Unit 42 nomeou em 2023 o BeaverTail, JavaScript escondido em pacotes npm de "teste técnico", e o InvisibleFerret, backdoor em Python; a Microsoft (mar/2026) descreve recrutadores de empresas de cripto e de IA, o pacote clonado e executado e, nas intrusões recentes, a tarefa do VS Code que roda quando a vítima confia no autor. Variante sem repositório: o "erro técnico" com um comando para colar no terminal. A recomendação da Microsoft é a da trilha: teste técnico numa VM não persistente, nunca na máquina com credencial de produção.

Inspecionar antes: clonar sem abrir no editor (ou em modo restrito) e ler `package.json` (scripts, dependências de git), `.vscode/` (tasks, settings, extensões recomendadas), `.claude/`, `.mcp.json`, `.cursor/`, `.devcontainer/`, `.husky/`, `.github/workflows` (roda no CI com segredos, 8.6) e qualquer código ofuscado num projeto que se diz simples. Instalar com `npm ci --ignore-scripts`. Ler reduz e não fecha: o payload pode estar numa dependência ou ser baixado depois. Por isso a caixa.

Isolar: devcontainer **seu**, sem o home montado, sem credencial repassada e sem o socket do Docker, que vale root no host (0.2); VM descartável, como a oficina ou o `trailofbits/coop`, que roda agentes em VMs; usuário separado no sistema, o mais fraco dos três. O que nenhuma caixa protege: o que você põe dentro (um token colado anula a caixa), a rede (a caixa alcança a internet e às vezes a LAN), os canais que você abre de volta (pasta montada com escrita, agente SSH, credential helper do git) e o login do agente, que mora lá dentro.

Localhost não é fronteira: a 0.2 mostrou o navegador alcançando a máquina; aqui, o lado de quem escreve o servidor. Formulário ou `fetch` de qualquer página chega a `http://127.0.0.1:porta` e o efeito acontece (CSRF local, 2.3). Para ler a resposta, DNS rebinding: o domínio do atacante passa a resolver para 127.0.0.1 e a página continua na mesma origem, mas a requisição chega com o `Host` do atacante. O caso do Zoom (2019), discutido no CS253, era um servidor web local que deixava qualquer site pôr o usuário numa chamada. Vale para servidor de dev, painel local e servidor MCP local por HTTP (9.7). O Chrome 142 passou a pedir permissão quando uma página pública alcança a rede local ou o loopback; em 2026 o Chrome 147 incluiu WebSocket e o Firefox 151 começou a levar o pedido a todos. Fica de fora: página do mesmo espaço que o alvo (localhost contra localhost, rede local contra rede local), navegação da janela inteira (no Chrome, um formulário que posta para `localhost` passa sem pergunta), navegador sem o recurso, quem clica em "Permitir" e tudo que não é navegador. Defesas que continuam: escutar em 127.0.0.1, conferir `Host` contra uma lista (quebra o rebinding), conferir `Origin` em toda mutação e exigir um token aleatório num cabeçalho, que página de outra origem não envia sem preflight. Porta incomum não protege.

Sala e oficina: o laboratório roda na oficina, pelo roteiro do `material.md`. Referencie 0.2, 2.3, 8.3, 8.6, 9.7 e 10.2. Fica para depois: contêiner e imagem (11.3), o que o atacante faz com o acesso (12) e resposta a uma máquina comprometida (13.2).

## Antes de começar

Confira que a 10.2 fechou. Pergunte se ele já fez teste técnico de recrutador ou clonou repositório de estranho na máquina de trabalho; se sim, você não diagnostica a máquina: aponta a 13.2 e a rotação da 8.2.

## Marcos

`node .claude/scripts/trilha.js milestone 10.3 <id>`:

- `abrir-e-executar`: ele lista os cinco gatilhos e o que libera cada um. *Previsão, antes:* ele clona um repositório, não roda nada e só abre a pasta no VS Code, clicando em "confio no autor". Algum código do repositório roda? Caça quem acha que só `npm install` executa.
- `falso-recrutador`: ele reconhece o roteiro da Contagious Interview e sabe por que o teste técnico vai para a caixa.
- `inspecionar`: ele sabe o que ler antes de abrir, como instalar sem scripts e o que a leitura não pega.
- `isolar`: ele sabe o que devcontainer, VM e usuário separado protegem e por onde cada um vaza. *Conceito:* o devcontainer dele monta só a pasta do projeto, mas monta `/var/run/docker.sock` para rodar o banco. O que um `postCreateCommand` hostil alcança? Caça quem conta só as pastas montadas.
- `localhost`: ele protege um servidor local com token, `Host` e `Origin`, e sabe o que o Chrome 142 não cobre. *Conceito:* um servidor MCP local escuta em 127.0.0.1 numa porta alta e aleatória, sem token, e ele usa Chrome atualizado. Está protegido? Caça quem confia na porta ou no prompt do navegador.

## Caso real

Contagious Interview (Unit 42, nov/2023; Microsoft, mar/2026): uma vaga falsa e um "teste técnico" que, clonado e executado ou aberto no VS Code com confiança no autor, instala um backdoor que leva `.env`, carteiras, cofres de senha e chaves. Lição: teste técnico é código de estranho com prazo e pressão, feito para pular a inspeção; abre-se numa caixa vazia.

## Laboratório

Roteiro em `material.md`, em três partes. (a) O repositório armadilha do kit, com cinco gatilhos inofensivos (`postinstall`, tarefa `folderOpen`, `.mcp.json`, instrução no README, `prepare` que instala hook de git) que só escrevem `PWNED-<gatilho>.txt`: ele lista os cinco só lendo, sem editor e sem instalar. (b) Na oficina, dispara cada um (a tarefa só se ele usa VS Code) e confere onde o arquivo apareceu. (c) Um servidor Express de dev com `POST /admin/reset` e uma página de outra origem que dispara o POST; ele passa a exigir token e a conferir `Host` e `Origin`, e testa no navegador do Burp e num segundo navegador. **Passa se:** os cinco gatilhos são achados antes de abrir; todo `PWNED` traz o nome da máquina da oficina e nenhum aparece no host; o POST da outra origem é recusado nos dois navegadores; um `curl` com `Host` falso é recusado e um com o token certo passa.

Próxima: Q10, Quiz do Módulo 10. Gancho: o quiz mistura contas, agente e repositório em cenários; depois vem a infraestrutura exposta, na 11.1.
