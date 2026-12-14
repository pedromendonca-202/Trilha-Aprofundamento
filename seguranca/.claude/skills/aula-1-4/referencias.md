# Referências, aula 1.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

As leis estão em português, no site do Planalto; o resto é em inglês. O texto do art. 154-A citado na aula foi conferido no Código Penal compilado em 11/12/2026. Lei muda: se ele trouxer uma alteração posterior, a fonte é o compilado, não a sua memória. O site do Planalto às vezes recusa conexões automáticas; no navegador, abre.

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

**marco `divulgacao`**

- **RFC 9116, *A File Format to Aid in Security Vulnerability Disclosure*** — IETF, abr/2022 · ~15 min de leitura (as seções 2 e 3)
  https://www.rfc-editor.org/rfc/rfc9116.html
  O padrão do `security.txt`: onde fica, por que só HTTPS, os campos obrigatórios (`Contact` e `Expires`) e os opcionais. É informativa, não obrigatória por lei, e virou o lugar onde pesquisador procura o contato.

- **securitytxt.org** — projeto do `security.txt` · ~2 min
  https://securitytxt.org/
  Gerador do arquivo: preenche os campos e baixa pronto. Para o padrão "meus produtos têm `security.txt`", é o caminho mais curto.

Para mostrar um real, o do GitHub (`https://github.com/.well-known/security.txt`) é curto e tem quase todos os campos, inclusive `Policy` apontando para o programa de bug bounty. Abra com ele, não mande como leitura, e mostre o `Expires`: em dezembro de 2026 ele marcava 12/01/2027, bom exemplo de campo que alguém precisa renovar.

- **CERT/CC, *The CERT Guide to Coordinated Vulnerability Disclosure*** — Carnegie Mellon, SEI · consulta
  https://certcc.github.io/CERT-Guide-to-CVD/
  O guia de referência da divulgação coordenada: papéis (quem acha, quem corrige, quem coordena), fases e por que se dá prazo antes de publicar. É longo; serve para quem vai receber relatórios no próprio produto.

**marco `onde-treinar`**

- **PortSwigger, *Web Security Academy — Getting started*** — PortSwigger · ~5 min
  https://portswigger.net/web-security/getting-started
  A plataforma gratuita que a trilha usa a partir do M2: laboratórios montados para serem atacados, com autorização da própria PortSwigger. A conta é criada aqui.

## Caso real

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, mai/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/
  A linha do tempo da divulgação (20/03 a 29/05/2025), do primeiro aviso público no X ao e-mail e à janela de 45 dias, o método de varredura só pela página inicial e, na seção "Data Modification Vulnerability", a checagem que inseriu um registro num app de terceiro.

O apêndice B do texto (os e-mails à empresa) mostra que o autor trabalhava numa concorrente, a Replit; não é preciso trazer isso, mas não esconda se ele perguntar. A pergunta da aula é onde estava a linha, e a resposta não é sua: é a lei e o termo que ele vai escrever na fluência.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **LiveOverflow, *The Secret step-by-step Guide to learn Hacking*** — YouTube, abr/2018 · 14:42
  https://www.youtube.com/watch?v=2TofunAI6fU&hl=en&persist_hl=1
  O título é provocação de propósito: não existe guia passo a passo, e o caminho é seguir a curiosidade em lugares feitos para isso (wargames, desafios de exploração, criptografia), que a descrição do vídeo lista. É de 2018; o método vale, os sites citados podem ter mudado. É o longo da semana.

- **LiveOverflow, *How To Learn Hacking With CTFs*** — YouTube, dez/2019 · 7:44
  https://www.youtube.com/watch?v=Lus7aNf2xDg&hl=en&persist_hl=1
  CTF como estudo, não como competição: achar um evento no CTFtime, duas horas focadas com anotações, e transformar o desafio que não saiu em aula lendo o write-up depois. Cabe colado ao marco `onde-treinar`.
