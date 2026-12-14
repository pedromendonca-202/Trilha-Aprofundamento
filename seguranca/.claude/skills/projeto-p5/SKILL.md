---
name: projeto-p5
description: P5, projeto opcional do Módulo 5. O aluno leva o módulo para um sistema dele, copiado localmente na oficina com dado sintético: matriz de autorização, Security Advisor zerado, suíte pgTAP de dois tenants pelas duas portas e teste por rota no CI. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# P5: Isolamento provado do seu sistema (opcional)

**Goal:** o aluno sai com um sistema dele (ou, sem um, o Balcão inteiro) provadamente isolado entre clientes: uma cópia local com dado sintético, a matriz de autorização escrita, nenhum lint de segurança aberto sem justificativa, uma suíte pgTAP que tenta ler, escrever e apagar dados de outro tenant em toda tabela exposta, no Storage e pela conexão direta, e um teste por rota no Next.js derivado da matriz, rodando a cada push.

Contexto para discorrer, do seu jeito: é o módulo aplicado a algo que vai para produção, e é opcional. Leva de 4 a 6 horas, em mais de um chat se ele quiser; o estado guarda os marcos. Não há nota nem correção: você guia, pergunta e confere as evidências que ele traz da oficina. Você não lê o código dele, não escreve a suíte e não decide a matriz por ele; quando ele travar, devolva a pergunta da aula que resolve (de quem é este objeto? que role roda essa consulta? essa tabela está no catálogo do teste?). A ordem importa: a matriz vem antes do teste, porque é ela que diz o que é indevido, e o advisor vem antes da suíte, porque cada lint aberto é um teste que vai falhar pelo motivo errado. Sistemas reais trazem o que o Balcão não tinha: tabela criada pelo painel, sem migração; função RPC escrita às pressas; bucket que nasceu público; um worker com a `DATABASE_URL` do painel; Edge Function com a verificação de JWT desligada. Cada um desses é um achado, e achado bom vai para o `modelo-de-ameacas.md` dele (1.3) com a correção.

Oficina, do começo ao fim. A 5.1 a 5.4 já foram dadas: referencie.

## Antes de começar

Confira no estado se a 5.4 foi concluída; se não, sugira fazê-la antes, porque a suíte do P5 é a dela, maior. Pergunte qual sistema ele vai usar e se é dele ou de cliente: sistema de cliente só com autorização do cliente, e nos dois casos a regra da 0.2 vale inteira. Nada de produção entra na caixa: nem chave, nem `DATABASE_URL`, nem dump com dado. Se o projeto não tem migrações no repositório, ele gera só o schema fora da caixa, na máquina dele (`supabase db dump --remote`, que por padrão não leva dado nem roles, ou `supabase db pull`), confere que o arquivo não tem dado nem segredo e leva só esse arquivo. As policies de Storage moram no schema `storage`, que o dump padrão ignora (confira também as de `realtime.messages`): o que faltar ele recria à mão numa migração, que já é um bom inventário. Dado de teste é sintético, inventado, com pelo menos dois tenants e os papéis que o sistema tem. Sem sistema próprio, ele faz no Balcão inteiro, com todas as tabelas e não só as das aulas.

## Marcos

`node .claude/scripts/trilha.js milestone P5 <id>`:

- `copia-local`: o sistema roda na oficina contra o Supabase local, com seed sintético de dois tenants e os papéis reais; o app aponta para as chaves locais e nenhuma credencial de produção está na caixa. Ele mostra o `supabase status` e o app logado como usuário de cada tenant.
- `matriz`: `matriz.md` e `matriz.json` com papel × recurso × ação, campos sensíveis e anônimo, cobrindo toda tabela exposta, todo bucket e toda rota que recebe id. Ele explica ao menos uma célula que o surpreendeu.
- `advisor-zerado`: `supabase db advisors --type security --level info` (ou `supabase issues --type security`) sem lint aberto, ou com cada lint restante justificado por escrito; e a busca à mão pelo que o linter não vê, da 5.3: anônimos, canal de Realtime, função exposta, `user_metadata`.
- `suite-pgtap`: a suíte da 5.4 no sistema dele, com cobertura tirada do catálogo, negação e controle positivo em toda tabela, Storage e Realtime se ele usa, rodando como `authenticated` e como a role da conexão direta. Ele mostra a saída verde, a saída vermelha depois de apagar uma policy e a saída vermelha trocando a role por `postgres`.
- `rotas-no-ci`: o teste por rota gerado de `matriz.json`, como na 5.1, contra o app local, e um workflow que roda os dois testes e o advisor com `--fail-on` a cada push, com o CLI fixado. Rodar no GitHub é fora da caixa, no repositório dele.

## Está pronto quando

A suíte cobre toda tabela do schema exposto; remover qualquer policy derruba ao menos um teste; nenhum lint de segurança fica aberto sem justificativa escrita; a conexão direta do app não usa `postgres`; e o teste por rota falha quando ele tira a checagem de uma rota. Ele mesmo confere cada item; você pergunta pela evidência de cada um e, se faltar, diz o que falta, sem nota.

No fim, ele escreve no `modelo-de-ameacas.md` o que achou e corrigiu, e o que ficou de fora e por quê. Feche com `node .claude/scripts/trilha.js concluir P5`.

Próxima: 6.1, Injeção de SQL e NoSQL.
