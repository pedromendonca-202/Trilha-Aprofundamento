---
name: aula-9-9
description: Aula 9.9, Custo, abuso e o provedor; denial of wallet e consumo sem limite, LLMjacking com credencial roubada, tetos em camadas do tamanho da entrada ao limite mensal do provedor, alerta de gasto anômalo e o que o provedor faz com o que você envia (retenção, treino, zero data retention, região). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.9: Custo, abuso e o provedor

**Goal:** o aluno impede que alguém transforme o app dele, ou a chave dele, numa conta de LLM grátis: põe tetos em camadas com números, configura um alerta que pega gasto fora do padrão, trata a chave de LLM como segredo de alto valor, e sabe dizer, com o trecho dos termos do plano que usa, se o provedor retém ou treina com o que ele envia.

Contexto para discorrer, do seu jeito: LLM cobra por token, de entrada e de saída, e quem chama decide quantos tokens manda. Isso cria um ataque que não derruba nada: o **denial of wallet**, em que o estrago é a fatura. No OWASP é o Unbounded Consumption (LLM10:2025, LLM06:2026); no ATLAS, Cost Harvesting (AML.T0034), com três sub-técnicas que são o mapa da aula: consultas em excesso, consultas caras e consumo agêntico. Como o atacante gasta o dinheiro do aluno: muitas chamadas (contas falsas, rotação de IP, o rate limit por IP da 7.3 que não segura), chamadas caras (entrada no tamanho máximo da janela, pedido de resposta longa, raciocínio estendido, documento enorme para resumir), e o agente em laço, em que uma injeção ou um bug faz o agente chamar ferramenta e modelo de novo, e de novo (a 9.4 deu os limites de passos). E um abuso mais discreto: usar o chatbot da loja como LLM genérico de graça ("esqueça a loja, escreva meu TCC"); o escopo da feature também é controle de custo.

LLMjacking é o mesmo dano pelo outro lado: não usam o app, usam a credencial. A Sysdig descreveu em maio de 2024 credenciais de nuvem roubadas de um servidor com Laravel vulnerável (CVE-2021-3129) e usadas para acessar modelos hospedados no provedor de nuvem, com um script que testava dez serviços de IA e um proxy reverso para revender o acesso; o custo estimado para a vítima passava de US$ 46 mil por dia. Para sondar sem disparar alarme, mandavam uma chamada com parâmetro inválido: o erro de validação, em vez de acesso negado, já provava que a credencial alcançava o modelo. Consequência: chave de provedor de LLM e credencial de nuvem com acesso a modelos são segredos de alto valor (8.1 e 8.2), e o teto dentro do app não protege uma chave que vazou, porque quem a tem chama o provedor direto.

Tetos em camadas, cada um com número. Por chamada: tamanho máximo da entrada, conferido antes de chamar, e `max_tokens` na saída. Por usuário e por plano: orçamento diário em tokens ou em reais, contado no banco e reservado antes da chamada (senão a corrida da 7.7 estoura o limite). Por execução de agente: passos, tempo e custo. Concorrência e fila, para um pico não virar fatura. No provedor: teto de gasto mensal e limites por projeto ou workspace, que valem mesmo para a chave vazada, e chaves separadas por ambiente e por feature, para cortar uma sem derrubar as outras. O orçamento por tenant num gateway de LLM é desenho da Arquitetura 7.6; os limites de taxa do provedor são da Infraestrutura 10.3.

Alerta: teto sem alarme só avisa quando a conta já chegou. Gasto por hora contra a linha de base, os dez usuários que mais gastaram hoje, uso de um modelo que o app não usa, chamadas fora do horário, erro de validação em série (a sonda do LLMjacking). Quem recebe o alerta precisa conseguir revogar a chave em minutos.

O provedor também lê. Retenção, uso para treino, zero data retention e região mudam por provedor, por plano e com o tempo, e a resposta certa é o trecho dos termos, não a memória. Exemplos do que os termos diziam em 11/12/2026: na API da Anthropic, entradas e saídas são apagadas em até 30 dias por padrão e não treinam modelos, mas com exceções (violação de política, acordo de ZDR); nos planos de consumidor, quem permite o uso para melhoria tem as conversas retidas de forma desidentificada por até 5 anos; e em 2026 a empresa passou a reter por 30 dias, mesmo para clientes com ZDR legado, o que entra e sai dos modelos que classifica como "covered". Na API da OpenAI, o dado não treina por padrão e os registros de monitoramento de abuso ficam até 30 dias. Na cota gratuita da API do Gemini, o Google usa o conteúdo para melhorar produtos e revisores humanos podem ler. A diferença que mais pega: o mesmo provedor tem regras diferentes para o app de consumidor e para a API. E para a LGPD o provedor é operador do dado dos clientes do aluno, com transferência internacional (14.2).

Sala, sem oficina, com fluência em texto. A 7.3 (rate limit), a 7.7 (corrida), a 8.1 e a 8.2 (segredo vazado) e a 9.4 (limites do agente) já foram dadas: referencie. Fica para depois: red team que inclui gasto como objetivo (9.10), LGPD e operadores (14.1 e 14.2).

## Marcos

`node .claude/scripts/trilha.js milestone 9.9 <id>`:

- `denial-of-wallet`: ele sabe como o custo vira ataque. *Previsão, antes:* o chat do Balcão tem limite de 30 requisições por minuto por IP e nenhum outro; quanto um atacante consegue gastar numa noite, e o que você precisaria saber para fazer a conta? Caça quem limita requisição e esquece token, identidade e laço de agente.
- `llmjacking`: ele trata a chave como segredo de alto valor. *Conceito:* a chave do provedor vazou num commit; o app tem limite por usuário; isso segura o gasto? Caça quem acha que o teto no app protege a chave.
- `tetos`: ele monta os limites em camadas, cada um com número e com o lugar onde é aplicado.
- `alerta`: ele diz o que dispara o alerta, quem recebe e o que faz em minutos.
- `provedor`: ele responde com o trecho dos termos. *Aplicação:* um cliente pergunta se os dados dos clientes dele vão treinar o modelo do seu provedor; o que você confere, e onde? Caça quem responde de memória ou lê os termos do plano errado (consumidor no lugar de API).

## Caso real

LLMjacking (Sysdig Threat Research Team, 06/05/2024). Credenciais de nuvem roubadas de um sistema com Laravel vulnerável foram usadas para acessar modelos hospedados no provedor de nuvem (um Claude, no caso observado), com um script que conferia dez serviços de IA e um proxy reverso que sugeria revenda do acesso. A Sysdig estimou mais de US$ 46 mil por dia de consumo para a vítima se não fosse descoberto. Lição: a credencial que alcança modelos vale dinheiro na hora; teto no provedor, modelo desabilitado onde não é usado, registro das invocações e alerta de gasto são o que limita o dano. O caso é desta aula; a Arquitetura 7.6 só aponta para cá.

## Fluência

Em texto, aqui no chat, para uma feature de IA dele (ou o assistente do Balcão): os quatro tetos aplicados (tamanho de entrada, `max_tokens`, limite por usuário por dia, teto mensal no provedor), cada um com o número e onde é aplicado; o alerta configurado (o que dispara e quem recebe); e o que os termos do provedor dizem sobre retenção e treino no plano que ele usa, com o link e o trecho. Passa se os quatro tetos têm números, o limite por usuário é contado no servidor (não na tela), o alerta tem gatilho e destinatário, e o trecho dos termos é citado do plano certo. Registre com `fluencia 9.9 passou|nao-passou <tentativas>`.

Próxima: 9.10, Red team do seu sistema de IA.
