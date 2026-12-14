---
name: aula-13-1
description: Aula 13.1, Logs, auditoria, alertas e iscas. O que registrar e o que nunca registrar (nem pôr na URL), a trilha de auditoria que o atacante não apaga, poucos alertas que pegam os ataques da própria trilha e a linha-isca que denuncia a exfiltração (A09:2025). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 13.1: Logs, auditoria, alertas e iscas

**Goal:** o aluno decide quais eventos de segurança o sistema dele registra e com que campos, tira segredo e PII do log e da URL, monta uma trilha de auditoria só de inserção com cópia fora da conta, escreve no máximo cinco alertas com dono, planta uma isca no banco e prova, no Balcão, que os ataques que ele mesmo fez na trilha agora disparam alerta.

Contexto para discorrer, do seu jeito: a A09:2025, *Security Logging and Alerting Failures*, é não perceber o ataque. Abra perguntando quantos dos ataques que ele fez no Balcão desde a 2.1 alguém teria notado em produção. Nenhum.

O que registrar: login e falha de login, MFA e reset, mudança de papel, plano ou permissão, ação de admin, falha de autorização (403 em série é alguém testando IDs), exportação em massa, uso de chave e de crédito de IA, chamada de ferramenta do agente com os argumentos, exceção inesperada e falha de controle (6.7). Cada evento diz quem, o quê, quando (UTC), de onde e com que resultado, mais o ID de requisição que costura as camadas. O inventário de logs diz o que cada camada grava e onde: o app, o Supabase (API, Postgres e Auth, cuja trilha só vai para a tabela `auth.audit_log_entries` se essa opção estiver ligada, e vem sem IP na maioria dos logins: o seu evento grava o dele), a Vercel, o GitHub (o security log da conta guarda 90 dias) e o provedor de LLM (uso por chave). A retenção decide se a prova existe: no Supabase, logs de API e banco ficam 1 dia no Free, 7 no Pro, 28 no Team; na Vercel, os de runtime ficam 1 hora no Hobby e 1 dia no Pro.

O que nunca registrar: senha, token, cookie, chave, string de conexão, prompt com dado de cliente, CPF completo. A redação acontece na origem, e lista do que pode entrar ganha de lista do que não pode: logger que grava "os cabeçalhos" grava o próximo cabeçalho sensível que alguém inventar. Dado sensível nunca vai na URL: a query aparece no log de acesso da plataforma e do proxy, no histórico do navegador e no `Referer` (os navegadores hoje mandam só a origem para outro site por padrão, mas a URL inteira para o mesmo site, e uma página pode afrouxar a regra). Log também é dado pessoal (M14): o Marco Civil (art. 15) obriga o provedor de aplicação, pessoa jurídica com fins econômicos, a guardar os registros de acesso (data, hora e IP) por 6 meses, sob sigilo; a LGPD proíbe guardar o resto além do necessário. É leitura de lei: na dúvida, jurídico.

A trilha que o atacante não apaga tem camadas. Log estruturado em JSON: o codificador escapa a quebra de linha que forjaria uma linha falsa (injeção em log, CWE-117). Tabela `audit_log` só de inserção: `REVOKE UPDATE, DELETE, TRUNCATE` das roles do app (`anon`, `authenticated`, `service_role`, a `app_rw` da 5.2), trigger `BEFORE UPDATE OR DELETE` que lança erro e outro `BEFORE TRUNCATE`, porque o `TRUNCATE` não dispara trigger de DELETE. O limite: o dono da tabela desliga trigger e devolve permissão. Por isso a cópia sai da conta enquanto acontece, por log drain (Supabase e Vercel, a partir do Pro) para um destino com credencial que produção não tem. O pgaudit acrescenta o que passa direto no banco; a doc do Supabase avisa que registrar linhas expõe valores sensíveis, então o escopo é estreito (uma role, uma tabela).

Alertas: poucos e acionáveis, cada um com dono e roteiro (13.2). A conta da taxa-base (Berkeley): com 0,1% de falso positivo, mil requisições por dia dão 1 alarme falso; 10 milhões dão 10 mil, para os mesmos 5 ataques reais. Alerta que toca toda hora vira ruído. Os que valem para um SaaS pequeno: rajada de falhas de login seguida de sucesso, 403 em série do mesmo usuário, admin novo, policy de RLS alterada, gasto de LLM fora do padrão, login de país novo. O Sigma é um formato aberto de detecção, traduzido para cada ferramenta: só o conceito.

Iscas: a própria A09 recomenda honeytokens, dado que nenhum uso legítimo toca, quase sem falso positivo. A linha-isca é um "cliente" arquivado que nenhuma tela mostra; se aparece numa resposta ou exportação, alguém leu a tabela inteira. O ponto de checagem decide o que ela pega: no DAL, quem passou pelo app (IDOR, exportação); leitura direta no banco, só o pgaudit. Um email-isca do Canarytokens no cadastro avisa quando o dado é usado lá fora. As credenciais-isca são da 10.1.

