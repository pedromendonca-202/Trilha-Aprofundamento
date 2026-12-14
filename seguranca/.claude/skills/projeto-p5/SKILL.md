---
name: projeto-p5
description: P5, projeto opcional do Módulo 5. O aluno leva o módulo para um sistema dele, copiado localmente na oficina com dado sintético, com matriz de autorização, Security Advisor zerado, suíte pgTAP de dois tenants pelas duas portas e teste por rota no CI. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# P5: Isolamento provado do seu sistema (opcional)

**Goal:** o aluno sai com um sistema dele (ou, sem um, o Balcão inteiro) provadamente isolado entre clientes: uma cópia local com dado sintético, a matriz de autorização escrita, nenhum lint de segurança aberto sem justificativa, uma suíte pgTAP que tenta ler, escrever e apagar dados de outro tenant em toda tabela exposta, no Storage e pela conexão direta, e um teste por rota no Next.js derivado da matriz, rodando a cada push.

Contexto para discorrer, do seu jeito: é o módulo aplicado a algo que vai para produção, e é opcional. Leva de 4 a 6 horas, em mais de um chat se ele quiser; o estado guarda os marcos. Não há nota nem correção: você guia, pergunta e confere as evidências que ele traz da oficina. Explique no começo a ordem e o porquê dela, porque é o que mais ajuda quem faz sozinho:

1. **Cópia** primeiro, para poder quebrar sem medo.
2. **Matriz** antes do teste, porque é ela que diz o que é indevido.
3. **Advisor** antes da suíte, porque cada lint aberto é um teste que vai falhar pelo motivo errado.
4. **Suíte** do banco, pelas duas portas.
5. **Rotas e CI** por último, para o que ele provou hoje continuar provado amanhã.

Você não lê o código dele, não escreve a suíte e não decide a matriz por ele. Quando ele travar, devolva a pergunta da aula que resolve: de quem é este objeto (5.1)? que role roda essa consulta (5.2)? quem escreve o dado que a policy lê (5.3)? essa tabela está no catálogo do teste (5.4)? Sistemas reais trazem o que o Balcão não tinha: tabela criada pelo painel, sem migração; função RPC escrita às pressas; bucket que nasceu público; um worker com a `DATABASE_URL` do painel; Edge Function com a verificação de JWT desligada. Cada um desses é um achado, e achado bom vai para o `modelo-de-ameacas.md` dele (1.3) com a correção.

Oficina, do começo ao fim. A 5.1 a 5.4 já foram dadas: referencie.

## Antes de começar

**O que dá para fazer hoje.** O projeto inteiro, num sistema dele: a caixa já traz o Supabase CLI, e nada do passo a passo depende do kit. O que ainda não foi publicado é o Balcão, a alternativa de quem não tem sistema próprio. Nesse caso, ele cria um projeto pequeno na caixa, com o sistema das óticas da 5.3 e da 5.4: três ou quatro tabelas, dois tenants inventados, as policies e a suíte. Para esse tamanho, confira as tabelas, corrija as policies e dê por certo quando a suíte fica verde e cada policy apagada derruba ao menos um teste; `rotas-no-ci` só entra se houver um app com rotas.

Ele traz para a sala: a matriz, a saída verde e as três vermelhas. O projeto é opcional e não segura a trilha.

Confira no estado se a 5.4 foi concluída; se não, sugira fazê-la antes, porque a suíte do P5 é a dela, maior.

Pergunte qual sistema ele vai usar e se é dele ou de cliente. Sistema de cliente, só com autorização do cliente. Nos dois casos, a regra da 0.2 vale inteira: **nada de produção entra na caixa**. Nem chave, nem `DATABASE_URL`, nem dump com dado. O que entra é o código, o desenho das tabelas e dado inventado.

Ajude a escolher o tamanho. Um sistema com dez tabelas cabe no projeto; um com oitenta, não. Se for grande, comece pelo pedaço que guarda dado de cliente e escreva o que ficou de fora. Sem sistema próprio, ele faz no Balcão inteiro, com todas as tabelas, e não só as das aulas. O Balcão ainda não foi publicado: até lá, quem não tem sistema próprio usa as óticas da 5.3 e 5.4, com mais tabelas criadas por ele, ou deixa o P5, que é opcional, para depois.

Se o sistema dele não usa Supabase, o projeto vale do mesmo jeito onde houver Postgres: o advisor vira as perguntas da 5.3 feitas à mão, e a suíte roda só pela porta que existe.

## Passo a passo

### copia-local

**Faça:** ponha o código na oficina. Se as tabelas estão em migrações no repositório, `supabase start` já monta o banco. Se não estão, gere só o desenho, **fora da caixa**, na máquina dele: `supabase db dump --remote`, que por padrão não leva dado nem roles, ou `supabase db pull`. Abra o arquivo, confira que não há dado nem segredo, e leve só ele.

As regras de arquivo e de canal moram em outros schemas, que esse comando deixa de fora. Para saber se existem, rode no editor SQL do painel a consulta abaixo, que só lê, e nada além dela: o editor também escreve, e como `postgres`. O que aparecer, recrie numa migração:

```sql
select schemaname, tablename, policyname, cmd, roles, qual, with_check
from pg_policies where schemaname in ('storage', 'realtime');
```

Depois escreva um `seed.sql` com dois tenants inventados, os papéis reais do sistema e pelo menos um registro de cada tipo em cada tenant. Aponte o app para as chaves que o `supabase status` mostra.

**Esperado:** o app abre em `localhost`, e cada usuário vê só o próprio tenant na tela. **Se o app mostrar dado que ele reconhece como real, pare:** ele ainda está falando com a produção. Confira a URL do Supabase no `.env`.

### matriz

