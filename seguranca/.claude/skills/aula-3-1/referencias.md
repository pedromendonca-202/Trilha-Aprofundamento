# Referências, aula 3.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. O livro do Berkeley CS161 é a leitura de base do módulo (CC BY-SA 4.0) e tem um capítulo por primitiva: cite o capítulo do marco, não o livro inteiro. Nada desta lista ensina a implementar primitiva; se o aluno se animar com a matemática, o Cryptopals fica para depois do módulo, como passatempo, nunca como código de produção.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `tres-propriedades`**

- **Latacora, *Cryptographic Right Answers*** — latacora.com, 2018 · ~15 min de leitura
  https://www.latacora.com/blog/cryptographic-right-answers/
  A tabela de "use isto, evite aquilo" por necessidade (cifrar, MAC, hash, senha, aleatório, assinatura) que a aula segue; é de 2018, e a edição pós-quântica abaixo atualiza o que mudou.

- **Berkeley CS161, *Symmetric-Key Encryption*** — textbook.cs161.org, livro aberto · ~25 min de leitura
  https://textbook.cs161.org/crypto/symmetric.html
  Confidencialidade definida com rigor, os modos ECB, CBC e CTR, por que ECB vaza padrão e o que acontece quando o IV se repete.

**marco `hash-x-mac`**

- **Berkeley CS161, *Cryptographic Hashes*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/hashes.html
  O que um hash garante e o que não garante, e a menção ao ataque de extensão de comprimento que derruba o "hash do segredo concatenado".

- **Berkeley CS161, *Message Authentication Codes (MACs)*** — textbook.cs161.org, livro aberto · ~20 min de leitura
  https://textbook.cs161.org/crypto/macs.html
  HMAC, a diferença entre integridade e confidencialidade, e a seção de cifra autenticada (AEAD, GCM) que fecha a ponte com o marco seguinte.

- **Node.js, `crypto.timingSafeEqual(a, b)`** — nodejs.org, documentação da API · ~2 min de leitura
  https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b
  A função que a 7.4 vai usar para conferir assinatura de webhook, com o aviso de que ela exige buffers do mesmo tamanho.

**marco `cifra-autenticada`**

- **NIST, SP 800-38D, *Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC*** — csrc.nist.gov, 2007 · referência, não leitura
  https://csrc.nist.gov/pubs/sp/800/38/d/final
  A especificação do GCM; a seção 8 é a fonte do limite de cerca de 2^32 mensagens por chave com nonce aleatório.

- **libsodium, documentação** — doc.libsodium.org · ~10 min a introdução
  https://doc.libsodium.org/
  O exemplo de biblioteca desenhada para não deixar errar: `secretbox`, `box`, `sign` e `pwhash`, sem escolher modo nem tamanho de nonce.

Use a NIST só para sustentar o número do limite; não mande ler. A libsodium entra como contraste com o `node:crypto`, que aceita `aes-256-ecb` sem reclamar.

**marco `assinatura`**

- **Berkeley CS161, *Diffie-Hellman Key Exchange*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/key-exchange.html
  Como dois lados combinam um segredo em canal aberto, e por que isso sozinho não diz com quem se está falando (o gancho da 3.2).

- **Berkeley CS161, *Digital Signatures*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/signatures.html
  Assinatura como o MAC de chave pública: qualquer um verifica, só quem tem a chave privada emite.

- **BBC News, *iPhone hacker publishes secret Sony PlayStation 3 key*** — bbc.com, 05/01/2011 · ~3 min de leitura
  https://www.bbc.com/news/technology-12116051
  O caso do ECDSA com nonce repetido: a Sony usou o mesmo número em toda assinatura, e o grupo que mostrou a falha em dezembro de 2010 tirou a chave privada com álgebra simples.

**marco `aleatoriedade-e-pq`**

