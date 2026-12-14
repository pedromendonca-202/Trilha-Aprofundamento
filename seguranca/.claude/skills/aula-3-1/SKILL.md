---
name: aula-3-1
description: Aula 3.1, Primitivas criptográficas: o que hash, MAC, cifra autenticada, assinatura e aleatoriedade garantem, os anti-padrões que quebram sistemas e o que o pós-quântico muda para o dev. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.1: Primitivas: o que cada uma garante

**Goal:** o aluno escolhe a primitiva certa para cada necessidade (hash, MAC, cifra autenticada, troca de chaves, assinatura, aleatoriedade), reconhece os anti-padrões que quebram sistemas reais e sabe o que o pós-quântico muda para quem constrói, sem nunca implementar cripto.

Contexto para discorrer, do seu jeito: a regra do módulo é escolher e usar, nunca inventar; o segredo mora na chave, não no algoritmo (Kerckhoffs). Três propriedades: confidencialidade (ninguém lê), integridade (ninguém altera sem ser notado), autenticidade (veio de quem diz). Hash (SHA-256) não tem chave: qualquer um recalcula, então só prova integridade se o próprio hash chegou por canal que o atacante não controla. MD5 e SHA-1 têm colisões práticas e saem de todo uso criptográfico. MAC (HMAC-SHA256) prova integridade e origem a quem tem a chave; como os dois lados têm a mesma chave, não prova a um terceiro quem escreveu. `SHA-256(segredo + corpo)` não é MAC: SHA-2 permite extensão de comprimento (quem vê um hash válido calcula o de uma mensagem maior sem saber o segredo); por isso existe HMAC. Conferir MAC com `===` vaza, pelo tempo, quantos bytes bateram: `crypto.timingSafeEqual` (lança erro se os tamanhos diferem; confira o tamanho antes). É a base do webhook da 7.4. Cifra sem autenticação dá só confidencialidade, e mal: CBC e CTR são maleáveis (troca de bit no texto cifrado vira troca previsível no texto claro) e CBC sem MAC abre o padding oracle; ECB cifra blocos iguais em blocos iguais e desenha o padrão do texto. O certo é AEAD: AES-256-GCM ou ChaCha20-Poly1305, que recusam decifrar o que foi alterado. O nonce de 96 bits do GCM nunca repete com a mesma chave: repetir entrega o XOR dos dois textos claros e permite forjar tags. Nonce aleatório aguenta até cerca de 2^32 mensagens por chave; XChaCha20-Poly1305, com 192 bits, deixa nonce aleatório sem conta. Dado associado (AAD) amarra o contexto: cifrar o CPF com o id da linha como AAD impede copiar o campo cifrado para outra linha. Assimétrica: Diffie-Hellman (X25519) faz dois lados combinarem um segredo sem enviá-lo, e é o que o TLS faz a cada conexão; cifra para chave pública na prática é híbrida (HPKE, sealed box da libsodium). Assinatura (Ed25519, ECDSA P-256, RSA) prova a qualquer um com a chave pública; a pergunta que decide entre MAC e assinatura é se quem verifica pode também emitir. ECDSA com nonce repetido entrega a chave privada (o console PS3, 2010); Ed25519 é determinística e evita isso. Aleatoriedade: `Math.random` do V8 (xorshift128+) é previsível a partir de saídas observadas; segredo, token, nonce e ID de reset saem de `crypto.randomBytes`, `crypto.randomUUID` ou `crypto.getRandomValues`, com 128 bits ou mais; UUIDv7 carrega horário e não é segredo. O `node:crypto` é baixo nível e aceita `aes-256-ecb` sem reclamar; libsodium e o nome `hazmat` da pyca existem para dificultar o erro. Pós-quântico: um computador quântico grande quebra RSA e curvas elípticas (troca de chaves e assinatura) pelo algoritmo de Shor; simétrica só perde margem, por isso chave de 256 bits. Quem grava tráfego hoje decifra depois ("guardar agora, decifrar depois"), então a troca de chaves vem primeiro: o grupo híbrido X25519MLKEM768 (ML-KEM, FIPS 203) é oferecido pelo Chrome desde o 131, pelo Firefox e pelo OpenSSL 3.5. Em dezembro de 2026 a NSA mandou sistemas de segurança nacional acelerarem a migração, citando descobertas relatadas por laboratórios de IA; as agências disseram que não há ameaça imediata e generalizada, e a leitura de criptógrafos como a Latacora (provável avanço contra curvas de 256 bits, inclusive Curve25519) é interpretação, não fato confirmado. O que muda para o dev: híbrido ligado onde o TLS termina, ML-DSA (FIPS 204) no radar para assinaturas de longa vida e agilidade criptográfica: algoritmo e versão da chave em configuração e no próprio dado cifrado (`v1:`), para trocar num lugar só.

