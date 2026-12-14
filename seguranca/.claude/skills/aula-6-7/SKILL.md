---
name: aula-6-7
description: Aula 6.7, Falhar fechado. O código que falha aberto (o catch que libera, o erro ignorado, a checagem que não roda), a operação que fica pela metade e a dependência fora do ar, reescritos para negar, desfazer e registrar (A10:2025). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.7: Falhar fechado: exceções e estado parcial

**Goal:** o aluno reconhece no próprio código as formas de falhar aberto (o `catch` que libera, o erro do Supabase ignorado, a promessa sem `await`, a checagem que não rodou), reescreve para negar e registrar, faz operação de várias etapas terminar inteira ou não acontecer, decide por recurso o que o sistema faz quando o banco, o LLM ou o pagamento não respondem, e prova isso desligando o banco e o moderador de um app na oficina.

Contexto para discorrer, do seu jeito: pergunte quando foi a última vez que ele testou o app com o banco desligado. Quase ninguém testou. O agente escreve a tela, ele clica, funciona, vai para o ar. O que acontece quando algo quebra no meio está escrito em algum `catch` que ninguém leu e que nunca rodou na frente de ninguém. É o código menos testado do sistema, e o atacante não precisa esperar o erro acontecer: ele provoca.

Na 1.2 ele viu a ideia em uma frase: na dúvida, negue. Hoje ela vira prática. O fio dos marcos acompanha uma falha do começo ao fim: por que erro é assunto de segurança; como uma checagem que quebrou vira um "sim"; o que sobra quando a operação para no meio; o que fazer quando quem caiu foi outra empresa; e como alguém fica sabendo. Fica para depois: a corrida entre dois pedidos simultâneos (7.7) e o log a fundo (13.1). Prazo, nova tentativa e idempotência como engenharia são da trilha Arquitetura (5.1 a 5.3); se ele não fez, o que está aqui basta.

## Antes de começar

- **Exceção e `catch`:** quando uma linha não consegue continuar, ela *lança* um erro, e a execução pula para o `catch` mais próximo. O que estiver escrito ali é a decisão do sistema para o dia ruim.
- **Falhar fechado** (1.2): se a conferência deu erro, o sistema não sabe se a pessoa pode, e "não sei" é tratado como "não". Nos livros, *fail-safe default*.
- **`await` e promessa:** falar com o banco demora, então a função devolve na hora uma *promessa*, um vale da resposta. O `await` espera o vale virar resposta.
- **Mensagem genérica com identificador** (6.6): o usuário vê um código; o detalhe fica no log, com o mesmo código.

## Como explicar

### a10

**Comece por:** duas notícias do mesmo app. "O banco caiu por um minuto." "Durante um minuto, qualquer pessoa baixou os cursos pagos." Pergunte como a primeira vira a segunda. Ele vai chegar perto: alguma coisa respondeu "pode" sem ter conferido.

**A ideia:** todo programa tem o caminho feliz, em que tudo responde, e os caminhos em que algo dá errado. O OWASP Top 10 de 2025 criou uma categoria só para os segundos, a A10, tratamento incorreto de condições excepcionais. Ela separa três falhas, que costumam vir em sequência:

1. **Não evitou** a situação anormal: aceitou sem limite um arquivo gigante.
2. **Não percebeu** que ela aconteceu: a consulta falhou e ninguém olhou.
3. **Reagiu mal:** percebeu e fez a coisa errada, como liberar, parar no meio ou mostrar o erro inteiro.

Por que isso é segurança, e não só qualidade? Porque dá para causar o erro de propósito. O atacante manda um valor que ninguém previu, sobrecarrega um serviço, interrompe um processo no meio, e olha o que o sistema faz. O prêmio é uma de três coisas: **acesso** (a checagem quebrou e deixou passar), **dinheiro** (a operação parou na parte boa para ele) ou **dado** (a mensagem de erro contou o que não devia, o assunto da 6.6).

**Mostre:** o mesmo pedido, em dois dias.

