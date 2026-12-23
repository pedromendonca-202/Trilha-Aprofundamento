---
name: aula-6-3
description: Aula 6.3 da trilha de Arquitetura, Plano de controle, onboarding, planos, medição e o cliente corporativo. O aluno separa o que gerencia clientes do que atende clientes, tira os limites de plano do meio do código, calcula se o plano mais barato paga a própria IA e desenha SSO, SCIM, auditoria e chaves de API para quem vai exigir. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.3: Plano de controle: onboarding, planos, medição e o cliente corporativo

**Goal:** o aluno desenha a parte do SaaS que gerencia clientes (cadastro, planos, medição e cobrança), calcula com tokens a margem do plano mais barato e sabe o que um cliente corporativo pede antes de assinar, o que daquilo fazer agora e o que esperar.

Contexto para discorrer, do seu jeito: abra com a sexta-feira do Rafa. De manhã, um salão novo entrou, e o Rafa rodou à mão quatro comandos no banco para criar a conta; esqueceu um. À tarde, a Lúcia prometeu a um cliente antigo dois profissionais no plano de um, e isso virou um `if` com o nome do salão no código. À noite chegou a conta da API de IA, maior do que a soma das mensalidades de quem mais usa. E na caixa de entrada havia uma planilha da Bem Viver com 120 perguntas, e a primeira era "vocês têm SSO?".

Nada disso é agenda nem atendimento. É a **outra** metade do produto, a que quase ninguém desenha: quem entra, o que pode usar, quanto usou, quanto deve, como sai. O fio da aula: separar essa metade, dar um lugar aos limites, medir o uso até virar dinheiro, e responder ao cliente grande sem prometer o que não existe. Limitar a velocidade de uso é da 5.6, descontar crédito sem erro é da 4.2, e receber o aviso do provedor de pagamento é da 3.3: aqui elas se encaixam.

## Antes de começar

- **Tenant** (6.1): o cliente que contrata, e não a pessoa que usa.
- **Idempotência** (5.2): processar o mesmo aviso duas vezes tem o efeito de uma. A medição depende disso.
- **Token de LLM:** o pedaço de texto pelo qual o provedor cobra, com um preço para o que entra e outro, maior, para o que sai.
- **Saga** (5.3): vários passos em sistemas diferentes, cada um com o jeito de desfazer. Criar um cliente é uma.

## Como explicar

### control-plane

**Comece por:** "liste tudo o que precisa acontecer entre alguém clicar em 'assinar' e a primeira consulta ser marcada". Anote com ele. Costumam sair de seis a dez passos, e um ou dois só o Rafa sabe.

**A ideia:** o produto que o cliente usa se chama **plano de aplicação**: agenda, conversa, laudo. O que **gerencia** os clientes se chama **plano de controle**: criar, configurar, mudar de plano, suspender, medir, cobrar, encerrar. O primeiro trabalha para um cliente por vez. O segundo enxerga todos, e por isso merece porta própria, menos gente e mais registro.

Separar aqui é desenho, e não outro servidor. Num time pequeno, é um módulo `contas` com rotas próprias, e uma regra: a agenda pergunta a ele, e nunca escreve nas tabelas dele.

**Mostre:** o caminho de um cliente, do começo ao fim:

```
pediu ─► criando ─► ativa ─► em atraso ─► suspensa ─► encerrada ─► apagada
            │         ▲          │            │            │
            │         └── pagou ─┴────────────┘            └ prazo do contrato: exporta, depois apaga (6.5)
            └ passo falhou: repete do ponto em que parou

criando = tenant + pessoa dona + plano + número de WhatsApp + dados de exemplo + boas-vindas
```

Cada seta tem quem a dispara e o que muda. "Suspensa" merece conversa: o Agendê bloqueia a agenda de uma clínica com pacientes marcados para amanhã? Uma boa resposta: para a IA e o que custa dinheiro, e deixa ler e exportar.

**Onde confunde:** "tenho dez clientes, faço à mão". Pode fazer, com **um comando só**, que se pode repetir sem duplicar nada. O problema dos quatro comandos nem é o trabalho: é que cada cliente nasce um pouco diferente, e a diferença aparece meses depois.

**Se ele travar:** uma academia. A sala de musculação é a aplicação. A recepção, que faz matrícula, libera a catraca e cobra, é o controle.

**Para ir mais fundo:** o plano de controle é o alvo mais valioso do sistema, porque quem entra nele alcança todos os clientes. O painel interno pede segundo fator, e não divide login com o app.

### entitlements

**Comece por:** o código da sexta-feira:

```js
if (plano === 'pro' || plano === 'clinica' || tenant.nome === 'Salão da Praça') { /* deixa */ }
```

"O que acontece quando a Lúcia criar o plano 'Clínica Plus'?" Alguém procura todos os `if` do sistema, e acha quase todos.

**A ideia:** o código não deve perguntar **qual é o plano**. Deve perguntar **o que este cliente pode**. Cada resposta é um **entitlement**, um direito de uso: um recurso ligado ou desligado, ou um número. O plano é só um pacote de direitos com nome e preço, e vira dado numa tabela.

**Mostre:**

```sql
create table plano_direitos (plano text, chave text, limite bigint, primary key (plano, chave));
create table assinaturas    (tenant_id text primary key, plano text, situacao text);
create table excecoes       (tenant_id text, chave text, limite bigint, motivo text, vence_em date,
                             primary key (tenant_id, chave));

create function limite_de(p_tenant text, p_chave text) returns bigint language sql stable as $$
  select coalesce((
    select coalesce(e.limite, d.limite)
    from assinaturas a
    left join excecoes e       on e.tenant_id = a.tenant_id and e.chave = p_chave and e.vence_em >= current_date
    left join plano_direitos d on d.plano = a.plano and d.chave = p_chave
    where a.tenant_id = p_tenant and a.situacao in ('ativa', 'em atraso')
  ), 0);
$$;
```

```
limite_de('praca',  'agenda.profissionais')  → 2   (o plano dá 1; a exceção, com motivo e validade, dá 2)
limite_de('aurora', 'agenda.profissionais')  → 10
limite_de('aurora', 'sso')                   → 0   (ninguém cadastrou: não pode)
```

Leia as duas pontas com ele. A promessa da Lúcia virou uma linha **com motivo e data de fim**. E o que não está cadastrado vale zero: esquecer nega, e não libera de graça. Repare também na linha da situação: quem atrasou ainda usa; suspensa, todo limite vira zero.

**Onde confunde:** direito não é permissão. "O plano inclui relatório" é da empresa. "Bia pode abrir o relatório" é da pessoa, e é da 6.2. O pedido passa pelas duas perguntas.

**Se ele travar:** peça a frase sem o nome do plano: "pode ter até ___ profissionais". O que ele pôs na lacuna é o direito.

**Para ir mais fundo:** a troca para um plano menor é onde o desenho aparece. A clínica tem 8 profissionais e desce para o plano de 3. Apagar cinco é inaceitável, e ignorar o limite é dar de graça. A saída comum: o que existe continua legível, e criar mais fica bloqueado até caber. Isso se decide antes, por escrito.

### medicao-e-custo-por-tenant

**Comece por:** a previsão do marco. Depois façam a conta juntos.

**A ideia:** num SaaS comum, atender mais um cliente custa quase nada. Com IA, cada conversa tem preço. O que você gasta para servir um cliente se chama **COGS**, custo de servir, e a margem é o preço menos ele. Com mensalidade fixa e uso livre, o cliente mais feliz pode ser o que dá prejuízo.

**Mostre:** plano Solo a R$ 99 por mês. Um salão tem 300 conversas; cada uma faz 8 chamadas ao modelo (na 1.3 eram 6; agora o assistente também confirma e manda lembrete), com 3.000 tokens entrando e 200 saindo. São 7,2 milhões de tokens de entrada e 0,48 milhão de saída. Preços da Anthropic em 22/12/2026, com o dólar a R$ 5,70, como na 1.3:

| Modelo | Entrada + saída por mês | Em reais | Sobra dos R$ 99 |
|---|---|---|---|
| Haiku 5.5 (US$ 0,10 e 0,50 por milhão) | US$ 0,96 | R$ 5,47 | R$ 93,53 |
| Sonnet 5.6 (US$ 2 e 10) | US$ 19,20 | R$ 109,44 | **−R$ 10,44** |
| Haiku 5.5, salão com 10 vezes mais conversas | US$ 9,60 | R$ 54,72 | R$ 44,28 |

Falta tirar banco, WhatsApp, taxa do cartão e o tempo de suporte. Mas a tabela já decidiu duas coisas: o modelo padrão do plano barato, e que "conversas ilimitadas" não pode estar na página de preços. Refaçam com o número dele. Por que 3.000 de entrada? Porque instruções, histórico e agenda vão **de novo** em toda chamada.

Para saber isso por cliente, é preciso medir:

```
chamada ao modelo → evento de uso → soma por cliente e mês → fatura ou crédito
```
```sql
insert into uso (id, tenant_id, tipo, quantidade, ocorrido_em)
values ('msg_01:entrada', 'praca', 'ia.tokens_entrada', 3000, now())
on conflict (id) do nothing;   -- o mesmo evento, mandado duas vezes, conta uma
```

