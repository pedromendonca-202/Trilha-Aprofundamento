---
name: aula-4-1
description: Aula 4.1, Login, política de senha e credential stuffing; a política da NIST 800-63B-4, senha vazada por k-anonimato, limite de tentativas que freia o robô sem trancar a vítima e respostas que não dizem quem tem conta. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.1: Login, política de senha e credential stuffing

**Goal:** o aluno separa autenticar de autorizar, aplica a política de senha da NIST 800-63B-4 no lugar das regras de composição, bloqueia senha vazada sem mandar a senha a ninguém, implementa uma regra de antiautomação por conta e por IP que freia o robô sem trancar o dono, e deixa login, cadastro e reset respondendo igual para conta que existe e que não existe.

Contexto para discorrer, do seu jeito: abra o módulo pelo vocabulário. Identificar é dizer quem você diz ser (o email); autenticar é provar; autorizar é decidir o que a conta pode fazer, e isso é o M5. Fator é tipo de prova: algo que você sabe, tem ou é. Dois do mesmo tipo são um fator só: senha mais "nome do primeiro pet" é saber duas vezes. O mapa do módulo é o mapa do account takeover: a porta da frente (hoje), o que ela entrega (sessão, 4.2), o login delegado (4.3 e 4.4), o segundo fator (4.5) e a porta dos fundos (recuperação, 4.6). E conta padrão (o `admin`/`admin` do seed que foi para produção) é senha publicada.

A NIST 800-63B-4 (julho de 2025) virou a política de cabeça para baixo, e cada regra tem um porquê. Senha que é fator único tem no mínimo 15 caracteres (8 quando faz parte de MFA); o sistema aceita ao menos 64 e qualquer caractere imprimível, espaço e Unicode. É proibido exigir composição (maiúscula, número, símbolo) e troca periódica: gente sob regra produz variações previsíveis (`Clinica@2026`, depois `Clinica@2027`), e quem ataca conta com elas. A troca é obrigatória só com indício de comprometimento. No lugar da regra entra a lista de bloqueio: senhas de vazamentos, palavras de dicionário e palavras do contexto (o nome do produto, o nome de usuário), dizendo ao usuário por que recusou. O campo é `type=password`; aceitar gerenciador e preenchimento automático é obrigatório, e colar, recomendado; dica e pergunta de segurança, proibidas. A doc do Supabase ainda sugere exigir dígitos, maiúsculas e símbolos; siga a norma.

Senha vazada sem vazar a senha: a API Pwned Passwords usa k-anonimato. O servidor manda só os 5 primeiros caracteres hexadecimais do SHA-1 da senha candidata e recebe todos os sufixos com esse prefixo, com a contagem; a comparação é local. Com o cabeçalho `Add-Padding`, toda resposta vem com 800 a 1.000 linhas, para o tamanho não denunciar o prefixo. O SHA-1 aqui é chave de busca, não armazenamento. No Supabase, a proteção contra senha vazada existe a partir do plano Pro; no gratuito, a checagem vai na sua rota de cadastro e de troca.

Credential stuffing não é força bruta. Força bruta tenta muitas senhas numa conta; *password spraying*, uma senha comum em muitas contas; stuffing, pares email e senha vazados de outro site, apostando no reúso, com listas frescas de infostealers. Limite só por IP não segura: o ataque vem de milhares de IPs, cada um com poucas tentativas. Limite só por conta vira arma: o atacante tranca a vítima de propósito. A NIST fixa o teto: no máximo 100 falhas seguidas por conta, e aí a senha é desativada e tem de ser religada à conta (na prática, recuperação). Desafio antirrobô, espera que cresce de 30 segundos a uma hora e sinais de risco são complementos, para o atacante dificilmente trancar o dono. O desenho da aula é uma escolha em cima disso: contador por par conta e IP com atraso progressivo e fricção por conta muito antes do teto; o sucesso zera o contador. O que acontece no teto fica escrito na regra. No stack dele: o limite padrão do Supabase Auth local é de 30 logins e cadastros a cada 5 minutos por IP, e se o login passa pela rota de servidor, o IP que o Auth vê é o do servidor, não o do usuário. Por isso a regra de antiautomação é escrita: é ela que o teste confere.