Sala e oficina. A 1.1 já contou o caso da chave da Microsoft pela cascata: referencie (a chave importa mais que o algoritmo). Fica para depois: TLS (3.2), senha (3.3), JWT (3.4), verificação de webhook (7.4), gestão e rotação de chaves (8.2).

## Marcos

`node .claude/scripts/trilha.js milestone 3.1 <id>`:

- `tres-propriedades`: ele diz qual propriedade cada primitiva dá e qual não dá. *Previsão, antes:* a Doceria Pé de Moleque manda no link o cupom `DESC10` cifrado com AES em modo CTR, sem MAC; o cliente não lê o cupom, mas consegue transformá-lo em outro cupom válido sem saber a chave? Caça quem acha que cifrar garante integridade.
- `hash-x-mac`: ele sabe por que hash não tem chave, por que HMAC e não hash do segredo concatenado, e por que a comparação é em tempo constante. *Conceito:* se o atacante não sabe o segredo, por que `SHA-256(segredo + corpo)` não serve para assinar um webhook? Caça quem acha que esconder a chave dentro do hash basta.
- `cifra-autenticada`: ele escolhe AES-GCM ou ChaCha20-Poly1305 de biblioteca padrão, sabe o que o nonce repetido faz, o que a AAD amarra e por que ECB e CBC sem MAC quebram.
- `assinatura`: ele separa troca de chaves, cifra para chave pública e assinatura, e decide entre MAC e assinatura. *Aplicação:* o app dele emite um token que três parceiros precisam conferir, e nenhum deles pode emitir; HMAC ou assinatura, e por quê? Caça quem distribui a chave HMAC para quem só devia verificar.
- `aleatoriedade-e-pq`: ele sabe de onde sai todo valor secreto, o que o quântico ameaça primeiro, o que o alerta de dezembro de 2026 diz e não diz, e o que é agilidade criptográfica no sistema dele.

## Caso real

Adobe, outubro de 2013: 153 milhões de contas vazaram com senha **cifrada**, não derivada, sob uma chave só e de forma determinística, ao lado da dica da senha em texto claro. Ninguém precisou quebrar a chave: a mesma senha gerava o mesmo texto cifrado em todas as contas, então bastava agrupar por texto cifrado e ler as dicas para descobrir a senha de cada grupo. Troy Hunt mostrou com a dica "color": os três maiores grupos só podiam ser "red", "green" e "blue", e cada senha descoberta valia para todas as contas do grupo. Lição: cifra determinística vaza igualdade, e senha não se cifra, se deriva (a 3.3). Fontes no `referencias.md`.

## Laboratório

Na oficina (`../oficina-seguranca`), curto e opcional; só `node:crypto`, sem pacote. Ele escreve `m3/cripto.mjs` (pode pedir ao agente da oficina, mas explica cada linha aqui):

1. Chave de 32 bytes de `randomBytes`, nonce de 12 bytes novo por mensagem; cifra `pedido 1042: R$ 89,90` com AES-256-GCM e AAD `loja:7`; guarda nonce, texto cifrado e tag; decifra de volta.
2. Troca um bit do texto cifrado e decifra: a chamada `final()` lança erro. Restaura o bit, troca a AAD para `loja:8`: falha também.
3. Gera um par Ed25519 (`generateKeyPairSync('ed25519')`), assina `versao 1.4.2`, verifica (`true`), troca um caractere e verifica de novo (`false`).
4. Agilidade, opcional: troca a string `'ed25519'` por `'ml-dsa-65'` (o Node 24 da oficina já gera) e compara o tamanho das assinaturas.

Passa se a saída colada mostra a decifração certa, as duas adulterações recusadas (byte e AAD) e a assinatura alterada recusada, e ele explica por que o passo 2 falharia em silêncio com CBC.

Próxima: 3.2, TLS, certificados e PKI. Gancho: tudo de hoje se junta numa conexão HTTPS; amanhã ele vê, contra o próprio domínio, qual troca de chaves foi negociada e o que o TLS não esconde.
