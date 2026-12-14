---
name: aula-8-2
description: Aula 8.2, Vazou. O roteiro de segredo vazado na ordem certa (conter, rotacionar, confirmar, investigar, limpar, avisar), rotação com duas chaves e raio de explosão, credencial curta e federada por OIDC, gestão de chaves com envelope e o inventário criptográfico, e a chave de LLM com teto de gasto. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.2: Vazou: rotação, gestão de chaves e inventário criptográfico

**Goal:** o aluno executa o roteiro de segredo vazado na ordem certa, com a rotação antes da limpeza e a confirmação de que a chave velha morreu, desenha o sistema para que uma chave vazada alcance pouco e possa ser trocada sem derrubar nada, troca chave estática por credencial curta onde dá, e mantém o inventário de onde cada chave, algoritmo e certificado mora, quem usa e quando vence.

Contexto para discorrer, do seu jeito: o `.env` foi para o repositório público, e o impulso é apagar, reescrever o histórico e dar force-push. Nada disso desfaz: o valor já foi copiado por clones, forks e robôs que varrem o GitHub (8.1). Esconder não é revogar; o que importa acontece no provedor da chave, não no git.

O roteiro, em ordem. Primeiro, conter: se o segredo continua saindo (está no bundle publicado, no log que continua sendo escrito), feche a torneira, senão a chave nova vaza no próximo deploy. O guia do Supabase diz isso com todas as letras: corrija a causa antes de rotacionar. Segundo, rotacionar: criar a nova, pôr em todos os componentes, revogar a velha. Com abuso em curso, revogue já e aceite a queda: minutos fora do ar custam menos que o banco lido. Terceiro, confirmar que a velha morreu: uma chamada com ela tem de voltar 401; no Supabase, a secreta apagada some da lista e as legadas aparecem com `enabled: false`. Rotação sem confirmação é desejo. Quarto, investigar uso, desde a primeira exposição e não desde a descoberta: logs do provedor, billing, logs do Postgres e da API, criação de usuário ou de chave nova pelo atacante (persistência). Quinto, limpar o histórico, se ainda quiser: com `git filter-repo` e pedido de remoção de cache ao GitHub; depois da rotação, isso é higiene, não defesa. Sexto, avisar: o dono da conta (às vezes o cliente), quem depende da chave e, se houve acesso a dado pessoal, o caminho da 13.2 e da 14.1.

Duas chaves e raio de explosão (revisão curta; a mecânica de rotação sem queda é da Infraestrutura 8.3, quem fez pula). Trocar sem parar exige que, por um tempo, a velha e a nova valham juntas: cria, distribui, confirma, revoga. A `service_role` legada era ruim de rotacionar: um JWT assinado pelo segredo do projeto, cuja troca derrubava todos de uma vez; as secretas novas são várias e independentes. O ponto da Segurança é o raio de explosão, o que um segredo vazado alcança. Uma chave por componente (o worker de notificações, a rota de webhook, o job de relatório), por ambiente e, quando você entrega para vários clientes, por cliente. Vazou a do worker, troca-se a do worker. Chave compartilhada faz de toda rotação uma parada geral, e quem tem medo de parar não rotaciona.

Credencial curta e federada (montar é da Infraestrutura 8.3 e 11.1; aqui, por que tira o prêmio do atacante). Com OIDC, o workload (a função na Vercel, o job do GitHub Actions) recebe um token assinado que diz quem ele é, projeto, ambiente, repositório, branch, e troca esse token na nuvem por uma credencial que vale minutos, só se as regras de confiança baterem. Não há chave guardada para vazar nem para rotacionar; quem rouba o token roubou minutos e um escopo. Segredo dinâmico é a mesma ideia no banco: o cofre cria um usuário de Postgres por pedido, com prazo, e o apaga depois.

