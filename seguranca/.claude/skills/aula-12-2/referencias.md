# Referências, aula 12.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 13/12/2026. Os números sobre agentes envelhecem rápido: diga sempre a data e os modelos do estudo. O do curl mudou de sinal dentro de 2026; não conte só a metade de 2025.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `por-categoria`**

- **OWASP, *WSTG v4.2, Web Application Security Testing*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/
  As 12 categorias com os casos de teste. Ele abre as de autorização (4.5) e lógica (4.10) primeiro.

- **OWASP, *WSTG, checklists*** — GitHub · consulta
  https://github.com/OWASP/wstg/tree/master/checklists
  O checklist pronto em planilha e Markdown, para marcar passou, falhou, não se aplica e não testado.

**marco `encadear`**

- **Securitum, *Security report: eventory.cc*** — no repositório public-pentesting-reports, 2019, reteste em jan/2020 · 25 páginas; ~5 min nas pp. 7 a 13
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/Securitum/enventory-sample-pentest-report.pdf
  O caso real da cadeia está em EVENTORY-004 (p. 13): troca de email sem confirmação mais um subdomínio interno que confia no domínio do email.

**marco `prova-minima`**

- **OWASP WSTG-ATHZ-04, *Testing for Insecure Direct Object References*** — wstg.owasp.org · ~4 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/05-Authorization_Testing/04-Testing_for_Insecure_Direct_Object_References/
  O teste com dois usuários próprios: a forma da prova mínima em autorização.

**marco `manual-x-scanner`**

- **ZAP, *ZAP - Full Scan*** — zaproxy.org, docs · ~4 min de leitura
  https://www.zaproxy.org/docs/docker/full-scan/
  O aviso que importa: faz ataques de verdade e pode rodar por muito tempo. As opções `-j` (spider moderno, para SPA) e `-n`/`-U` (contexto e usuário) explicam o que ele não vê por padrão.

- **PortSwigger, *Burp Suite Community Edition*** — portswigger.net · ~2 min de leitura
  https://portswigger.net/burp/communitydownload
  A tabela Community contra Professional: Intruder em versão de demonstração e nada de arquivo de projeto. Por isso a evidência vai para arquivo na hora.

- **PortSwigger, *Sending grouped HTTP requests*** — Burp docs · ~4 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/repeater/send-group
  O envio em paralelo no Repeater, que cobre o teste de corrida sem extensão.

**marco `agente-assistente`**

- **Romain Gaucher, Vasilii Ermilov e Clint Gibler, *Finding vulnerabilities in modern web apps using Claude Code and OpenAI Codex*** — Semgrep, 02/09/2025 · ~4 min no TL;DR
  https://semgrep.dev/blog/2025/finding-vulnerabilities-in-modern-web-apps-using-claude-code-and-openai-codex/
  Os números da aula (46 reais, 14% de acerto, 22% em IDOR, 3/6/11 achados com o mesmo prompt), com Sonnet 4 e o4-mini, e o aviso de que os modelos já viram o Juice Shop.

- **Daniel Stenberg, *Death by a thousand slops*** — daniel.haxx.se, 14/07/2025 · ~6 min de leitura
  https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/
  O custo do relatório inventado visto por quem recebe: 20% de lixo, 5% de válidos, três a quatro pessoas por relatório.

- **Daniel Stenberg, *The end of the curl bug-bounty*** — daniel.haxx.se, 26/01/2026 · ~5 min de leitura
  https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/
  O anúncio do fim da recompensa em dinheiro, com a data que a aula cita (31/01/2026) e o motivo: tirar o incentivo de mandar relato inventado.

- **Daniel Stenberg, *High-Quality Chaos*** — daniel.haxx.se, 22/04/2026 · ~5 min de leitura
  https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/
  A virada: o lixo sumiu, o volume dobrou e a taxa de confirmação voltou a 15 ou 16%.

- **Daniel Stenberg, *curl on OSS-Scanner*** — daniel.haxx.se, 18/11/2026 · ~6 min de leitura
  https://daniel.haxx.se/blog/2026/11/18/curl-on-oss-scanner/
  Os 45 achados de um scanner de IA triados um a um: 5 confirmados, 36 só bugs. O retrato da gravidade inflada.

**laboratório**

- **OWASP Juice Shop** — GitHub, MIT · consulta
  https://github.com/juice-shop/juice-shop
  O alvo da oficina; a imagem é a versão fixada na 0.2.

- **OWASP crAPI** — GitHub, Apache-2.0 · consulta
  https://github.com/OWASP/crAPI
  A alternativa para quem quer o mini-pentest numa API.

## Sugeridas

**fechamento**

- **LiveOverflow, *How To Learn Hacking With CTFs*** — YouTube · 8 min
  https://www.youtube.com/watch?v=Lus7aNf2xDg&hl=en&persist_hl=1
  Como aprender com desafio sem decorar solução: tentar antes, ler a resolução dos outros depois. Vale para o Juice Shop de hoje.

- **Björn Kimminich, *Pwning OWASP Juice Shop*** — livro on-line, gratuito · consulta
  https://pwning.owasp-juice.shop/companion-guide/latest/introduction/README.html
  O guia oficial, com dicas e soluções. Só depois das duas horas: antes, estraga o treino.
