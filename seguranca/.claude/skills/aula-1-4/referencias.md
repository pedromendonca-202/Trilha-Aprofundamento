# Referências, aula 1.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

As leis estão em português, no site do Planalto; o resto é em inglês. Para quem está começando, o melhor é o vídeo de quatro minutos sobre o `security.txt` (em Sugeridas). O texto do art. 154-A citado na aula foi conferido no Código Penal compilado em 13/12/2026. Lei muda: se ele trouxer uma alteração posterior, a fonte é o compilado, não a sua memória. O site do Planalto às vezes recusa conexões automáticas; no navegador, abre.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `lei`**

- **Código Penal (Decreto-Lei 2.848/1940), texto compilado — arts. 154-A e 154-B** — Planalto · ~5 min de leitura (os dois artigos)
  https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm
  A redação em vigor, com a marca de cada parágrafo dizendo que lei o criou ou alterou. É a fonte da aula: o caput sem a antiga exigência de "violação de mecanismo de segurança", as duas finalidades (mexer em dado sem autorização; instalar vulnerabilidade para vantagem ilícita), as penas e a regra da representação.

A página é o Código inteiro: mande buscar "154-A" no navegador. Não leia parágrafo por parágrafo com ele; o que importa é o caput, o "com o intuito de" do § 1º, o § 2º e o art. 154-B.

- **Lei 12.737/2012** — Planalto, 30/11/2012 · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12737.htm
  O texto original que criou o crime, com o "mediante violação indevida de mecanismo de segurança" que caiu depois. Bom para mostrar a mudança lado a lado.

- **Lei 14.155/2021** — Planalto, 27/05/2021 · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14155.htm
  A alteração de 2021: caput reescrito, pena de reclusão de 1 a 4 anos e o aumento de um terço a dois terços por prejuízo econômico.

- **Lei 15.397/2026** — Planalto · consulta, só a parte do art. 266
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15397.htm
  Aumentou a pena de quem interrompe serviço telemático ou de informação de utilidade pública para reclusão de 2 a 4 anos. Não mexeu no art. 154-A.

**marco `autorizacao`**

- **Supabase Docs, *Security testing of your Supabase projects*** — Supabase, atualizado em nov/2026 · ~3 min de leitura
  https://supabase.com/docs/guides/security/security-testing
  O que o cliente do Supabase pode testar sem pedir antes (os serviços do próprio projeto) e o que é proibido (negação de serviço, enxurrada de pedidos, projeto de outro cliente). Bom modelo de escopo bem escrito.

- **Vercel, *Penetration testing on Vercel*** — Vercel Knowledge Base, nov/2025 · 2 min de leitura
  https://vercel.com/kb/guide/penetration-testing-on-vercel
  Teste do próprio app só nos planos Pro e Enterprise, nunca no Hobby; volume alto só no Enterprise e com aviso antes; a plataforma em si, nunca. Lembra também de pedir o consentimento dos outros fornecedores.

Política de provedor muda sem aviso. Antes de um teste de verdade, ele abre a página do dia; a aula só mostra que ela existe e o que procurar.

**marco `divulgacao`**

- **RFC 9116, *A File Format to Aid in Security Vulnerability Disclosure*** — IETF, abr/2022 · ~15 min de leitura (as seções 2 e 3)
  https://www.rfc-editor.org/rfc/rfc9116.html
  O padrão do `security.txt`: onde fica, por que só HTTPS, os campos obrigatórios (`Contact` e `Expires`) e os opcionais. A seção 5.5 é a que diz que o arquivo não dá permissão para testar. É informativa, não obrigatória por lei, e virou o lugar onde pesquisador procura o contato.

- **securitytxt.org** — projeto do `security.txt` · ~2 min
  https://securitytxt.org/
  Gerador do arquivo: preenche os campos e baixa pronto. Para o padrão "meus produtos têm `security.txt`", é o caminho mais curto.

Para mostrar um real, o do GitHub (`https://github.com/.well-known/security.txt`) é curto e tem quase todos os campos, inclusive `Policy` apontando para o programa de bug bounty. Abra com ele, não mande como leitura, e mostre o `Expires`: em 13/12/2026 ele marcava 13/01/2027, um mês à frente. A data anda sozinha de um acesso para outro: é gerada por máquina, o que é um bom jeito de não deixar o arquivo vencer.

