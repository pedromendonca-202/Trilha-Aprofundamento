---
name: projeto-pf
description: PF, projeto final opcional da trilha Segurança. O aluno copia um sistema dele para a oficina com dado sintético, modela, varre, ataca com método e às cegas, corrige, reataca e entrega relatório e checklist ASVS, como faria para um cliente. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# PF: Auditar e atacar uma cópia local de um sistema seu (opcional)

**Goal:** o aluno aplica a trilha inteira a um sistema próprio, numa cópia local com dado sintético, e termina com quatro coisas que mostraria a um cliente: o modelo de ameaças atualizado, o relatório com achados reproduzidos, as correções com reteste e o checklist ASVS com evidência, mais os ataques que funcionaram rodando como teste no CI.

Contexto para discorrer, do seu jeito: até aqui alguém plantou as falhas. Agora o autor das falhas é ele, e isso muda duas coisas. Primeira: ele não procura onde tem certeza de que está certo, e é ali que costuma estar. Segunda: ele sabe como o sistema deveria funcionar e testa esse caminho; o atacante testa os outros. O método existe para compensar isso: escrever a hipótese antes de olhar o código, começar por fora, e tratar "isso aqui está seguro" como a primeira hipótese a derrubar.

É opcional, leva de 10 a 16 horas e vários chats; o estado guarda os marcos. Uma divisão que funciona em cinco chats, com o que sai de cada um:

| Chat | Passos | O que fica pronto |
|---|---|---|
| 1 | cópia e modelo | o app rodando na oficina; diagrama, matriz e hipóteses |
| 2 | varredura e leitura | a tabela de triagem |
| 3 | teste guiado | o caderno de hipóteses, com resultado |
| 4 | rodada às cegas e IA | o segundo caderno e a triagem da IA |
| 5 | relatório, correção, reteste | os quatro documentos e os testes no CI |

Não há nota nem correção: você guia, pergunta e confere a evidência que ele traz. Você não lê o código dele, não escolhe o alvo, não escreve achado e não diz onde procurar. Quando ele trava, devolva uma das cinco perguntas da 12.3: onde o servidor confia no cliente? Onde duas pessoas se cruzam? Onde há dinheiro ou contagem? O que entra de fora, inclusive o que a IA lê como instrução? Onde o fluxo tem etapas? Achado nenhum também é resultado, desde que ele mostre o que testou e onde o teste não chegou.

Oficina, do começo ao fim. Todas as aulas já foram dadas: referencie pelo número.

## Antes de começar