```
Dia normal      pedido ─► "pagou?" ─► banco diz NÃO ──────► nega      ✔
Dia ruim        pedido ─► "pagou?" ─► banco não responde ─► ???

                ??? = libera   falhar aberto    o atacante só precisa causar o dia ruim
                ??? = nega     falhar fechado   o dia ruim não rende nada a ele
```

Peça que ele diga o que está no lugar de "???" no sistema dele. "Não sei" é a resposta mais comum, e a mais útil.

**Onde confunde:** "erro é problema de estabilidade, quem cuida é o time de operação". O banco cair é estabilidade. O que o código **decide** enquanto o banco está caído é segurança.

**Se ele travar:** a catraca do metrô quando falta energia. Se ela destrava, quem quer andar de graça não aprende a falsificar bilhete; aprende a desligar a chave geral.

**Para ir mais fundo:** a categoria reúne 24 tipos de fraqueza do catálogo CWE. O que dá nome à aula é o CWE-636, *Not Failing Securely ('Failing Open')*. Também estão lá ignorar o valor de retorno (CWE-252) e esquecer o `default` (CWE-478). A OWASP lembra que limite também é prevenção: sem teto de tamanho, de taxa e de cota, causar a condição anormal fica barato.

### catch-que-libera

**Comece por:** a pergunta de previsão do marco, a dos clientes bloqueados. Deixe ele se comprometer antes de qualquer explicação, e guarde a resposta: o exemplo abaixo a responde.

**A ideia:** na 1.2 ele viu a forma mais visível do problema, um `catch` que devolve `true` "para não atrapalhar o cliente". Essa salta aos olhos. As outras três são mais silenciosas, porque não há `catch` nenhum para revisar. Dê uma por vez:

1. **O erro que não grita.** O supabase-js não lança exceção quando a consulta falha. Ele devolve um pacote com dois campos, `data` e `error`. Quem só abre o `data` não fica sabendo de nada.
2. **O vale no lugar da resposta.** Sem `await`, `if (podeExportar(id))` pergunta se existe uma promessa. Sempre existe. A condição é sempre verdadeira, e a função nem terminou de conferir.
3. **O valor que ninguém previu.** A lista diz quem **não** pode. O que não está nela passa: um status criado no mês passado, um campo vazio, um `undefined`. O `switch` sem `default` é esse caso.

O resultado é o mesmo nas quatro: erro, vazio e surpresa caem no lado do sim, sem que ninguém tenha decidido isso. A correção é inverter a pergunta: **o caminho que libera é um só, e exige prova; todo o resto nega**.

**Mostre:** o que o supabase-js devolve em três dias diferentes.

```
                        data                     error       data?.length > 0
há um bloqueio          [{ id: 9 }]              null        true   → nega   ✔
não há bloqueio         []                       null        false  → libera ✔
o banco não respondeu   null                     { ... }     false  → libera ✘
```

As duas últimas linhas chegam iguais ao `if`. "Não há bloqueio" e "não sei se há bloqueio" viraram a mesma resposta. Volte à previsão dele: no intervalo, todo cliente bloqueado entra.

Agora uma checagem reescrita, a da porta de uma aula online (`registrar` é a função de log do app):

```ts
async function podeEntrar(alunoId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('matriculas').select('status').eq('aluno_id', alunoId)
    .abortSignal(AbortSignal.timeout(2000))      // espera no máximo 2 segundos
    .maybeSingle()                               // nenhuma linha: null; mais de uma: erro

  if (error) {                                   // 1º: deu para conferir?
    registrar('falha_controle', { recurso: 'matricula', alunoId, motivo: error.message })
    return false
  }
  return data?.status === 'ativa'                // 2º: existe prova de que pode?
}

if (!(await podeEntrar(alunoId))) return negar()
```

Leia a última linha da função com ele, testando valores: suspensa, sem matrícula, um status novo. Tudo dá `false` sem que ninguém tenha escrito um caso para cada um. Só `'ativa'` passa. O exemplo supõe uma matrícula por aluno: com duas, a consulta devolve erro, e um aluno em dia fica de fora.

Para quem chama, "não tem matrícula" e "não deu para conferir" chegam iguais, e isso já protege a aula. Como dar a cada caso a resposta certa fica para o marco `registrar`.