Enumeração é a conta que existe se denunciando: mensagem diferente ("senha errada" contra "usuário não encontrado"), status, redirecionamento ou tempo. O tempo é o mais esquecido: a rota que consulta o perfil antes de chamar o Auth devolve em milissegundos quando o email não existe, e só gasta o hash lento da 3.3 quando existe. A correção faz o mesmo trabalho nos dois caminhos. No cadastro, "email já cadastrado" vira a mesma tela de sempre e um email para o dono ("você já tem conta"); no reset, "se existir uma conta, enviamos o link". O custo é de experiência e depende do produto: numa clínica de estética, saber que alguém é paciente já é vazamento.

Sala e oficina. A 2.1 (Repeater) e a 3.3 (hash de senha e custo) já foram dadas: referencie. Fica para depois: sessão (4.2), MFA (4.5), reset (4.6), rate limit além do login e bots (7.3), alerta de stuffing (13.1).

## Antes de começar

Pergunte como o login dos sistemas dele funciona: Supabase Auth direto do navegador, rota própria no servidor ou outro provedor. O exemplo da aula sai disso.

## Marcos

`node .claude/scripts/trilha.js milestone 4.1 <id>`:

- `fatores`: ele separa identificar, autenticar e autorizar, e conta fatores por tipo. *Conceito:* um app pede senha e depois "nome da sua primeira escola"; quantos fatores são? Caça quem conta etapas em vez de tipos de prova.
- `politica-nist`: ele sabe a política da 800-63B-4 e o porquê de cada regra, inclusive quando a ferramenta sugere o contrário. *Previsão, antes:* uma clínica exige maiúscula, número e símbolo e troca a cada 90 dias; que senha a recepcionista estará usando daqui a um ano? Caça quem acha que regra de composição deixa a senha mais forte.
- `senha-vazada`: ele explica o k-anonimato e onde a checagem mora no plano dele.
- `stuffing`: ele diferencia força bruta, spraying e stuffing e desenha o limite por conta e por IP com atraso progressivo. *Aplicação:* o login recebe 40 mil tentativas de 3 mil IPs, cada IP com dez emails diferentes; qual limite segura e qual tranca a dona da loja? Caça quem confia só no limite por IP ou tranca a conta em poucos erros.
- `enumeracao`: ele sabe as quatro formas de a conta se denunciar, o tempo inclusive, no login, no cadastro e no reset.

## Caso real

Snowflake, 2024 (Mandiant, 10/06/2024): o grupo UNC5537 entrou em instâncias de clientes da Snowflake com credenciais roubadas por infostealers, algumas de 2020; cerca de 165 organizações foram notificadas. As três causas listadas são de identidade: contas sem MFA, credenciais nunca trocadas, nenhuma lista de redes permitidas. Par fresco passa por qualquer política de senha; o que corta é MFA (4.5) e limite.

## Laboratório

Na oficina, contra o login do Balcão.
1. Escreva a regra de antiautomação do login em três linhas: o que se conta, por qual chave (conta, IP, par), e o que acontece em cada limite.
2. Com a lista sintética de 1.000 pares do kit, um script (o agente da oficina pode escrever) dispara contra o login do Balcão, de dentro do contêiner atacante do kit (`./balcao atacante`, que tem IP próprio), e mede o tempo de cada resposta, separando emails que existem no seed dos que não existem. Anote as medianas, as mensagens e os status.
3. Corrija: mensagem e status únicos, o mesmo trabalho nos dois caminhos, contador por conta e IP com atraso progressivo, fricção por conta antes do teto.
4. Repita o script e, durante o ataque, entre como a dona da conta-alvo pelo navegador de laboratório.

Passa se a diferença de mediana entre existe e não existe ficou dentro do ruído, a taxa do script caiu pelo atraso, e a dona entrou com a senha certa durante o ataque. Ele traz as três linhas, os números de antes e depois e o diff da correção; `./balcao conferir 4.1` confirma de fora.

Próxima: 4.2, Sessões no seu stack. Gancho: o login deu certo; o que ele entrega ao navegador agora vale tanto quanto a senha, e é isso que o CircleCI perdeu.
