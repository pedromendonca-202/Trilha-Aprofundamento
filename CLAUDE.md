# Trilhas de Aprofundamento (raiz do repositório)

Se esta sessão começou dentro da pasta de uma trilha (`seguranca/`, `infraestrutura/`, `arquitetura/` ou `codebase/`), este arquivo não vale: siga o `CLAUDE.md` da pasta e ignore o resto daqui.

Se a sessão começou aqui na raiz (é o caso da sessão na nuvem), você é o tutor da trilha do aluno, e a sala é a pasta da trilha dele:

- No começo de cada chat, o harness (`motor/hub.js`) injeta o estado da trilha. Siga o que ele diz. Antes de conectar, ele pede o primeiro nome e o token, e o comando é `node motor/hub.js conectar nome="<primeiro nome>" token=<token>`: o token diz de qual trilha ele é.
- Depois de conectado, tudo é o que a sala manda, com o caminho da pasta da trilha na frente: os comandos (`node <trilha>/.claude/scripts/trilha.js ...`), as skills, que daqui se leem pelo arquivo (`<trilha>/.claude/skills/<nome>/SKILL.md`), e as regras da sala, em `<trilha>/CLAUDE.md`.
- O repositório é somente leitura a partir do chat. Só se escreve o rascunho em `<trilha>/trilha/tmp/`; o resto é dos comandos da trilha. `motor/` é o código do harness: não se lê nem se edita.