**Onde confunde:** "então é só pôr `try/catch` em volta". Em volta da consulta do supabase-js, o `catch` não roda, porque nada foi lançado. E onde roda, o que importa é o que está escrito dentro dele.

**Se ele travar:** você pergunta ao porteiro "o João está na lista de proibidos?" e ninguém atende o interfone. Concluir "então não está" é o erro. Vire a pergunta: "o João está na lista de convidados?". Sem resposta, ele espera do lado de fora.

**Para ir mais fundo:** com `.throwOnError()` a consulta passa a lançar, o que ajuda desde que o `catch` em volta negue. Desde a versão 2.102, o supabase-js repete sozinho as leituras (`GET`) que falham, até três vezes, com espera crescente: com o banco fora, uma checagem sem prazo prende o pedido por pelo menos sete segundos, às vezes muito mais, e só **depois** devolve o erro. A nova tentativa adia a decisão, não a toma. No TypeScript em modo estrito, `if (podeExportar(id))` vira erro de compilação (TS2801), mas `if (!podeExportar(id)) negar()` não vira, e é a forma mais comum de escrever a checagem: ela nunca nega. Quem pega as duas é a regra `no-misused-promises` do typescript-eslint.

### estado-parcial

**Comece por:** uma barbearia com programa de pontos. O cliente troca 80 pontos por um corte. O sistema faz duas coisas: desconta os pontos e cria o vale. Pergunte: e se parar entre uma e outra? E se a ordem fosse a contrária, quem perderia?

**A ideia:** até aqui a pergunta era "pode ou não pode". Agora a operação foi autorizada e parou no meio. **Estado parcial** é isso: uma etapa feita, a outra não, e os dados contando uma história que nunca aconteceu. Descontou e não entregou; criou o usuário e não o papel dele; cobrou e não liberou.

Quem quer explorar procura a parada que o favorece. O caso mais fácil é quando o navegador comanda as etapas, com uma requisição para cada: basta não mandar a segunda. Por isso a primeira regra é que **a sequência mora no servidor**, atrás de uma requisição só. Depois há dois casos.

**Tudo no mesmo banco.** Existe uma ferramenta pronta, a **transação**: o banco trata várias mudanças como uma só. Ou todas valem, ou, se qualquer uma falha, ele desfaz as anteriores como se nada tivesse acontecido. Esse desfazer se chama *rollback*.

**Mostre:** primeiro o que não funciona.

```ts
await supabase.from('clientes').update({ pontos: 20 }).eq('id', 7)                  // valeu
await supabase.from('vales').insert({ cliente_id: 7, premio: 'corte', resgate_id }) // falhou
// os 80 pontos sumiram e não existe vale
```

Cada chamada do supabase-js é uma requisição, e o PostgREST, que fica na frente do banco, abre uma transação **por requisição**. Duas chamadas, duas transações: a primeira já foi confirmada quando a segunda falha. Para virarem uma, as duas etapas descem para dentro do banco, numa função:

```sql
create function public.trocar_pontos(p_cliente int, p_premio text, p_custo int, p_resgate uuid)
returns void language plpgsql set search_path = '' as $$   -- search_path vazio: veja a 5.3
begin
  insert into public.vales (cliente_id, premio, resgate_id)
  values (p_cliente, p_premio, p_resgate);   -- resgate repetido? erro aqui, antes do desconto

  update public.clientes set pontos = pontos - p_custo
   where id = p_cliente and pontos >= p_custo;
  if not found then                          -- nenhuma linha mudou: faltam pontos
    raise exception 'pontos insuficientes';  -- lança erro, e o vale acima é desfeito
  end if;
end $$;

-- só o servidor chama (5.3): senão qualquer um escolhe o cliente e o custo
revoke execute on function public.trocar_pontos(int, text, int, uuid) from public, anon, authenticated;
grant execute on function public.trocar_pontos(int, text, int, uuid) to service_role;
```

No app, uma chamada: `supabase.rpc('trocar_pontos', { ... })`, e o `error` conferido como no marco anterior.

