# Referências, aula 6.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. Os labs da PortSwigger exigem conta gratuita e rodam na plataforma deles, que autoriza o ataque; o vulnerable-node roda na oficina. Nenhum payload desta aula vai contra sistema que não seja do aluno.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `dado-vira-codigo`**

- **Berkeley CS161, *SQL Injection* (capítulo 17 do livro-texto)** — UC Berkeley, CC BY-SA · ~15 min de leitura
  https://textbook.cs161.org/web/sqli.html
  O capítulo curto que vai de "injeção de código" ao exemplo de SQL, às estratégias do atacante e às duas defesas (escapar e parametrizar), com o argumento de por que a segunda é a certa.

**marco `exploracao`**

- **PortSwigger Web Security Academy, *SQL injection*** — PortSwigger, página-tópico · ~20 min de leitura
  https://portswigger.net/web-security/sql-injection
  O mapa do ataque, de dados escondidos a UNION e à injeção em contextos diferentes, com um lab gratuito por técnica.

- **PortSwigger Web Security Academy, *Blind SQL injection*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/sql-injection/blind
  A injeção cega em todas as formas da aula: resposta condicional, erro condicional, atraso de tempo e canal fora de banda.

**marco `parametrizar`**

- **OWASP, *SQL Injection Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
  As defesas primárias em ordem (prepared statement, stored procedure feita direito, allowlist para o que não parametriza) e o escape manual marcado como fortemente desencorajado.

- **PostgreSQL, *format* (Funções de string)** — documentação oficial, versão corrente · ~3 min de leitura (a seção)
  https://www.postgresql.org/docs/current/functions-string.html#FUNCTIONS-STRING-FORMAT
  O que `%I` e `%L` fazem de verdade: citam identificador e literal, cada um no próprio contexto.

- **PostgreSQL, *Executing Dynamic Commands* (PL/pgSQL)** — documentação oficial · ~5 min de leitura (a seção)
  https://www.postgresql.org/docs/current/plpgsql-statements.html#PLPGSQL-STATEMENTS-EXECUTING-DYN
  `EXECUTE ... USING` para valores e `format` para identificadores; a própria documentação diz que o `USING` é muito menos sujeito a injeção de SQL, porque dispensa citar o valor no texto.

Os dois links do Postgres são para quando o aluno escreve função RPC no Supabase. Se ele nunca escreveu uma, mostre só o par "concatenado contra `format('%I')`" e siga.

**marco `orm-vaza`**

- **Alex Brown, *ORM Leaking More Than You Joined For*** — elttam, 18/12/2025 · ~25 min de leitura
  https://www.elttam.com/blog/leaking-more-than-you-joined-for/
  A pesquisa da aula: filtro de busca que repassa a expressão do cliente para o ORM deixa filtrar por atributo sensível; tem o caso do Harbor e, na seção "Prisma ORM Authentication Bypass", o reset de senha burlado com `{"not": ...}`.

- **PortSwigger Research, *Top 10 web hacking techniques of 2025*** — James Kettle, 05/02/2026 · ~10 min de leitura
  https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
  Onde a pesquisa da elttam ficou em 2º lugar, com o resumo em uma linha: vazamento de ORM é o primo do lado do servidor do XS-leak.

A seção do Prisma no texto da elttam é também a resposta da pergunta do marco `nosql`: use-a depois que o aluno responder.

**marco `nosql`**

- **cr0hn/vulnerable-node, *Lab 03b: NoSQL injection on the Mongo tag filter*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/03b-nosql.md
  O operador pelo corpo JSON, o mesmo operador pela query string com colchetes, a extração por `$regex` e a correção por tipo.

- **Express, *Migrating to Express 5*** — expressjs.com · ~2 min (a parte de `req.query`)
  https://expressjs.com/en/guide/migrating-5.html
  A frase que importa: o parser de query padrão mudou de "extended" para "simple" no Express 5. Quem está no 4, ou religou o estendido, recebe objeto na query.

- **PortSwigger Web Security Academy, *NoSQL injection*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/nosql-injection
  Injeção de sintaxe e de operador separadas, com labs.

**Caso real**

- **CISA e FBI, *#StopRansomware: CL0P Ransomware Gang Exploits CVE-2023-34362 MOVEit Vulnerability* (AA23-158A)** — CISA, 07/06/2023 · ~5 min a introdução
  https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a
  A fonte primária do caso: injeção de SQL desconhecida explorada a partir de 27/05/2023, web shell LEMURLOOT, dados levados do banco.

Fique na introdução e na descrição do LEMURLOOT; o resto do alerta é indicador de comprometimento, que não é desta aula.

**Laboratório**

- **cr0hn/vulnerable-node, *Lab 03: SQL injection — login, search, sort*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/03-sqli.md
  Os três pontos de injeção do alvo da oficina e a correção de referência (parâmetro e allowlist para a ordenação).

- **PortSwigger, *Lab: SQL injection UNION attack, determining the number of columns returned by the query*** — Web Security Academy · ~15 min
  https://portswigger.net/web-security/sql-injection/union-attacks/lab-determine-number-of-columns
  O primeiro passo do UNION, isolado.

- **PortSwigger, *Lab: Blind SQL injection with conditional responses*** — Web Security Academy · ~30 a 45 min
  https://portswigger.net/web-security/sql-injection/blind/lab-conditional-responses
  A senha do administrador tirada um caractere por vez, pela mensagem "Welcome back" que aparece ou não.

- **PortSwigger, *Lab: Blind SQL injection with time delays and information retrieval*** — Web Security Academy · ~30 a 45 min
  https://portswigger.net/web-security/sql-injection/blind/lab-time-delays-info-retrieval
  A variante por tempo, que é a da ordenação do Balcão. Basta um dos dois labs cegos.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `parametrizar`**

- **Harvard CS50 Cybersecurity, *Lecture 3 — Securing Software*, trecho "prepared statements"** — CS50, YouTube · vídeo de 1:57:26, trecho de cerca de 5 min, de 54:49 a 59:57
  https://www.youtube.com/watch?v=5rsKrTh3fAo&t=3289s&hl=en&persist_hl=1
  O professor mostra o mesmo `SELECT` com a entrada concatenada e com o placeholder, e por que o segundo não tem como virar comando.

Ofereça depois da pergunta do marco, nunca antes. Para quem quiser o ataque contado do zero, o trecho anterior da mesma aula começa em 39:26 (`&t=2366s`).

**fechamento**

- **Rana Khalil, *SQL Injection | Complete Guide*** — YouTube · 1:11:52
  https://www.youtube.com/watch?v=1nJgupaUPEQ&hl=en&persist_hl=1
  Teoria e exploração passo a passo, na sequência dos labs da PortSwigger; serve de consulta enquanto o aluno resolve os labs.

Sugira depois de o aluno tentar os labs sozinho, não antes: assistido antes, o vídeo vira roteiro e o lab deixa de ensinar.