Gestão de chaves. Toda chave tem ciclo de vida: geração, distribuição, guarda, período de uso, rotação, comprometimento, destruição. Onde mora muda o que vaza: no KMS, a chave não sai do serviço, você pede para ele cifrar; no cofre, sai para quem tem permissão, com registro; em variável de ambiente, sai para qualquer código do processo. Envelope encryption: cada dado é cifrado com uma chave de dados, e a chave de dados é cifrada pela chave-mestra que vive no KMS; trocar a mestra é recifrar chaves pequenas, não o banco inteiro. Cifrar uma coluna no Postgres só protege se a chave não estiver no mesmo banco nem no mesmo backup: backup cifrado com a chave ao lado é backup aberto. Para segredo que precisa estar no repositório, sops cifra só os valores de um YAML, JSON ou `.env`, mantendo as chaves legíveis no diff, com age como chave. O inventário criptográfico é a tabela que responde, para cada item: o que é (chave, certificado, segredo), algoritmo e tamanho, onde mora, quem usa, quem pode rodar, quando vence, quando foi rotacionado, dono. Ele é também o plano de migração pós-quântica (3.1): não se troca o que não se sabe que existe.

Chave de LLM. Ela é dinheiro: quem a tem gasta a sua cota e o seu cartão. Teto de gasto configurado no provedor (não no seu código, que o atacante não usa), chave por ambiente e por cliente, e alerta de consumo que chega a uma pessoa. O primeiro sinal de vazamento costuma ser a fatura.

Sala, sem oficina; a prática é a fluência. A 3.1, a 7.4 e a 8.1 já foram dadas: referencie. Fica para depois: o CI com segredo e OIDC no deploy (8.6), resposta a incidente (13.2), quais campos cifrar e chave por tenant (Arquitetura 6.5).

## Marcos

`node .claude/scripts/trilha.js milestone 8.2 <id>`:

- `rotacionar-primeiro`: ele sabe a ordem (conter, rotacionar, confirmar, investigar, limpar, avisar) e por que limpar não é defesa. *Previsão, antes:* a chave secreta do Supabase de um cliente foi commitada num repositório público às 14h; você viu às 18h. Qual é o primeiro comando, e o que reescrever o histórico às 18h05 resolve? Caça quem começa pelo `git filter-repo`.
- `duas-chaves`: ele sabe trocar com a velha e a nova válidas por um tempo, e confirmar antes de revogar.
- `raio-de-explosao`: ele separa chave por componente, ambiente e cliente. *Aplicação:* uma agência atende doze clientes com uma única chave do provedor de LLM no `.env` de todos os projetos. Vazou de um deles. O que acontece com os outros onze, e como você desenha da próxima vez? Caça quem só pensa no cliente que vazou.
- `oidc`: ele explica por que credencial curta e federada tira o prêmio de quem rouba.
- `inventario-cripto`: ele sabe o que entra no inventário, onde cada chave deve morar e por que backup cifrado com a chave ao lado não protege. *Conceito:* por que envelope encryption torna a rotação da chave-mestra barata? Caça quem acha que trocar a chave-mestra é recifrar todos os dados.

## Caso real

CircleCI, dezembro de 2022 a janeiro de 2023: malware no notebook de um engenheiro roubou uma sessão de SSO já validada com 2FA (a 4.2 volta aqui). O atacante exfiltrou variáveis de ambiente, tokens e chaves de clientes; estavam cifrados em repouso, mas a chave foi tirada de um processo em execução. A CircleCI mandou todos os clientes rotacionarem todos os segredos guardados lá e investigarem atividade desde 16 de dezembro até a própria rotação, revogou tokens de projeto, rotacionou os OAuth do GitHub e do Bitbucket e publicou um script para listar o que cada cliente tinha guardado. Lições: cifra em repouso não protege de quem lê o processo; a investigação começa na exposição; e quem não sabia que segredos tinha lá precisou de um script, que é o inventário que faltava.

## Fluência

Em texto, aqui. Ele escolhe um sistema dele e escreve: (1) o roteiro de vazamento da chave secreta do Supabase e (2) o da chave do provedor de LLM, cada um com os passos na ordem, onde clicar ou que comando rodar, como confirmar que a velha morreu e que logs olhar, com a janela de tempo; e (3) o inventário criptográfico desse sistema, em tabela, com chaves, segredos de webhook, chave de assinatura de JWT, certificados e o que mais houver. Você confere se é o sistema dele e pergunta o que estiver vago ("onde você vê o uso da chave velha?"). Passa se a rotação vem antes de qualquer limpeza, há um passo explícito de confirmação da revogação e um de investigação de uso com janela começando na exposição, e todo item do inventário tem dono e vencimento (ou "não vence", dito). Registre com `fluencia 8.2 passou|nao-passou <tentativas>`.

Próxima: 8.3, Dependências: código de terceiros com seus privilégios.