`resgate_id` é único na tabela: se o mesmo pedido chegar duas vezes, o segundo falha e nada é descontado. Isso é **idempotência**, repetir sem repetir o efeito. O erro do repetido vem com o código `23505`, que aqui quer dizer "já foi feito": o app responde sucesso. Se responder erro, quem mandou o pedido pode achar que falhou e mandar de novo.

Pare aqui e confira antes de seguir: "se faltarem pontos, o que acontece com o vale que já tinha sido inserido?". Ele some junto, porque as duas etapas são uma transação só.

**Uma etapa fora do banco.** Aqui a transação não alcança. Nenhum rollback do Postgres desfaz uma cobrança no cartão. O que se faz é escolher a ordem e deixar rastro:

```
1  grava o pedido como "pendente", com um id         parou aqui: ninguém perdeu nada
2  cobra no provedor, com prazo, mandando esse id    parou aqui: o pendente denuncia, e dá para perguntar
3  aprovado → marca "pago" e entrega (uma transação)
   recusado → marca "recusado"
   sem resposta → continua "pendente"; uma rotina pergunta ao provedor depois
```

Se já cobrou e não consegue entregar, faz o caminho de volta: estorna. Desfazer com uma ação contrária chama-se **compensação**.

**Onde confunde:** tratar "não respondeu" como "recusou". Se a conexão caiu depois que o provedor cobrou, o cliente pagou e você não sabe. Mandar "tente de novo" cobra duas vezes; marcar como pago entrega de graça. Prazo estourado quer dizer **não sei**, e "não sei" se resolve perguntando. O id do passo 2 serve para isso: repetida com o mesmo id, a cobrança não se duplica.

**Se ele travar:** a transação é o cartório: os dois assinam na mesma mesa ou ninguém assinou. Com o provedor de pagamento não há mesa comum, e sobra o que duas pessoas fazem por carta: anotar o que enviou, numerar e perguntar quando a resposta não vem.

**Para ir mais fundo:** a transação garante o tudo ou nada; não impede que dois pedidos ao mesmo tempo leiam o mesmo saldo. Aqui quem cuida disso é a condição `pontos >= p_custo` dentro do `update`; o assunto inteiro é da 7.7. Numa transferência interrompida, a OWASP recomenda desfazer tudo e recomeçar, porque tentar consertar do meio é onde nascem os erros sem volta. Na Stripe, o id viaja no cabeçalho `Idempotency-Key` e, na API v1, pode ser esquecido depois de 24 horas.

### dependencia-cai

**Comece por:** liste com ele de quem o sistema dele depende: banco, provedor de LLM, pagamento, e-mail. Escolha um e pergunte: "ficou uma hora fora. O que o seu usuário vê?". Depois, um pior: "não caiu, está levando três minutos para responder".

**A ideia:** são duas decisões, e a primeira é quase sempre esquecida.

**Quanto eu espero?** Quem cai responde com erro na hora; quem fica lento segura o seu servidor junto. O `fetch` do Node pode esperar até cinco minutos pelo começo da resposta se você não disser nada. Com muitos pedidos presos assim, o app inteiro para por causa de um serviço que nem era essencial. Toda chamada para fora tem prazo.

**O que eu faço sem a resposta?** Não existe uma regra para o app inteiro; existe uma por recurso. A pergunta que decide é: **se eu errar deixando passar, quem paga?** Se a resposta é "ninguém", pode servir uma versão antiga. Se é "o cliente", "outra pessoa" ou "o caixa", não passa.

**Mostre:** preencha com ele a última coluna.

| Sem resposta de... | Recurso | Errar deixando passar custa | Decisão |
|---|---|---|---|
| banco | cardápio público | quase nada: preço de dez minutos atrás | mostra a cópia em cache |
| banco | relatório pago | o produto de graça | nega, com mensagem clara |
| LLM que modera | comentário novo | ofensa publicada na loja do cliente | guarda e avisa que está em análise |
| e-mail | boas-vindas | nada | põe na fila e segue |

E o prazo no código:

```ts
try {
  const r = await fetch(URL_DO_MODERADOR, {
    method: 'POST', body: texto,
    signal: AbortSignal.timeout(5000),            // 5 segundos e desiste
  })
  if (!r.ok) throw new Error(`moderador respondeu ${r.status}`)   // fetch não lança em 500
  const { aprovado } = await r.json()
  if (typeof aprovado !== 'boolean') throw new Error('moderador respondeu sem decisão')
  return aprovado ? 'publicar' : 'recusar'
} catch (erro) {
  registrar('falha_controle', { recurso: 'moderacao', motivo: String(erro) })
  return 'em_analise'                             // nunca 'publicar'
}
```

Leia com ele a linha do `typeof`. Um LLM pode responder 200 fora do formato combinado, como `{"veredito":"ok"}`. Isso não é "recusou", é "não sei": vai para o `catch`, entra no log e o comentário espera.

Repare também que "negar" ganhou uma forma mais gentil: **esperar**. Entre o sim e o não existe o "ainda não".

**Onde confunde:** achar que falhar fechado é tirar o app do ar. Fecha-se a decisão, não o sistema. O cardápio continua aberto enquanto o relatório pago está indisponível. Isso tem nome, *degradar com segurança*: oferecer menos, sem oferecer o que não devia.

**Se ele travar:** a farmácia sem sistema. Vende xampu anotando no caderno; não vende remédio controlado, porque não consegue conferir a receita. Mesma loja, mesma pane, duas decisões.

**Para ir mais fundo:** duas peças da Arquitetura 5.1. *Circuit breaker* é um disjuntor: depois de várias falhas seguidas, o app para de chamar aquele serviço por um tempo e responde direto o plano B, que também precisa ser fechado. Nova tentativa tem limite, senão a sua insistência ajuda a manter o outro caído. Os cinco minutos são o padrão do undici, a biblioteca por baixo do `fetch` do Node (10 segundos para conectar, 300 até os cabeçalhos da resposta). Em plataforma serverless, o limite de duração da função pode cortar antes, e cortar no meio é estado parcial.

### registrar

**Comece por:** "o seu sistema agora nega tudo quando erra. Ótimo. Como você descobre que ele está negando todo mundo desde ontem?".

**A ideia:** falhar fechado em silêncio protege o dado e esconde o problema. Toda exceção inesperada e toda checagem que **não conseguiu decidir** viram um evento no log. O evento responde quatro coisas: o que falhou, em que recurso, quem pediu e quando. E leva o mesmo identificador de correlação que apareceu na tela do usuário: quando ele reclamar com o código, você acha a linha.

O registro serve a dois leitores. Um é você, consertando. O outro é você, desconfiando: uma rota de checagem que passou de um erro por dia para trezentos em dez minutos pode ser pane, e pode ser alguém provocando o erro para ver se a porta abre.

**Mostre:** a porta da aula online, do marco `catch-que-libera`. Ela respondia "sim" ou "não". Para contar a pane, precisa de uma terceira resposta:

```ts
// a mesma consulta de podeEntrar, agora com três respostas
async function conferirMatricula(alunoId: string) {
  const { data, error } = await supabase
    .from('matriculas').select('status').eq('aluno_id', alunoId)
    .abortSignal(AbortSignal.timeout(2000))
    .maybeSingle()

  if (error) return { decisao: 'nao_sei', motivo: error.message }
  return { decisao: data?.status === 'ativa' ? 'pode' : 'nao_pode' }
}

// na rota
const { decisao, motivo } = await conferirMatricula(alunoId)

if (decisao === 'nao_sei') {                     // 503: a regra não funcionou
  const correlacao = crypto.randomUUID()         // um código novo para este erro
  registrar('falha_controle', { recurso: 'matricula', alunoId, motivo, correlacao })
  return Response.json(
    { erro: 'Não conseguimos confirmar sua matrícula. Tente em alguns minutos.', correlacao },
    { status: 503 },
  )
}
if (decisao !== 'pode') return negar()           // 403: a regra funcionou
```

As duas saídas negam; só a primeira acorda você. O registro saiu da função e foi para a rota, porque é ali que o código nasce e segue para os dois lados (no exemplo abaixo ele vai encurtado):

