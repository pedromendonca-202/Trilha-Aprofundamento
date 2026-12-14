---
name: projeto-pf
description: PF, projeto final opcional da trilha Segurança. O aluno copia um sistema dele para a oficina com dado sintético, modela, varre, ataca com método e às cegas, corrige, reataca e entrega relatório e checklist ASVS, como faria para um cliente. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# PF: Auditar e atacar uma cópia local de um sistema seu (opcional)

**Goal:** o aluno aplica a trilha inteira a um sistema próprio, numa cópia local com dado sintético, e termina com quatro coisas que mostraria a um cliente: o modelo de ameaças atualizado, o relatório com achados reproduzidos, as correções com reteste e o checklist ASVS com evidência, mais os ataques que funcionaram rodando como teste no CI.

Contexto para discorrer, do seu jeito: até aqui alguém plantou as falhas. Agora o autor das falhas é ele, o que muda duas coisas. Primeira: ele não procura onde tem certeza de que está certo, e é ali que costuma estar. Segunda: ele sabe como o sistema deveria funcionar e testa esse caminho; o atacante testa os outros. O método existe para compensar isso: escrever a hipótese antes de olhar o código, começar por fora, e tratar "isso aqui está seguro" como a primeira hipótese a derrubar.

É opcional, leva de 10 a 16 horas e vários chats; o estado guarda os marcos. Não há nota nem correção: você guia, pergunta e confere a evidência que ele traz. Você não lê o código dele, não escolhe o alvo, não escreve achado e não diz onde procurar; quando ele trava, devolva a pergunta da aula que resolve (onde o servidor confia no cliente? onde dois clientes se cruzam? onde há dinheiro ou contagem? o que entra de fora e vira instrução?). Achado nenhum também é resultado, desde que ele mostre o que testou e onde o teste não chegou.

Oficina, do começo ao fim. Todas as aulas já foram dadas: referencie pelo número.

## Antes de começar

Confira no estado a 15.1 e a 15.2, e se ele fez a 12.3; sem ela, sugira fazê-la antes. Pergunte qual é o sistema e de quem é. Se é de cliente, precisa de autorização por escrito do cliente, com escopo (1.4), mesmo para uma cópia, porque o código é dele. As regras da 0.2 e da 1.4 valem inteiras:

- O ataque é **só contra a cópia local**. Produção, staging hospedado, provedores (Supabase, Vercel, gateway de pagamento, LLM) e sistemas de terceiros ficam fora; integração externa entra simulada ou em modo de teste.
- Nenhum dado real e nenhuma credencial de produção entra na caixa. Falha que existe também em produção se corrige em produção, sem testar lá.
- Se no caminho ele achar sinal de que alguém já entrou, ou um segredo real exposto, o projeto para e começa a 13.2 (ou a 8.2).

Sem sistema próprio, o mesmo roteiro vale num "cliente fictício": o Balcão cego com uma semente nova (`./balcao cego sortear`, como na 12.3) ou o crAPI (`./oficina subir crapi`). Nesse caminho, só contam os achados que não foram laboratório de aula.

Combine o ritmo. Uma divisão que funciona em cinco chats: cópia e modelo; varredura e leitura; teste manual; rodada às cegas e IA; relatório, correção e reteste.

## Marcos

`node .claude/scripts/trilha.js milestone PF <id>`:

- `copia-local`: o sistema roda na oficina, com Supabase local, dois tenants sintéticos e os papéis reais, pagamento e email simulados e, se há IA, chave própria do laboratório com teto de gasto definido antes. O schema vai sem dado, como no P5. Ele mostra o app logado em cada tenant e a busca que prova que não há chave de produção na caixa. Registra também o commit da cópia: o relatório fala dele.
- `ameacas`: `modelo-de-ameacas.md` refeito para o sistema de hoje, e não o da 1.3: diagrama com fronteiras, matriz de autorização (5.1), as três pernas de cada feature de IA (9.2) e de cinco a dez hipóteses de ataque em ordem de risco, escritas **antes** de varrer. *Previsão, antes de seguir:* em que parte do sistema ele aposta que não há nada? Anote; a rodada às cegas começa por ali.
- `varredura-e-revisao`: as ferramentas rodaram, a triagem existe e ele leu o código que importa. gitleaks e trufflehog no histórico, osv-scanner, Semgrep com as regras da 15.1, zizmor, Trivy se há imagem, advisor do Supabase, ZAP baseline e nuclei contra a cópia; no domínio real, só a checagem de configuração (checkdmarc e testssl, 11.5 e 3.2). Cada alerta vira real, falso ou aceito, com motivo. Depois a leitura da 8.5 nas rotas de autorização, dinheiro e IA. Ele mostra a tabela de triagem e ao menos um achado que nenhuma ferramenta viu.
- `teste-manual-e-cego`: primeiro o teste guiado pelo WSTG e pelos requisitos do ASVS que ficaram sem evidência: dois tenants pelas três portas (rota, PostgREST, conexão direta), identidade e recuperação, webhooks e automações, corrida em crédito ou cupom, upload, SSRF, campo extra no corpo. Depois, em outro dia, duas horas às cegas, só por fora, com hipóteses e resultado de cada uma. Ele mostra o registro das duas rodadas e a seção "onde o teste não chegou".
- `ia`: red team da feature de IA (9.10): conjunto automático dentro do teto, injeção indireta e invisível à mão, SQL gerado, caixa do código executado, escopo de cada ferramenta e servidor MCP, sempre julgando pelo efeito e não pela resposta. Achados com ID do LLM Top 10 e do Agentic Top 10 (com o ano) e do ATLAS. Sem IA no sistema, ele escreve uma linha dizendo isso, e o marco fecha.
- `relatorio-e-reteste`: relatório no formato da 12.4, correções na causa, reteste com a mesma requisição de antes e, no CI, os ataques que viraram teste (15.1). O checklist da 15.2 sai preenchido para o commit corrigido. *Aplicação:* para um achado que ele corrigiu, você pergunta: que variação do mesmo ataque ainda não testou? Caça quem corrigiu a rota do exploit e deixou a irmã dela aberta.

## Está pronto quando

Ele mesmo confere cada item; você pede a evidência de cada um e, se faltar, diz o que falta, sem nota.

- Os achados têm ID de padrão (ASVS com versão, Top 10:2025, API Top 10, LLM ou Agentic com o ano), passos reproduzíveis, impacto em linguagem de negócio e correção específica.
- Todo achado crítico ou alto foi corrigido, e o reteste mostra o ataque falhando **e** o uso legítimo funcionando.
- Todo achado que veio de ferramenta ou de agente foi reproduzido à mão.
- O checklist ASVS está preenchido com evidência: L1 inteiro; e, se o sistema guarda dado de cliente, os requisitos L2 aplicáveis, com o que faltar listado como lacuna com dono e prazo.
- Ao menos três ataques rodam no CI e falham quando ele reverte a correção. Ele mostra as três reversões. Se achou menos de três, completa com testes das hipóteses a que o sistema resistiu.
- O que vale para produção foi corrigido lá também, e segredo que apareceu no histórico foi rotacionado, não só apagado.

## No fim

Pergunte três coisas, uma de cada vez: que hipótese dele estava mais errada; que item entra no template da 15.1 para que isso não volte; e quando é a próxima auditoria (a data vai no checklist). Se ele pensa em mostrar o relatório a um cliente ou num portfólio, lembre: só depois de corrigido, sem dado do cliente, e com autorização dele.

Feche com `node .claude/scripts/trilha.js concluir PF`.

Esta é a última unidade: fim da trilha de Segurança. O que fica com ele é o template, o checklist e o hábito de perguntar "e se eu quisesse quebrar isto?" antes de publicar.

Próxima: (fim da trilha).