**Faça:** `matriz.md`, para gente ler, e `matriz.json`, para o teste ler. Uma linha por recurso e ação, uma coluna por papel, e a coluna do anônimo. Parta de três listas, para não depender da memória: as tabelas de `public`, os buckets, e as rotas e actions que recebem id. Campos sensíveis ganham linha própria.

**Esperado:** aparecem células que ninguém tinha decidido. É o resultado mais valioso do passo. Em sistema de cliente, quem decide é o cliente. **Se tudo saiu "sim" ou "não"**, falta o "do próprio tenant"; **se tudo saiu óbvio**, pergunte pelo atendente que foi promovido, pela pessoa em dois tenants e por quem saiu ontem.

### advisor-zerado

**Faça:** `supabase db advisors --type security --level info`, e também o `splinter.sql` do repositório, por `psql`, porque o comando não traz todos os lints (5.3). Para cada um, primeiro a pergunta "o que alguém faria com isto?", depois a correção ou uma linha de justificativa.

Em seguida, à mão, o que o linter não vê:

- policy `to authenticated` em tabela que anônimo não devia ler, se o login anônimo está ligado;
- função em `public` que obedece a um parâmetro;
- bucket público com arquivo de cliente;
- canal de Realtime sem `private: true`, ou com o acesso público ligado;
- papel ou plano lido de `user_metadata` no **código do app**, que o linter não lê;
- quem conecta pela `DATABASE_URL`, e com que role.

**Esperado:** nenhum ERROR nem WARN sem explicação, e a lista acima respondida, item por item. **Se uma correção quebrar uma tela**, não desfaça: descubra qual célula da matriz aquela tela está usando.

### suite-pgtap

**Faça:** a suíte da 5.4, na ordem que dá resultado mais cedo:

1. O arquivo de cobertura, tirado do catálogo. Ele falha e entrega a lista de tabelas.
2. Um arquivo completo para **uma** tabela, a mais sensível: o que pode, o que não pode, e a linha do outro tenant intacta.
3. Sabote essa tabela. Só copie o modelo para as outras depois de vê-lo ficar vermelho.
4. As outras tabelas, os arquivos e os canais, se ele usa.
5. A segunda porta, com a role da conexão direta. Se hoje o app conecta como `postgres`, criar a role nova faz parte do projeto (5.2).

**Esperado:** verde com as policies certas, e três vermelhos provocados: uma policy `using (true)` a mais derruba um teste de "não"; uma policy apagada derruba um de "pode"; trocar a role por `postgres` derruba os de "não" da segunda porta. **Se uma sabotagem não derrubar nada**, falta um teste. Apague cada policy, uma por vez, e anote qual ninguém percebeu.

### rotas-no-ci

**Faça:** o teste por rota gerado de `matriz.json`, como na 5.1, contra o app local: para cada célula, o pedido com o usuário certo e o código esperado. Server Action pode recusar e responder 200 mesmo assim (5.1); nela, compare o efeito no banco. Depois, um workflow que a cada push sobe o banco, roda o advisor com `--fail-on warn`, a suíte, o app e o teste das rotas. CLI e actions com versão fixada. Rodar no GitHub é fora da caixa, no repositório dele, e só com chaves locais: nenhum segredo de produção nesse workflow. Por fim, torne o check obrigatório na proteção da `main` (5.4); sem isso ele avisa, mas não barra.

**Esperado:** tirar a checagem de uma rota deixa o teste vermelho. **Se continuar verde**, pode ser boa notícia, porque o RLS segurou por baixo: confira se a resposta veio vazia ou se o teste nem chamou a rota.

## Marcos

`node .claude/scripts/trilha.js milestone P5 <id>`:

- `copia-local`: o sistema roda na oficina contra o Supabase local, com seed sintético de dois tenants e os papéis reais; o app aponta para as chaves locais e nenhuma credencial de produção está na caixa. Ele mostra o `supabase status`, sem colar a chave secreta, e o app logado como usuário de cada tenant.
- `matriz`: `matriz.md` e `matriz.json` com papel × recurso × ação, campos sensíveis e anônimo, cobrindo toda tabela exposta, todo bucket e toda rota que recebe id. Ele explica ao menos uma célula que o surpreendeu.
- `advisor-zerado`: nenhum lint de segurança aberto, ou cada um dos restantes justificado por escrito, e a lista do que o linter não vê respondida. Ele conta um achado que o linter não pegou, ou diz como procurou.
- `suite-pgtap`: cobertura tirada do catálogo, negação e controle positivo em toda tabela, Storage e Realtime se ele usa, rodando como `authenticated` e como a role da conexão direta. Ele mostra a saída verde e as três vermelhas, com o nome da prova que caiu.
- `rotas-no-ci`: o teste por rota gerado de `matriz.json` e o workflow que roda os dois testes e o advisor com `--fail-on` a cada push, com o CLI fixado. Ele mostra o teste caindo ao tirar a checagem de uma rota.

## Está pronto quando

A suíte cobre toda tabela do schema exposto; remover qualquer policy derruba ao menos um teste; nenhum lint de segurança fica aberto sem justificativa escrita; a conexão direta do app não usa `postgres`; e o teste por rota falha quando ele tira a checagem de uma rota. Ele mesmo confere cada item; você pergunta pela evidência de cada um e, se faltar, diz o que falta, sem nota.

No fim, ele escreve no `modelo-de-ameacas.md` o que achou e corrigiu, e o que ficou de fora e por quê. O que ele corrigiu na cópia ainda não está em produção: combine com ele a ordem de levar as migrações, com as rotas que dependem delas. Feche com `node .claude/scripts/trilha.js concluir P5`.

Próxima: 6.1, Injeção de SQL e NoSQL.