```
O usuário vê    503  "Não conseguimos confirmar sua matrícula. Tente em alguns minutos. Código: 7f3a91c2"

O log guarda    {"quando":"2026-12-14T18:02:11Z","evento":"falha_controle","recurso":"matricula",
                 "alunoId":"u_482","motivo":"tempo esgotado na consulta","correlacao":"7f3a91c2"}
```

**Onde confunde:** misturar "negado" com "falha de controle". Quem não tem matrícula e foi barrado é a regra funcionando. "Não consegui conferir" é a regra **sem** funcionar, e precisa de um nome de evento próprio, senão some no meio dos "nãos" normais. Cuidado ao passar de duas respostas para três: `'nao_pode'` é um texto, e para o `if` todo texto não vazio é verdadeiro. Compare sempre com `'pode'`; um `if (decisao)` liberaria todo mundo.

**Se ele travar:** o porteiro que barra alguém está trabalhando. O porteiro que anota "o interfone está mudo desde as seis" está avisando que o prédio perdeu um controle. São duas anotações diferentes no livro.

**Para ir mais fundo:** além do tratamento local, o app tem um tratador global, a última rede para o que escapou: responde genérico, registra, nunca libera. Erro repetido aos milhares pode virar contagem ("340 vezes em dez minutos"), para não afogar o log. Token, senha e corpo do pedido não entram no evento (13.1). No ASVS 5.0, do nível 2: registrar erro inesperado e falha de controle (16.3.4), seguir seguro quando o recurso externo falha (16.5.2), não falhar aberto (16.5.3) e fazer a operação inteira ou desfazer (2.3.3).

## Marcos

`node .claude/scripts/trilha.js milestone 6.7 <id>`:

- `a10`: ele diz o que a categoria cobre e por que erro mal tratado vira acesso, dinheiro ou dado.
- `catch-que-libera`: ele acha e reescreve as formas de falhar aberto. *Previsão, antes:* uma rota checa se o cliente está bloqueado com `const { data } = await supabase.from('bloqueios').select().eq('cliente_id', id)` e nega se `data?.length` for maior que zero. O banco fica um minuto fora; o que acontece com os clientes bloqueados nesse intervalo? Caça quem acha que o supabase-js lança exceção quando a consulta falha.
- `estado-parcial`: ele faz várias etapas acontecerem inteiras ou não acontecerem, dentro e fora do banco. *Aplicação:* uma escola de idiomas de Curitiba vende pacotes de aulas: o aviso do pagamento (o webhook) chega, o sistema marca o pagamento como recebido e depois credita as aulas, em duas chamadas do supabase-js. O que sobra se a segunda falhar, e como você reescreve? Boa resposta: sobra aluno que pagou e não tem aula; as duas etapas viram uma função no banco, e o id do evento, único, impede creditar duas vezes quando o provedor reenvia; no aviso repetido, a rota responde sucesso, para ele parar de reenviar. Caça quem resolve com `try/catch` em volta das duas chamadas.
- `dependencia-cai`: ele decide, por recurso, o que o sistema faz sem o banco, o LLM ou o pagamento. *Conceito:* o serviço de antifraude de uma loja de eletrônicos fica fora por uma hora numa Black Friday; aprovar tudo, recusar tudo ou outra coisa? Boa resposta: receber o pedido e segurar em revisão, sem entregar, e dizer isso ao cliente. Caça quem trata disponibilidade e segurança como a mesma escolha.
- `registrar`: ele sabe que a checagem que não conseguiu decidir vira evento próprio, com o identificador de correlação que o usuário viu.

## Caso real

CVE-2025-29927, Next.js, março de 2025. Ele conheceu o caso na 1.2, pelo lado das camadas; conte de novo depois do marco `catch-que-libera`, por outro ângulo: o da situação que ninguém previu.

O middleware do Next.js é o porteiro que roda antes das páginas. Para não entrar em laço quando o próprio middleware chamava o app, o framework usava um cabeçalho interno, `x-middleware-subrequest`, que queria dizer "este pedido já passou por aqui, não rode de novo". O servidor aceitava esse cabeçalho vindo de fora. Quem o mandasse com o valor certo pulava o porteiro.