Sala e oficina. A 4.1 (stuffing), a 5.1 (IDOR), a 5.2 (roles), a 6.7 (falha de controle) e a 10.1 (canarytokens) já foram dadas: referencie. Fica para depois: o que fazer quando o alerta toca (13.2), backup (13.3), pseudonimizar a auditoria na exclusão de conta (14.2); operar observabilidade, na trilha Infraestrutura.

## Marcos

`node .claude/scripts/trilha.js milestone 13.1 <id>`:

- `o-que-logar`: ele lista os eventos de segurança do sistema dele, com quem, o quê, quando, de onde e resultado, e sabe onde cada camada guarda e por quanto tempo.
- `o-que-nao-logar`: ele tira segredo e PII do log por lista do que entra, e nada sensível vai na URL. *Previsão, antes:* uma clínica de estética de Goiânia busca pacientes por `?cpf=` e o logger dela grava só método, rota sem query e status. Onde o CPF continua registrado? Caça quem acha que o log é só o que o código dele escreve.
- `trilha-imutavel`: ele monta a auditoria só de inserção e sabe por que ela precisa de cópia fora da conta. *Conceito:* você revogou UPDATE, DELETE e TRUNCATE das roles do app e pôs os triggers. Quem roubou a chave secreta apaga o rastro? E quem tem a senha do `postgres`? Caça quem acha que REVOKE e trigger valem contra o dono da tabela.
- `alertas`: ele escreve poucos alertas, com dono, limiar e roteiro. *Aplicação:* uma loja de roupas de Recife liga "5 falhas seguidas de sucesso na mesma conta"; na primeira semana toca 40 vezes, todas de clientes que erraram a senha. O que muda na regra? Caça quem resolve subindo o limiar até o alerta não pegar mais nada.
- `iscas`: ele planta a isca onde só leitura em massa alcança e sabe o que cada ponto de checagem enxerga.

## Caso real

Okta (set.-out. 2023). A credencial de uma conta de serviço do suporte, salva na conta Google pessoal de um funcionário (a via mais provável, segundo a Okta), deu acesso de 28/09 a 17/10; saíram arquivos HAR com tokens de sessão de clientes. A 1Password avisou em 29/09. Abrir um anexo dentro do caso gerava um tipo de evento; ir direto à aba de arquivos, como o atacante fez, gerava outro, e por 14 dias a investigação não viu os downloads. O anúncio falou em 134 clientes; em 29/11 a Okta corrigiu: nome e email de todos os usuários do sistema de suporte também tinham saído, num relatório que o atacante rodou sem filtro e que denunciava o alcance pelo tamanho do arquivo. Lição: o log existia; faltava saber que evento procurar e ter alerta para o caminho que ninguém usa.

## Laboratório

Na oficina, contra o Balcão (★). O tutor dá a funcionalidade, nunca a rota.

1. Antes de mexer: rode `./balcao logs` e `./balcao logs borda`, procure o valor de um cookie, um `authorization` e o CPF da busca de clientes. Anote onde cada um aparece.
2. Crie a `audit_log` só de inserção (revoke das roles do app, os dois triggers), com eventos de login, falha de login, troca de papel, 403, exportação e chamada de ferramenta do assistente.
3. Troque o logger por um com lista do que entra, ID de requisição e redação de `authorization`, `cookie`, `password` e chaves. A busca de clientes passa a receber o CPF no corpo.
4. Escreva `alertas.sql` com views `alerta_*`: 5 ou mais falhas seguidas de sucesso na mesma conta; 10 ou mais 403 do mesmo usuário em 5 minutos; leitura da isca. Plante a isca na loja A, como cliente arquivado.
5. Repita o stuffing da 4.1, o IDOR da 5.1 e uma exportação de clientes (quem pulou usa `./balcao repetir 4.1`, `5.1` ou `exportacao`). Rode `./balcao alertas`.

Passa se (o `./balcao verificar 13.1` confere de fora): cada ataque aparece num alerta com quem, quando e o quê; a exportação dispara a isca; `grep` nos logs não acha token, cookie, senha nem CPF; e com a chave secreta e com a `app_rw` nenhuma linha de auditoria é alterada ou apagada. Ele mostra `alertas.sql`, a saída dos alertas e a tentativa de apagar recusada. Extra: pgaudit numa tabela-isca separada.

Próxima: 13.2, Resposta a incidente e comunicação. Gancho: o alerta tocou às duas da manhã; agora alguém precisa saber o que fazer primeiro, e o que não apagar.