O `id` vem da chamada, e não do momento de gravar: é o que deixa repetir sem cobrar em dobro. Guarde o evento, e não só a soma, porque é com ele que se responde ao "não usei isso tudo".

E **medir não segura**. O evento conta o que já foi gasto. O teto precisa ser conferido **antes** da chamada: reserve uma estimativa do saldo com débito atômico (4.2), chame o modelo e acerte a diferença depois.

**Onde confunde:** usar o painel do provedor como medição. Ele diz quanto **você** gastou, e não qual cliente gastou nem em quê.

**Se ele travar:** um restaurante de preço fixo. Quem come três pratos paga o mesmo; funciona enquanto a média fecha. O modelo é o ingrediente que ficou caro.

**Para ir mais fundo:** o preço escolhido pede arquitetura. Por usuário: contar pessoas ativas. Por uso: medir com precisão de fatura e avisar antes do susto. Preço fixo: teto, e medir mesmo assim. Crédito pré-pago: saldo que nunca fica negativo. E a situação da assinatura vem do aviso do provedor de pagamento (3.3), nunca da tela de "obrigado". A parte de medição não precisa ser escrita do zero: Stripe e Lago recebem eventos com identificador e descartam o repetido.

### pronto-para-enterprise

**Comece por:** a planilha da Bem Viver. "São 40 clínicas e 600 pessoas. Uma recepcionista é demitida às 10h. Quando ela deixa de entrar no Agendê?" Hoje, quando alguém lembrar.

**A ideia:** o corporativo quase não pede função nova. Pede **controle** sobre o que já existe. Quatro itens aparecem quase sempre:

- **SSO** (login único): as pessoas entram com a conta da empresa. O Agendê confia no provedor de identidade **deles**, configurado para aquele tenant.
- **SCIM:** um protocolo pelo qual o sistema deles cria e desliga pessoas no seu. SSO decide como se entra; SCIM, quem ainda existe.
- **Log de auditoria:** quem fez o quê, que o cliente lê e exporta sozinho.
- **Chaves de API:** o sistema deles fala com o seu, sem ninguém digitando senha.

**Mostre:** a demissão, com e sem SCIM:

```
10h00  RH desliga a pessoa no sistema da rede
só SSO    ela não consegue mais fazer login... mas a sessão aberta no celular continua valendo
com SCIM  10h01  a rede avisa: active = false
                 o Agendê bloqueia a conta, ENCERRA as sessões e revoga as chaves que ela criou
```

O log de auditoria, que não custa nada se nascer cedo:

| quando | quem | o quê | em quê | de onde | tenant |
|---|---|---|---|---|---|
| 22/12 10:01:07 | integração SCIM | pessoa.desativada | usuario/381 | 203.0.113.7 | bem-viver |
| 22/12 14:20:51 | lucia (suporte) | laudo.lido | laudo/90 | 198.51.100.4 | bem-viver |

A aplicação só pode acrescentar linhas: o usuário de banco dela tem `insert` e não tem `update` nem `delete`. E nele não entra o conteúdo do laudo, só qual foi.

E a chave de API:

```js
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
const resumo = (t) => createHash('sha256').update(t).digest()

export function criarChave() {
  const id = randomBytes(6).toString('hex'), segredo = randomBytes(32).toString('hex')
  return { mostrarUmaVez: `agd_prod_${id}_${segredo}`, guardar: { id, resumo: resumo(segredo) } }
}
export function confere(recebida, guardada) {       // guardada: a linha achada pelo id
  const [, , , segredo = ''] = recebida.split('_')
  return timingSafeEqual(resumo(segredo), guardada.resumo)
}
```

Três escolhas: o prefixo `agd_prod_` deixa um robô reconhecer a chave vazada num repositório; no banco fica só o **hash**, um resumo do qual não se volta; e junto dele vão tenant, escopo ("só ler agenda"), validade e último uso. Trocar sem parar é aceitar duas chaves por um tempo. O SHA-256 simples serve aqui porque o segredo é sorteado e enorme; para senha de gente, não serve.

**Onde confunde:** vender SSO e achar que o desligamento veio junto. E ligar a conta antiga à nova só porque o email é igual: no Supabase, a conta com senha e a de SSO são **dois** usuários, e juntá-las sem prova é um risco (Segurança 4.4).

**Se ele travar:** o crachá do prédio. SSO é a catraca aceitar o crachá da empresa. SCIM é o RH cancelar o crachá. Auditoria é o livro da portaria.

