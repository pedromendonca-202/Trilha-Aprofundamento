---
name: aula-7-6
description: Aula 7.6, lógica de negócio e pagamentos, do fluxo como máquina de estados e dos números que o cliente manda aos limites do negócio escritos e impostos no banco, ao checkout hospedado e à confirmação de transação. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.6: Lógica de negócio e pagamentos

**Goal:** o aluno acha falhas de lógica que nenhum scanner acha (etapa pulada, número negativo, arredondamento, limite só na tela, plano trocado sem pagar), escreve os limites do negócio por usuário e no total e impõe cada um no servidor ou no banco, nunca toca em dado de cartão porque usa checkout hospedado com o webhook como fonte da verdade, e reconfirma ação de alto risco mostrando o que muda e quanto.

Contexto para discorrer, do seu jeito: abra pela definição. Em SQLi o código faz algo que ninguém escreveu; em falha de lógica faz exatamente o que foi escrito, e a regra é que permite o abuso. O scanner não acha: a requisição é perfeita, e só quem sabe a intenção do negócio vê que "quantidade = -3" não devia existir. O atacante pensa em suposições: o que o dev supôs que o usuário nunca faria? Pular uma tela, repetir um passo, mandar um número que a tela não deixa digitar, chamar a API sem a tela.

O fluxo como máquina de estados. Um pedido passa por rascunho, aguardando pagamento, pago, enviado. Cada transição é permitida a partir de um estado, por um ator. O erro clássico é a etapa que confia que a anterior aconteceu: a página de sucesso do pagamento que marca o pedido pago porque o navegador chegou em `/sucesso?pedido=42`; o onboarding que libera o painel porque o cliente "passou" pela verificação de email; o lab da PortSwigger em que pedir a confirmação do pedido direto, sem pagar, conclui a compra. Defesa: o servidor guarda o estado e cada rota confere o anterior. No Postgres a transição vira condição: `UPDATE pedidos SET status = 'pago' WHERE id = $1 AND status = 'aguardando_pagamento'`, e zero linhas afetadas é recusa. A mesma linha já protege contra a corrida da 7.7.

Números e combinações. Quantidade negativa soma desconto ao carrinho; quantidade fracionária num item que se vende inteiro; inteiro que estoura e vira negativo (o "low-level logic flaw" da PortSwigger). Dinheiro em `float` erra centavo (0,1 + 0,2 não é 0,3 em ponto flutuante): guarde centavos em inteiro ou `numeric`, e decida onde arredonda (por item ou no total muda o valor de um desconto de 33%). Moeda vinda do cliente, preço vindo do cliente (a 2.1 já mostrou o checkout do Balcão gravando o preço do corpo). Combinações que não fazem sentido: entrega antes do pedido, cupom de primeira compra no décimo pedido, troca de plano que mantém o recurso do plano maior. Valide na fronteira (zod com `.int().positive().max()`, 7.1) e no banco (`CHECK (quantidade > 0)`), porque a Server Action não é a única porta: com Supabase, o cliente fala com o PostgREST direto com o JWT dele.

Limites do negócio por escrito. "Plano grátis: até 3 lojas, 100 créditos de IA por mês, 5 convites pendentes; no total, no máximo 1.000 contas grátis por dia." Por usuário e no total, porque o abuso automatizado (7.3) burla o limite por usuário criando usuários. O documento é o que o teste confere: cada linha vira um teste que chama a API sem a tela. Limite que existe só no botão desabilitado não existe. No Supabase, o lugar é o banco: trigger `BEFORE INSERT` que conta as lojas do dono, ou policy com `WITH CHECK` que consulta a contagem. Avise já: contar e inserir são dois passos, e duas criações simultâneas leem ambas "2 lojas"; a trava fica para a 7.7.