- **CERT/CC, *The CERT Guide to Coordinated Vulnerability Disclosure*** — Carnegie Mellon, SEI · consulta
  https://certcc.github.io/CERT-Guide-to-CVD/
  O guia de referência da divulgação coordenada: papéis (quem acha, quem corrige, quem coordena), fases e por que se dá prazo antes de publicar. É longo; serve para quem vai receber relatórios no próprio produto.

**marco `onde-treinar`**

- **PortSwigger, *Web Security Academy*** — PortSwigger · página de entrada, ~2 min
  https://portswigger.net/web-security
  A plataforma gratuita que a trilha usa a partir do M2: laboratórios montados para serem atacados. É nesta página que está a frase citada na aula, "in a safe and legal manner".

- **flAWS** — Scott Piper · página inicial, ~1 min
  http://flaws.cloud/
  O escopo citado na aula está na página inicial: uma conta da AWS, e os desafios são subdomínios de `flaws.cloud`. Responde só em http, sem https; o navegador pode avisar. Os níveis são da 11.1; hoje é só para ler o escopo.

- **OWASP Juice Shop** — OWASP · página do projeto
  https://owasp.org/www-project-juice-shop/
  O app vulnerável de propósito que a oficina já sobe desde a 0.2. Roda na máquina dele, então quem autoriza é ele.

- **OWASP FinBot CTF** — OWASP GenAI Security Project · repositório
  https://github.com/GenAI-Security-Project/finbot-ctf
  Agentes de IA feitos para serem atacados, na própria máquina ou na instância do projeto. Volta na 9.5.

- **CTFtime** — ctftime.org · calendário
  https://ctftime.org/
  Onde se acham as competições abertas, com data e regras de cada uma.

**marco `dado-sintetico`**

- **LGPD (Lei 13.709/2018), art. 5º** — Planalto · ~2 min de leitura (os incisos I a III)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A definição de dado pessoal (pessoa identificada ou identificável), de dado sensível e de dado anonimizado: o motivo de trocar o nome não bastar.

## Caso real

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, mai/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/
  A linha do tempo da divulgação (20/03 a 29/05/2025), do primeiro aviso público no X ao e-mail, à publicação da mesma falha por outra pessoa e à janela de 45 dias, o método de varredura só pela página inicial e, na seção "Data Modification Vulnerability", a checagem que inseriu um registro num app de terceiro.

O apêndice B do texto (os e-mails à empresa) mostra que o autor trabalhava numa concorrente, a Replit; não é preciso trazer isso, mas não esconda se ele perguntar. A pergunta da aula é onde estava a linha, e a resposta não é sua: é a lei e o termo que ele vai escrever na fluência.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **LiveOverflow, *Security.txt - My Awesome Invention for Security Researchers*** — YouTube, 01/04/2020 · 3:55
  https://www.youtube.com/watch?v=f-FbcobQQb8&hl=en&persist_hl=1
  O que é o `security.txt`, onde fica e que problema resolve, em quatro minutos e com humor. É de 1º de abril: ele finge ter inventado o padrão, que é do EdOverflow. Na época ainda não era RFC; hoje é a 9116. Cabe colado ao marco `divulgacao`.

- **LiveOverflow, *The Secret step-by-step Guide to learn Hacking*** — YouTube, abr/2018 · 14:42
  https://www.youtube.com/watch?v=2TofunAI6fU&hl=en&persist_hl=1
  O título é provocação de propósito: não existe guia passo a passo, e o caminho é seguir a curiosidade em lugares feitos para isso (wargames, desafios de exploração, criptografia), que a descrição do vídeo lista. É de 2018; o método vale, os sites citados podem ter mudado. É o longo da semana.

- **LiveOverflow, *How To Learn Hacking With CTFs*** — YouTube, dez/2019 · 7:44
  https://www.youtube.com/watch?v=Lus7aNf2xDg&hl=en&persist_hl=1
  CTF como estudo, não como competição: achar um evento no CTFtime, duas horas focadas com anotações, e transformar o desafio que não saiu em aula lendo o write-up depois. Cabe colado ao marco `onde-treinar`.