- **OWASP, ASVS 5.0, capítulo V11 *Cryptography*** — GitHub, OWASP/ASVS · ~10 min de leitura
  https://github.com/OWASP/ASVS/blob/master/5.0/en/0x20-V11-Cryptography.md
  A régua da aula em forma de requisito: 11.5.1 pede CSPRNG com ao menos 128 bits e avisa que UUID não cumpre; 11.2.2 pede agilidade criptográfica; 11.3.1 a 11.3.3 tratam de ECB e de cifra autenticada.

- **V8, *There's Math.random(), and then there's Math.random()*** — v8.dev, 17/12/2015 · ~5 min de leitura
  https://v8.dev/blog/math-random
  O próprio time do motor do Chrome e do Node explica o gerador por trás do `Math.random` (xorshift128+) e avisa que ele não serve para segurança.

- **Vercel, *Encryption and TLS*** — vercel.com, documentação · ~5 min de leitura
  https://vercel.com/docs/cdn-security/encryption
  O `X25519MLKEM768` ligado por padrão na borda, com a versão de cada navegador que o negocia (Chrome 131, Firefox 132, Safari 26).

- **Google Security Blog, *A new path for Kyber on the web*** — Google, 13/09/2024 · ~5 min de leitura
  https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
  A fonte do Chrome 131 trocando o Kyber de rascunho pelo ML-KEM768+X25519 padronizado.

- **Latacora, *Cryptographic Right Answers: Post-Quantum Edition*** — latacora.com, atualizado em dez/2026 · ~25 min de leitura
  https://www.latacora.com/blog/post-quantum-cryptographic-right-answers/
  O guia de 2018 refeito para o pós-quântico: chave simétrica de 256 bits, X25519MLKEM768 no TLS, ML-DSA para assinatura, e argon2id na frente de scrypt para senha.

- **Latacora, *The post-quantum right answers for December 2026*** — latacora.com, 02/12/2026 · 2 min de leitura
  https://www.latacora.com/blog/post-quantum-right-answers-december-2026/
  A resposta curta ao alerta da NSA: saber onde o TLS termina, ligar o grupo híbrido, começar as assinaturas pelos verificadores difíceis de atualizar, e estar pronto para trocar.

- **CSO Online, *NSA urges immediate post-quantum shift after AI labs report cryptography breakthroughs*** — Gyana Swain, 03/12/2026 · ~5 min de leitura
  https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html
  O relato do alerta com as duas pontas: as agências dizem que os avanços não são ameaça imediata e generalizada, e criptógrafos leem a lista de curvas permitidas como suspeita sobre as de 256 bits; um deles, Valsorda, acha que o ataque roda em computador comum.

- **NIST, FIPS 203, *Module-Lattice-Based Key-Encapsulation Mechanism Standard* (ML-KEM)** — csrc.nist.gov, ago/2024 · referência, não leitura
  https://csrc.nist.gov/pubs/fips/203/final
  O padrão que dá nome ao que o aluno vê no navegador e no testssl: o ML-KEM do X25519MLKEM768.

- **NIST, FIPS 204, *Module-Lattice-Based Digital Signature Standard* (ML-DSA)** — csrc.nist.gov, ago/2024 · referência, não leitura
  https://csrc.nist.gov/pubs/fips/204/final
  O padrão pós-quântico de assinatura; o `ml-dsa-65` do passo opcional do laboratório vem daqui.

Trate o alerta de dezembro com cuidado: o fato é o pedido de acelerar a migração e a frase das agências; a quebra de curvas de 256 bits é leitura de especialistas, não confirmação. Não alimente pânico nem minimize: a ação do dev é a mesma de antes, só mais urgente. Isso muda rápido; antes de citar números ou nomes de curvas, abra as duas páginas da Latacora de novo.

**caso real**

- **Have I Been Pwned, Adobe** — haveibeenpwned.com, adicionado em dez/2013 · 1 min de leitura
  https://haveibeenpwned.com/PwnedWebsites#Adobe
  O registro do vazamento: 153 milhões de contas com senha cifrada e dica em texto claro, e a nota de que a cripto mal feita deixou recuperar muitas senhas.