**Para ir mais fundo:** o que comprar pronto. O Supabase Auth tem SSO por SAML, o protocolo de login único mais comum nas empresas, a partir do plano Pro; na documentação de 22/12/2026 não aparece SCIM. Clerk e Auth0 têm os dois. Pergunte também, antes de assinar: disponibilidade prometida, prazo de aviso de incidente, onde o dado mora e o que acontece na saída.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| criar cliente com um comando repetível; limites em tabela; evento de uso com tenant; teto de IA; auditoria só de acréscimo | tela de planos; aviso aos 80% do limite; chaves de API com escopo | um serviço de cobrança próprio, com três planos |
| "SSO está no plano corporativo, com prazo de X semanas" | SSO e SCIM comprados prontos, no primeiro contrato que pague | fazer SAML à mão, ou SCIM sem nenhum cliente pedindo |

**Sinal para mudar:** o segundo cliente que pede a mesma exceção; um mês em que o custo de IA de alguém passa de um terço da mensalidade; ou uma venda que para na mesma linha da planilha pela segunda vez.

## Marcos

`node .claude/scripts/trilha.js milestone 6.3 <id>`:

- `control-plane`: ele lista os estados de um cliente, diz quem dispara cada mudança e tem um comando repetível para criar um. Caça quem mistura painel interno e app do cliente no mesmo login.
- `entitlements`: ele troca "qual plano?" por "o que pode?", com exceção que tem motivo e validade. *Aplicação:* uma clínica com 8 profissionais desce para o plano de 3; o que o sistema faz no dia seguinte? Caça o `if` com nome de plano e quem apaga dado no downgrade.
- `medicao-e-custo-por-tenant`: ele calcula a margem com tokens e separa medir de segurar. *Previsão, antes da conta:* mensalidade de R$ 99, 300 conversas de IA por mês: sobra ou falta? Muda se trocar o modelo? Caça "ilimitado" num recurso que custa por uso.
- `pronto-para-enterprise`: ele diz o que SSO, SCIM, auditoria e chave de API resolvem, e o que faria agora. *Conceito:* a pessoa foi desligada no sistema da empresa, e o app tem SSO sem SCIM; por que ela ainda pode estar dentro? Caça quem guarda a chave em texto para "poder mostrar de novo".

## Caso real

**Netlify, fevereiro de 2024.** Uma pessoa com um site estático no plano gratuito recebeu uma fatura de cerca de US$ 104 mil, por tráfego inesperado num arquivo. Contou no Reddit, e a história chegou ao fórum da empresa; segundo o relato, o suporte ofereceu baixar para uns US$ 5 mil. Com a repercussão, o presidente da empresa escreveu que nada seria cobrado.

Conte depois de `medicao-e-custo-por-tenant`. A medição funcionou: contou cada byte. Faltava o **teto**, a decisão de parar ou avisar quando o uso foge de tudo que aquela conta já fez. Pergunte dos dois lados: que fatura o provedor de IA pode mandar a você amanhã, e que fatura você poderia mandar a um salão?

## Fluência

Em texto, no caderno: `caderno/07-plano-de-controle.md`, de 25 a 30 minutos, com o sistema-âncora (ou o Agendê). Façam juntos a primeira linha da conta de margem.

1. A tabela de planos: `plano · preço · direitos ligados · limites com número`.
2. O caminho do token até a fatura, em cinco ou seis passos, com o `id` que impede contar duas vezes e o ponto em que o teto é conferido.
3. A conta do plano mais barato: uso por mês, tokens de entrada e de saída, custo, preço, o que sobra. Uma segunda linha com um cliente dez vezes mais pesado.
4. Para uma rede de 40 clínicas: como entra (SSO), como sai quem foi demitido (SCIM), as colunas do log de auditoria e o formato da chave de API.

**Passa se:** a margem do plano mais barato está calculada com tokens; o log tem quem, o quê, quando, de onde e em nome de qual tenant; e a chave de API nunca fica guardada em texto claro.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Metade do meu produto gerencia clientes, e ela tem porta e registro próprios.
- O código pergunta o que o cliente pode, e nunca qual é o plano. O que não está cadastrado é não.
- Medir conta o que já gastei; o teto é conferido antes.
- SSO decide como se entra; SCIM, quem ainda existe.
- No meu plano mais barato sobram R$ ___ depois da IA.

Próxima: 6.4, Arquitetura de segurança. Gancho: há uma linha da planilha da Bem Viver que ainda não respondemos: "descreva a arquitetura de segurança". Não se responde com a palavra "seguro", e sim com um desenho.
