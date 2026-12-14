# Referências, aula 6.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. O PayloadsAllTheThings é um arsenal: serve para o aluno ver quantos jeitos há de furar uma lista negra, não para atirar em nada fora da oficina. O lab 16 do vulnerable-node dá execução de comando dentro do contêiner; confira que ele está na rede interna do kit antes de começar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `shell`**

- **Node.js, *Child process*** — documentação oficial, versão corrente · ~10 min (as seções de `exec` e `execFile`)
  https://nodejs.org/api/child_process.html
  A diferença na voz de quem fez: `exec` cria um shell e roda o comando dentro dele, `execFile` não cria shell por padrão, e o aviso de nunca passar entrada não saneada para a função que usa shell.

- **OWASP, *OS Command Injection Defense Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
  A ordem certa das defesas, começando por não chamar comando do sistema, e uma seção própria sobre injeção de argumento.

- **swisskyrepo/PayloadsAllTheThings, *Command Injection*** — GitHub, MIT · consulta
  https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/Command%20Injection
  Os desvios de lista negra que a aula cita (`${IFS}` no lugar do espaço, quebra de linha, substituição de comando), de onde o aluno tira o payload do passo 3 do laboratório.

**marco `ssti-e-eval`**

- **PortSwigger Web Security Academy, *Server-side template injection*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/server-side-template-injection
  Como se detecta (expressões que o motor calcula), como se identifica o motor e como se vai de ler variável a executar código, com labs.

- **Node.js, *VM (executing JavaScript)*** — documentação oficial · ~1 min (o aviso do topo)
  https://nodejs.org/api/vm.html
  O aviso que encerra a discussão: o módulo `vm` não é mecanismo de segurança; não use para rodar código não confiável.

- **CVE-2022-29078 (ejs 3.1.6)** — CVE Program · ~1 min
  https://www.cve.org/CVERecord?id=CVE-2022-29078
  A injeção pelas opções de render: `settings[view options][outputFunctionName]` vindo da requisição sobrescrevia uma opção interna e executava comando ao compilar o template.

**marco `traversal`**

- **PortSwigger Web Security Academy, *Path traversal*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/file-path-traversal
  As variantes da aula (caminho absoluto, sequência aninhada que sobrevive ao filtro, codificação, extensão obrigatória) e a defesa por caminho canônico.

- **cr0hn/vulnerable-node, *Lab 15: Path traversal on the download endpoint*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/15-path-traversal.md
  A frase que o aluno deve guardar: `path.join` junta, não contém; e a correção melhor, servir por ID do produto.

**marco `xxe`**

- **PortSwigger Web Security Academy, *XML external entity (XXE) injection*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/xxe
  Leitura de arquivo, XXE para SSRF, XXE cega e a superfície escondida, inclusive o SVG enviado como imagem.

- **OWASP, *XML External Entity Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · consulta
  https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
  Como desligar DTD e entidades em cada linguagem e biblioteca; na seção da libxml2, as opções que não podem estar ligadas (`XML_PARSE_NOENT` e `XML_PARSE_DTDLOAD`).

Use a folha da OWASP só na linha da biblioteca que o aluno usa; ela é uma tabela de consulta, não uma leitura.

**marco `log4shell`**

- **CISA, *Apache Log4j Vulnerability Guidance*** — CISA, página arquivada · ~5 min de leitura
  https://www.cisa.gov/news-events/news/apache-log4j-vulnerability-guidance
  A fonte do caso: exploração ativa e disseminada de execução remota no Log4j 2.0-beta9 a 2.14.1, e a orientação de longo prazo, que é sobretudo achar onde a biblioteca está.

A página está no arquivo da CISA e avisa que pode ter informação desatualizada: use-a para o caso, não como guia de correção de hoje.

**Laboratório**

- **cr0hn/vulnerable-node, *Lab 16: Command injection in network diagnostics*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/16-command-injection.md
  O `exec` com o host concatenado, os separadores que funcionam e a correção com `execFile` ou sem binário.

- **PortSwigger, *Lab: Exploiting XXE via image file upload*** — Web Security Academy · ~20 min
  https://portswigger.net/web-security/xxe/lab-xxe-via-file-upload
  O avatar em SVG processado pela biblioteca Apache Batik: a entidade externa lê o `/etc/hostname` do servidor e o valor aparece na imagem.

- **WebGoat** — OWASP, GitHub · opcional
  https://github.com/WebGoat/WebGoat
  Tem lição de XXE para quem quiser repetir o ataque num segundo alvo local.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `shell`**

- **Harvard CS50 Cybersecurity, *Lecture 3 — Securing Software*, trecho "command injection"** — CS50, YouTube · vídeo de 1:57:26, trecho de cerca de 8 min, de 59:57 a 67:51
  https://www.youtube.com/watch?v=5rsKrTh3fAo&t=3597s&hl=en&persist_hl=1
  O mesmo raciocínio da 6.1 aplicado ao shell, com o exemplo do comando montado com a entrada do usuário.

Ofereça depois da pergunta do marco. Corte em 67:51, onde a aula passa para validação no cliente.

Não há material longo para o fechamento: o laboratório é o fechamento desta aula.