Pagamentos. Checkout hospedado (Stripe Checkout, Mercado Pago, Asaas) leva o número do cartão para a página do provedor: ele nunca passa pelo seu servidor, e a parte do PCI DSS que cabe a você encolhe muito, embora não zere (a responsabilidade é compartilhada e o lojista atesta conformidade todo ano). O preço vai do servidor para a sessão de checkout pelo ID do produto, nunca do corpo. A fonte da verdade é o webhook verificado (7.4), não a página de retorno: o cliente pode pagar e perder a conexão antes de ela carregar, e quem forja `?status=pago` não pagou nada. A própria Stripe avisa que a função que entrega o pedido pode ser chamada várias vezes, inclusive ao mesmo tempo, para a mesma sessão: idempotência e reconsulta do objeto na API do provedor. Teste grátis abusado é a mesma pessoa com emails novos; a fricção é exigir meio de pagamento e limitar por cartão. Chargeback é o titular contestando a compra no banco: o dinheiro volta, você paga a tarifa, e fraude com cartão roubado vira chargeback semanas depois.

Confirmar a transação. Ação de alto risco (trocar a conta bancária de repasse, transferir créditos entre lojas, apagar a loja) pede reconfirmação que mostra o que muda e quanto, o princípio "o que você vê é o que você assina" da OWASP. A confirmação fica amarrada aos dados exatos: o código emitido para "R$ 100 para a conta X" não autoriza "R$ 1.000 para a conta Y", vale uma vez e expira. O ataque é trocar o dado entre a confirmação e a execução, por isso o servidor guarda o que foi confirmado e executa isso, não o que chega depois.

Sala e oficina. A 2.1 (preço do corpo), a 5.1 (autorização), a 7.1 (schema), a 7.3 (abuso automatizado) e a 7.4 (webhook) já foram dadas: referencie. Fica para depois: corrida no limite e no cupom (7.7), confiabilidade do webhook com fila e deduplicação (Arquitetura 3.3), revisão de código (8.5).

## Marcos

`node .claude/scripts/trilha.js milestone 7.6 <id>`:

- `maquina-de-estados`: ele desenha o fluxo como estados e transições e faz cada rota conferir o estado anterior no servidor. *Previsão, antes:* depois do pagamento, o provedor manda o cliente para `/sucesso?pedido=42`, e essa página marca o pedido como pago. O que um cliente que nunca pagou faz? Caça quem acha que a página de retorno só é alcançada por quem passou pelo pagamento.
- `numeros`: ele testa negativo, zero, fração, estouro e arredondamento, e guarda dinheiro em centavos inteiros. *Conceito:* o carrinho valida que o total é maior que zero. Isso impede o abuso da quantidade negativa? Caça quem valida o total e esquece cada item.
- `limites-escritos`: ele escreve os limites por usuário e no total e impõe cada um no banco ou no servidor, com teste que chama a API sem a tela.
- `checkout-hospedado`: ele não toca no cartão, manda o preço do servidor e trata o webhook verificado como fonte da verdade, com entrega idempotente. *Aplicação:* uma escola de idiomas vende pacotes de 10 aulas; como você monta a compra para que nem o preço nem a liberação das aulas dependam do que o navegador manda? Caça quem libera as aulas na página de retorno ou monta o valor no frontend.
- `confirmar-transacao`: ele reconfirma ação de alto risco mostrando o que muda e quanto, com a confirmação amarrada aos dados, de uso único e com prazo.

## Laboratório

Na oficina, outra janela, alvos locais. Opcional.

1. vulnerable-node pelo kit, lab 06 (adulteração de preço): aquecimento, a classe da 2.1 em outro app. Compre o item de 129 € por um centavo e leia a correção.
2. PortSwigger Academy (plataforma que autoriza o ataque): *High-level logic vulnerability* (quantidade negativa) e *Insufficient workflow validation* (etapa pulada).
3. No Balcão: escreva `limites.md` com os limites do plano grátis, por usuário e no total, a partir do que a tela de planos promete. Para cada um, descubra se o servidor ou o banco o impõe. Ache o que só existe na tela e viole-o pela API, sem a interface.
4. Mova esse limite para o banco (trigger `BEFORE INSERT` ou policy com `WITH CHECK`), escreva o teste que chama a API direto e confira com `./balcao verificar 7.6`.

Ele mostra: `limites.md`, a violação antes (a requisição e a linha criada) e o diff da trigger ou policy. Passa se a mesma chamada direta à API agora é recusada pelo banco.

Próxima: 7.7, Condições de corrida.