- **Troy Hunt, *Adobe credentials and the serious insecurity of password hints*** — troyhunt.com, nov/2013 · ~8 min de leitura
  https://www.troyhunt.com/adobe-credentials-and-serious/
  A análise que mostra a mesma senha com o mesmo texto cifrado em contas diferentes, e as dicas (o exemplo é "color") entregando a senha do grupo inteiro.

## Sugeridas

**marco `hash-x-mac`**

- **Computerphile, *Securing Stream Ciphers (HMAC)*** — YouTube, Dr Mike Pound, ago/2017 · 9:24
  https://www.youtube.com/watch?v=wlSG3pEiQdc&hl=en&persist_hl=1
  O truque do cupom desenhado à mão: virar um bit do cifrado muda o texto sem a chave, e o HMAC é o que denuncia; cobre os dois primeiros marcos, para quem nunca viu cripto.

**marco `cifra-autenticada`**

- **Harvard CS50 Cybersecurity, aula 1 "Securing Data", trecho "Secret-Key Cryptography"** — YouTube, canal CS50, 2023 · 1:55:22 no total, trecho de 23 min, de 39:52 a 1:03:21
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=2392s&hl=en&persist_hl=1
  David Malan explica chave secreta do zero, com exemplos visuais, no ritmo de quem nunca viu cripto.

**marco `assinatura`**

- **Harvard CS50 Cybersecurity, aula 1, trechos "Public-Key Cryptography" e "Digital Signatures"** — YouTube, canal CS50, 2023 · trecho de 24 min, de 1:03:21 a 1:27:57
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=3801s&hl=en&persist_hl=1
  Chave pública e assinatura explicadas como continuação do trecho anterior; para quem quer ver o desenho antes da conta.

- **Computerphile, *Secret Key Exchange (Diffie-Hellman)*** — YouTube, Dr Mike Pound, dez/2017 · 8:40
  https://www.youtube.com/watch?v=NmM9HA2MQGI&hl=en&persist_hl=1
  Como dois lados chegam ao mesmo segredo em público, primeiro sem conta nenhuma; a porta de entrada para quem travou na troca de chaves.

- **Hussein Nasser, *The TLS Handshake Explained with Example (the Math)*** — YouTube, 5:40
  https://www.youtube.com/watch?v=64geP_LAZ5U&hl=en&persist_hl=1
  Diffie-Hellman com números pequenos em menos de seis minutos: o curto que cabe pausando a aula no marco.

**marco `aleatoriedade-e-pq`**

- **Harvard CS50 Cybersecurity, aula 1, trecho "Quantum Computing"** — YouTube, canal CS50, 2023 · trecho de 3 min, de 1:52:24 ao fim
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=6744s&hl=en&persist_hl=1
  O resumo de por que o quântico preocupa a cripto de chave pública, sem matemática.

No fechamento, para quem quiser um longo só:

- **MIT Missing Semester, *Lecture 9: Security and Cryptography* (2020)** — YouTube, canal Missing Semester · 1:00:59
  https://www.youtube.com/watch?v=tjwobAmnKTo&hl=en&persist_hl=1
  Hash, KDF, cifra simétrica e assimétrica e chaves SSH na linha de comando; repete a aula de outro ângulo e prepara a 3.3.

Ofereça o Computerphile do HMAC depois da pergunta de conceito do `hash-x-mac` (antes dela, ele entrega a previsão do cupom). No marco `assinatura`, um dos dois curtos, depois da pergunta de aplicação: o Computerphile para quem travou, o Nasser para quem quer a conta. Os trechos do CS50 são para quem pediu ver a ideia desenhada; o de chave secreta tem 23 minutos, então ofereça para depois da aula, não no meio. O Missing Semester só no fechamento, um longo por aula.