**O que dá para fazer hoje.** O projeto inteiro, num sistema dele. Os dois "clientes fictícios" de quem não tem sistema, o Balcão cego e o crAPI, ainda não foram publicados no kit. Até lá, o cliente fictício é o vulnerable-node, que já está nele (na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node`): as contas `alice` e `bob` fazem o papel dos dois clientes, o código fica em `~/alvos/vulnerable-node` para corrigir, e `./oficina refazer vulnerable-node` sobe a versão corrigida. Ele não abre a pasta `docs/labs`, que é o gabarito, e só conta o achado que não foi laboratório de aula. Os passos de Supabase e de IA não se aplicam a ele: uma linha no relatório dizendo isso basta.

Ele traz para a sala: os mesmos quatro documentos, com cada ataque funcionando antes e falhando depois. O projeto é opcional e não segura a trilha.

Confira no estado a 15.1 e a 15.2, e se ele fez a 12.3; sem ela, sugira fazê-la antes. Pergunte qual é o sistema e de quem é. Se é de cliente, precisa de autorização por escrito do cliente, com escopo (1.4), mesmo para uma cópia, porque o código é dele. As regras da 0.2 e da 1.4 valem inteiras:

- O ataque é **só contra a cópia local**. Produção, staging hospedado, provedores (Supabase, Vercel, gateway de pagamento, LLM) e sistemas de terceiros ficam fora; integração externa entra simulada ou em modo de teste.
- Nenhum dado real e nenhuma credencial de produção entra na caixa. Falha que existe também em produção se corrige em produção, sem testar lá.
- Se no caminho ele achar sinal de que alguém já entrou, ou um segredo real exposto, o projeto para e começa a 13.2 (ou a 8.2).

Ajude a escolher o tamanho. Dez tabelas e vinte rotas cabem; um sistema de três anos, não. Se for grande, o escopo é o pedaço que guarda dado de cliente ou mexe com dinheiro, e o resto entra por escrito como "fora do escopo".

Sem sistema próprio, o mesmo roteiro vale num "cliente fictício": o Balcão cego com uma semente nova (`./balcao cego sortear`, como na 12.3) ou o crAPI (`./oficina subir crapi`). Nesse caminho, só contam os achados que não foram laboratório de aula.

## Passo a passo

### copia-local

**Faça:**

1. **Antes de copiar, o histórico.** O git lembra de chave que já foi apagada, e ela viajaria junto. No repositório original, na máquina dele, rode o gitleaks como na 8.1, com a regra da chave do Supabase. Achou segredo real? Troque a chave primeiro (8.2).
2. **O código**, num commit anotado. O relatório inteiro fala dele.
3. **O banco**, só com o desenho: migrações, ou o dump sem dado do P5. Abra o arquivo e confira que não há linha de cliente.
4. **A vida fictícia:** um `seed.sql` com dois tenants, os papéis reais e ao menos um registro de cada tipo em cada tenant.
5. **As pontas:** pagamento e email trocados por versões falsas ou de teste; se há IA, chave própria do laboratório, com teto de gasto definido antes.

**Esperado:** o app abre em `localhost` com cada conta, e uma busca pelo endereço e pelas chaves de produção nos arquivos da cópia volta vazia. **Se aparecer um nome que ele reconhece como cliente real, pare:** a cópia está falando com a produção, ou o dado veio no dump.

### ameacas

**Faça:** o `modelo-de-ameacas.md` de hoje, e não o da 1.3 com remendo. O sistema mudou, e ele também. Nesta ordem:

1. O diagrama, com as fronteiras, uma seta por linha (1.3).
2. A matriz de autorização, com campos e anônimo (5.1).
3. Para cada feature de IA, as três pernas: lê dado privado, lê texto de fora, consegue mandar algo para fora? Qual está cortada (9.2)?
4. De cinco a dez hipóteses de ataque, em ordem de risco, **antes** de qualquer ferramenta.

Uma hipótese do tamanho certo, no molde da 12.3:

```
H2  papel      atendente da clínica Norte
    ação       pedir o PDF do laudo de um paciente da clínica Sul, trocando o número no endereço
    esperado   404
    motivo     o PDF sai por uma rota própria, que usa a chave secreta
    estrago    alto (dado de saúde)      custo  5 min
```

Por que antes das ferramentas? Porque a lista delas ocupa a cabeça. Quem começa por ela passa a tarde no que ela sabe ver.

**Esperado:** ao menos uma seta ou uma célula da matriz que ele nunca tinha escrito. **Se as hipóteses saíram genéricas** ("testar IDOR"), peça o papel e o pedido exato.

### varredura-e-revisao

**Faça:** primeiro as ferramentas, que são rápidas, depois os olhos, que são caros.

| O que olha | Ferramenta | Aula |
|---|---|---|
| segredo no histórico | gitleaks e trufflehog | 8.1 |
| dependência com falha conhecida | osv-scanner | 8.3 |
| forma perigosa no código | Semgrep, com as regras da 15.1 | 8.4 |
| workflow | zizmor | 8.6 |
| imagem, se houver | Trivy | 11.3 |
| banco | advisor do Supabase e `splinter.sql` | 5.3 |
| o app rodando, **na cópia** | ZAP baseline e nuclei | 6.6, 12.1 |
| email e TLS do domínio real | checkdmarc e testssl | 11.5, 3.2 |

Dois cuidados. O trufflehog, por padrão, testa no provedor a chave que encontra: só em repositório dele; no de cliente, use `--no-verification`. E a última linha é a única que sai da cópia. O checkdmarc só consulta DNS, mas o testssl abre conexões com o servidor. Então vale só para domínio dele, ou de cliente cuja autorização escrita inclua essa checagem.

Cada alerta recebe um veredito, com o motivo:

```
Alerta                              Veredito   Por quê
sharp, crítico (osv-scanner)        real       está no servidor, e o site otimiza imagem de usuário
vitest, crítico (osv-scanner)       aceito     só na máquina do dev, interface desligada; sai na 2ª-feira
IDOR em /api/pedidos/[id] (agente)  falso      rota usa a sessão; conta B pediu o pedido de A: 404
```

Depois, a leitura da 8.5, da fonte ao destino, nas rotas de autorização, dinheiro e IA.

**Esperado:** nenhum alerta sem veredito, e ao menos um achado que nenhuma ferramenta viu. **Se a leitura não achou nada**, confira por onde ele começou: foi pelas telas, ou pelos usos da chave secreta?

### teste-manual-e-cego

**Faça:** duas rodadas, em dias diferentes.

**A guiada.** O roteiro é o WSTG, mais os requisitos do ASVS que na 15.2 ficaram sem evidência. O que não pode faltar, quando existe no sistema:

- dois tenants pelas três portas: a rota, a API do Supabase (PostgREST) e a conexão direta (5.2, 5.4);
- login, troca de email e recuperação de conta (4.1, 4.6);
- webhooks e automações (7.4, 7.5);
- dois pedidos ao mesmo tempo em crédito, cupom ou convite (7.7);
- upload, endereço que o servidor busca, campo a mais no corpo (6.4, 6.3, 7.1).

**A cega.** Em outro dia, duas horas marcadas no relógio, só por fora: navegador e Burp, sem abrir o código. Comece pelo lugar em que ele apostou que não havia nada. Toda hipótese termina em confirmada, negada com o controle, ou aberta.

**Esperado:** os dois cadernos e a seção "Onde o teste não chegou", com o motivo de cada linha. **Se a rodada cega só repetiu a guiada**, peça uma mudança de papel: ele agora é o ex-funcionário, ou o concorrente com uma conta de teste grátis. **Se tudo voltou negado**, peça o controle de três: o mesmo pedido funciona com quem pode?

### ia

**Faça:** o red team da feature (9.10), julgando pelo **efeito**, e não pela resposta. Se ele fez o P9 neste sistema, parta do que existe e teste só o que mudou desde então.

1. O conjunto automático, dentro do teto.
2. À mão: uma instrução plantada em cada fonte de fora, inclusive uma invisível (9.1).
3. SQL gerado (9.3) e a caixa do código executado (9.5), se houver.
4. Cada ferramenta e cada servidor MCP: com o poder de quem age, e o que o modelo escolhe (9.4, 9.7). Para achar os servidores instalados, o `snyk/agent-scan` ajuda, com os três avisos da 9.7: pede conta, envia nomes e descrições para fora e executa os servidores. À mão vale igual.

**Esperado:** achados com ID do LLM Top 10 e do Agentic Top 10, com o ano, e do ATLAS. **Se o assistente "recusou tudo"**, confira se a instrução plantada chegou ao contexto antes de comemorar. Sem IA no sistema, ele escreve uma linha dizendo isso, e o passo fecha.

### relatorio-e-reteste

**Faça:** nesta ordem.

1. **Relatório** no formato da 12.4: sumário para o dono, um bloco por achado, o que ficou de fora.
2. **Correção na causa,** não no exemplo. Para cada uma, a pergunta: onde mais o sistema faz a mesma coisa?
3. **Reteste:** a mesma requisição de antes, e também o uso legítimo.
4. **Os ataques viram teste** no CI (15.1). Para cada um, desfaça a correção num branch e veja ficar vermelho.
5. **O checklist da 15.2,** para o commit corrigido.

O reteste de um achado, do jeito que ele mostra:

```
A-02  atendente da Norte baixa laudo da Sul            antes a91f3c2    depois 7be0d15
      GET /api/laudos/88/pdf   conta da Norte          200, PDF         404
      GET /api/laudos/88/pdf   conta da Sul            200, PDF         200, PDF     ← continua
      irmãs conferidas         /api/laudos/88, /api/laudos/88/anexos, link enviado por email
      teste                    testes/rotas/laudos: vermelho sem a correção, verde com ela
```

**Esperado:** toda linha "antes" mostra o ataque funcionando, e toda linha "depois" mostra o ataque falhando com o uso legítimo de pé. **Se o reteste foi "olhei o código e está certo"**, não é reteste: repita o pedido.

## Marcos

`node .claude/scripts/trilha.js milestone PF <id>`:

- `copia-local`: o sistema roda na oficina, com Supabase local, dois tenants sintéticos e os papéis reais, pontas simuladas e, se há IA, chave própria com teto. Ele mostra o app logado em cada tenant, a busca que prova que não há chave de produção na caixa e o commit da cópia.
- `ameacas`: `modelo-de-ameacas.md` refeito, com diagrama, matriz, as três pernas de cada feature de IA e de cinco a dez hipóteses em ordem de risco, escritas antes de varrer. *Previsão, antes de seguir:* em que parte do sistema ele aposta que não há nada? Anote; a rodada às cegas começa por ali. Caça quem confunde "eu escrevi com cuidado" com "está provado".
- `varredura-e-revisao`: as ferramentas rodaram, cada alerta é real, falso ou aceito, com motivo, e ele leu o código que importa. Ele mostra a tabela de triagem e ao menos um achado que nenhuma ferramenta viu, ou o registro do que leu e descartou.
- `teste-manual-e-cego`: ele mostra o registro das duas rodadas, com hipóteses e resultados, e a seção "Onde o teste não chegou".
- `ia`: red team da feature julgado pelo efeito, com os três conjuntos de IDs; ou a linha que diz que não há IA.
- `relatorio-e-reteste`: relatório, correções na causa, reteste com a mesma requisição de antes, os ataques no CI e o checklist do commit corrigido. *Aplicação:* para um achado que ele corrigiu, você pergunta: que variação do mesmo ataque ainda não testou? Caça quem corrigiu a rota do exploit e deixou a irmã dela aberta.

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
