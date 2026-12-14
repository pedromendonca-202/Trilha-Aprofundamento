---
name: aula-3-3
description: Aula 3.3, Senhas: por que senha se deriva e não se cifra, argon2id e scrypt nos parâmetros da OWASP, como um hash rápido cai diante de wordlist e por que o custo por tentativa decide, e como migrar hash antigo. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.3: Senhas: guardar e quebrar

**Goal:** o aluno guarda senha com argon2id (ou scrypt) nos parâmetros recomendados, sabe o que o provedor de autenticação dele usa, migra hash antigo sem pedir reset geral, e prova com números, quebrando hashes que ele mesmo gerou, por que SHA-256 de senha é falha.

Contexto para discorrer, do seu jeito: o sistema não precisa saber a senha, só conferir que a pessoa sabe. Cifrar é guardar de um jeito que volta (a Adobe da 3.1: uma chave vazada e todas as senhas voltam); o certo é derivar com uma função de mão única, e lenta de propósito (KDF de senha). O vazamento que importa é o do banco: quem copia a tabela testa candidatos offline, sem limite de tentativas nem alerta, no hardware dele. Por isso o que decide é o custo de cada tentativa. SHA-256 foi feito para ser rápido: na CPU de um notebook, num processo só, passa de centenas de milhares por segundo, e placas de vídeo fazem bilhões; uma senha que está numa lista de vazadas cai na hora. Sal é um valor aleatório por usuário guardado ao lado do hash: não deixa o ataque mais caro por senha, mas obriga a atacar cada conta separada, anula tabelas pré-computadas e impede ver que duas pessoas têm a mesma senha. Pepper é um segredo único guardado fora do banco (cofre de segredos ou variável do servidor): quem leva só o dump não consegue nem começar; trocar o pepper exige a senha de cada um. Os parâmetros mínimos da OWASP: argon2id com 19 MiB de memória, 2 iterações e paralelismo 1; se não houver argon2id, scrypt com N=2^17, r=8, p=1; bcrypt só em legado, custo 10 ou mais, e com o limite de 72 bytes: o resto é ignorado em silêncio, e "pré-hashear" para contornar cria outra falha (byte nulo no meio do hash corta a entrada); PBKDF2-HMAC-SHA256 com 600.000 iterações só quando FIPS obriga. Memória é o que pesa contra placa de vídeo: cada tentativa precisa dos 19 MiB, e isso limita quantas rodam em paralelo. O formato PHC (`$argon2id$v=19$m=19456,t=2,p=1$sal$hash`) guarda algoritmo e parâmetros junto do hash: é agilidade da 3.1, porque cada linha diz como foi feita. No Node, o `node:crypto` traz `scrypt` e, desde a 24.7, `argon2`; o scrypt com N=2^17 precisa de 128 MiB e estoura o `maxmem` padrão de 32 MiB se ninguém aumentar. Custo também é do servidor: hash lento no login é alvo de negação de serviço, então limite de tentativas (a 4.1) anda junto. Verifique a senha exatamente como digitada: nada de cortar, trocar maiúscula ou remover espaço. Como se ataca: lista de senhas vazadas primeiro, depois a lista com regras (maiúscula no começo, ano no fim, "@" no lugar de "a"), depois força bruta curta; o sal derruba tabelas prontas, mas não salva senha fraca. Quem você terceiriza: o Supabase Auth guarda com bcrypt e aceita importar usuários com hash bcrypt ou argon2 já pronto; o Better Auth usa scrypt do próprio Node. Quem guarda senha num sistema próprio (painel admin, app legado de cliente) é quem decide. Migrar hash velho: no próximo login certo, recalcula com argon2id e troca a linha; quem não volta fica com o hash velho, então ou embrulha o antigo (argon2id do MD5 guardado, sem precisar da senha) ou expira e pede reset dos inativos.

Sala e oficina. A 3.1 já foi dada (hash, sal como valor aleatório, a Adobe): referencie. Fica para depois: política de senha, senha vazada e credential stuffing (4.1), passkeys (4.5), onde guardar o pepper (8.1 e 8.2).

## Marcos

`node .claude/scripts/trilha.js milestone 3.3 <id>`:

- `derivar-nao-cifrar`: ele sabe por que senha se deriva, o que sal e pepper fazem e o que não fazem. *Conceito:* a Academia Ritmo Forte guarda senhas com SHA-256 e um sal por usuário; o banco vaza; o sal salvou alguém? Caça quem acha que sal deixa a senha fraca segura.
- `parametros`: ele escolhe argon2id ou scrypt com os parâmetros da OWASP, conhece a armadilha dos 72 bytes do bcrypt e lê o formato PHC.
- `como-se-quebra`: ele sabe a ordem de um ataque offline (lista, regras, força bruta) e por que o custo por tentativa decide. *Previsão, antes:* quanto tempo um notebook leva para achar, num dump de SHA-256 sem sal, as senhas que estão numa lista de 10 mil? Caça quem acha que quebrar hash exige supercomputador.
- `medir`: ele mediu tentativas por segundo nos dois formatos e explica a diferença em ordens de grandeza.
- `migrar`: ele sabe o que o provedor dele usa e como trocar hash velho sem reset geral. *Aplicação:* um cliente te entrega um sistema com 8 mil usuários em MD5; o que você faz amanhã e o que faz com quem não entra há um ano? Caça quem manda resetar todo mundo ou espera todos logarem.

## Caso real

LinkedIn: hashes de 2012 reapareceram à venda em 2016, 164 milhões de contas, senhas em SHA-1 sem sal; a grande maioria foi quebrada nos dias seguintes à divulgação. Hash rápido e sem sal transformou o vazamento de hashes em vazamento de senhas, que depois serviram para entrar em outros sites (a 4.1). Fonte no `referencias.md`.

## Laboratório

★ Recomendado. Na oficina (`../oficina-seguranca`), só com hashes que ele mesmo gera; nada de hash de terceiro, nem de cliente.

1. `m3/gerar-hashes.mjs` lê as 20 senhas de `m3/senhas-lab.txt` (o kit traz; senhas comuns, de mentira) e grava `sha256.txt` (SHA-256 puro, sem sal) e `argon2id.txt` (pacote `argon2` do npm, ou `crypto.argon2` do Node, com 19 MiB, t=2, p=1, formato PHC).
2. `./kit m3 senhas` entra no contêiner com hashcat em modo CPU e a lista `10k-most-common.txt` do SecLists. Roda `hashcat -m 1400 -a 0 sha256.txt 10k-most-common.txt` e anota quantas caíram e em quanto tempo.
3. Mede tentativas por segundo: `hashcat -b -m 1400` para SHA-256 e `m3/medir.mjs` (quantas verificações argon2id por segundo num núcleo); se quiser, `hashcat -m 34000` contra o argon2id.txt por um minuto e anota quantas caíram.
4. Escreve a tabela: formato, tentativas por segundo, quantas caíram, tempo estimado para percorrer a lista inteira.

Passa se a tabela tem os números dele e ele explica a diferença pelo custo por tentativa (memória e iterações), e diz por que a senha que está na lista cai mesmo no argon2id, só que mais devagar.

Próxima: 3.4, JWT e tokens autocontidos. Gancho: a senha conferiu e o servidor entrega um token; amanhã ele descobre que qualquer um lê esse token, e que um erro na validação deixa qualquer um escrever.