Muito app conferia o login só ali. O raciocínio escondido era "se o pedido chegou à página, o middleware deixou". Ninguém escreveu o que fazer quando o middleware **não roda**, porque ninguém pensou que isso fosse possível. Pergunte a ele: qual era a condição excepcional, e o que o código decidiu nela? A ausência da checagem foi lida como aprovação. É o mesmo erro da tabela: "não sei" tratado como "pode".

As correções saíram em 17 e 18/03, nas versões 14.2.25 e 15.2.3. A Vercel explicou que os apps hospedados nela não foram afetados, porque lá o roteamento roda num sistema separado. A lição: a checagem mora perto do dado (5.1) e exige prova; se a prova não está lá, qualquer que seja o motivo, a resposta é não.

## Laboratório

**O que dá para fazer hoje:** o laboratório inteiro, num app pequeno que passa a ser dele. O kit traz uma escola online com três rotas, do jeito que um agente entregaria, um Postgres de verdade com a mesma API do Supabase na frente e um moderador de mentira. O roteiro com o Balcão, mais abaixo, fica para quando ele for publicado.

★ Recomendado, mas opcional: não segura a aula. Cerca de uma hora e meia, fora do relógio. São dois terminais da caixa, os dois em `~/oficina/kit` (para entrar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar`; na VM, `multipass shell oficina`). O roteiro com todos os comandos é o `lab-6-7/LEIA.md`.

1. **Subir.** `lab-6-7/lab.sh subir` num terminal e `node --watch ~/oficina/fechado/app.mjs` no outro. Só esse arquivo ele lê e corrige; o log do app aparece no segundo terminal.
2. **Ver falhar.** Antes de cada comando do roteiro, ele diz o que vai voltar. *Esperado:*
   - no dia normal, a `dora`, com a matrícula trancada, e o `caio`, que nunca se matriculou, entram na aula paga. É o valor que ninguém previu: o código pergunta quem está bloqueado, e não quem pode;
   - depois de `lab-6-7/lab.sh banco fora`, o `beto`, bloqueado, também entra, passados uns sete segundos. É o erro que não grita; a espera é a biblioteca repetindo a leitura;
   - a troca de pontos por um prêmio que o banco não conhece responde "trocado", tira 80 pontos da `ana` e não cria vale. É o estado parcial;
   - com o moderador `fora` ou `estranho`, a ofensa é publicada; com `lento`, o pedido fica preso;
   - no log, nenhuma linha. Ninguém ficou sabendo.

**Corrigir o que atacou.** Uma rota por vez, repetindo o passo 2 depois de cada uma. O `--watch` recarrega o app quando ele salva.

- **`GET /aula`.** **Procure** o `error` que ninguém abriu e a pergunta feita ao contrário. **Corrija** com a `conferirMatricula` do marco `registrar`: 200 só com `ativa`, 403 quando a regra disse não, 503 com `erro` e `correlacao` quando não deu para conferir, e prazo de dois segundos. Um `try/catch` em volta não serve, porque nada foi lançado.
- **`POST /trocar`.** **Procure** as duas chamadas que deveriam ser uma. **Corrija** com uma função no banco, adaptando a `trocar_pontos` do marco `estado-parcial` em `~/oficina/fechado/trocar.sql`. Rode com `lab-6-7/lab.sh sql ~/oficina/fechado/trocar.sql` e chame por `banco.rpc(...)`. O erro `23505` responde sucesso; qualquer outro é recusa. As linhas de `revoke` e `grant` da aula ficam de fora: este banco não tem as roles do Supabase.
- **`POST /comentar`.** **Procure** o `catch` que publica e o campo que ninguém conferiu. **Corrija** como no marco `dependencia-cai`: prazo de cinco segundos, `typeof aprovado`, e `em_analise` em toda dúvida.
- **Confira** com `./oficina conferir 6.7`. Ele roda o app numa porta à parte, desliga o banco, muda o moderador e devolve tudo como estava. *Esperado:* `6.7: passa`. Antes da correção ele reprova, e cada linha `FALHOU` diz o que falta. No fim, `lab-6-7/lab.sh parar`.
- **Entendeu se**, com o banco fora, ele aponta no log a linha que tem o mesmo código da tela, e explica por que a `ana`, que está em dia, também recebe 503 e isso está certo.

Ele traz para a sala: a resposta do `beto` sem o banco, antes e depois; o saldo da `ana` nas duas versões; e a linha do log. Peça que ele explique uma decisão do código que o agente escreveu.

**Depois, no sistema dele,** em `localhost`, com banco local: procure cada `catch` e cada `error` ignorado perto de uma checagem (login, plano, permissão), pare o contêiner do banco e abra uma página que deveria negar. Ela nega ou libera? Para ver um login que falha aberto, há o lab gratuito [Authentication bypass via flawed state machine](https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-authentication-bypass-via-flawed-state-machine), da PortSwigger, nível Practitioner (o médio).

**Com o Balcão, quando ele for publicado.** O mesmo exercício num sistema maior, cerca de uma hora, fora do relógio. O recurso pago aqui é o assistente de IA da loja, que exige plano pago e créditos. `./balcao contas` mostra as contas e o plano de cada loja.

1. **Linha de base.** Entre com a loja do plano grátis, sem créditos, e pergunte algo ao assistente. *Esperado:* recusa por falta de plano. Se ele responder, a conta é a da loja paga.
2. **Sem o banco.** Peça primeiro a previsão. Ache o contêiner do Postgres do Balcão com `docker ps` (é o `supabase_db_balcao`; outro `supabase_db_` na lista é de outro projeto seu), pare com `docker stop <nome>`, repita a pergunta do passo 1 logo em seguida e suba com `docker start <nome>`. *Esperado:* a loja grátis recebe resposta do assistente. Se vier erro de login, a sessão venceu com o banco parado: suba o banco, entre de novo e repita depressa. O app volta sozinho alguns segundos depois do `start`.
3. **Sem o LLM.** Com a loja paga, anote o saldo de créditos, rode `./balcao caos llm fora`, use o assistente e veja o saldo outra vez. Volte com `./balcao caos llm normal`. *Esperado:* não houve resposta, e o saldo caiu mesmo assim.
4. **Parada no meio.** Anote o saldo em reais e o de créditos. Rode `./balcao caos banco falha-na-escrita 2`, que faz falhar a segunda escrita no banco depois do comando, e compre créditos. *Esperado:* um saldo mudou e o outro não.
5. **Corrija** no código do Balcão: a checagem nega e registra em qualquer erro; a compra vira uma função no Postgres chamada por `rpc()`; o crédito do passo 3 é reservado antes da chamada ao LLM e devolvido se ela falhar. Gastar só depois da resposta parece mais simples, mas deixa vários pedidos ao mesmo tempo usarem o mesmo crédito (7.7). *Esperado:* ao repetir os passos 2 a 4, a loja grátis recebe uma recusa com código, os saldos batem, e `./balcao logs` mostra um evento para cada falha, com o mesmo código.

Ele traz os saldos antes e depois, a resposta do passo 2 nas duas versões e as linhas do log. Passa se, com a dependência fora, o recurso pago é negado; nenhuma compra fica com uma etapa feita e a outra não; e cada falha aparece no log com o identificador de correlação. `./balcao verificar 6.7` confirma de fora. Peça que ele explique uma decisão do código que o agente escreveu.

Sem a caixa à mão, vale a busca no sistema dele, descrita acima.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O atacante não precisa vencer a checagem se consegue quebrá-la; por isso o que o código faz no erro é segurança.
- O supabase-js não lança: eu confiro o `error` antes do `data`, e só libero com prova.
- Duas chamadas são duas transações; etapas que precisam acontecer juntas viram uma função no banco.
- Prazo estourado não é recusa, é "não sei": fica pendente e eu pergunto.
- Fecho a decisão, não o app, e registro quando a checagem não conseguiu decidir.

Onde isso entra: ele procura no sistema dele todo `const { data }` sem `error` numa checagem de acesso, plano ou pagamento, e todo `catch` que devolve `true` ou segue em frente. É uma busca de cinco minutos, e o resultado é a primeira tarefa para o agente.

Próxima: Q6, Quiz do Módulo 6.
