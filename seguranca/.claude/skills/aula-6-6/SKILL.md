---
name: aula-6-6
description: Aula 6.6, Misconfiguração e o que o app publica sem querer. O que um app entrega sem ninguém pedir (debug, stack trace, .env, .git, source map, documentação interna, conta padrão), como achar com ZAP e nuclei, e o que nenhuma varredura acha. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.6: Misconfiguração e o que o app publica sem querer

**Goal:** o aluno lista o que um app em produção publica sem querer e de onde cada coisa vem (pasta pública, build, padrão de ferramenta, rota esquecida, conta de exemplo), faz o erro sair genérico com um identificador e o detalhe ir para o log, roda uma varredura passiva e um template próprio contra um alvo local, separa achado de ruído, e sabe dizer o que a ferramenta não tinha como achar.

Contexto para discorrer, do seu jeito: misconfiguração é falha que não está em nenhuma linha de lógica: está no que foi ligado, deixado ou publicado. No Top 10:2025 ela subiu do 5º para o 2º lugar (A02), e a OWASP registra que toda aplicação testada tinha alguma. O atacante começa por ela porque é barata: um `GET` em caminhos conhecidos, sem login, e a resposta diz se vale continuar.

O que vaza, e de onde vem. O que vai para a pasta pública ou para a saída do build pode ser servido, e um servidor estático apontado para a raiz do projeto serve o `.env` e o `.git` (o comportamento com arquivos que começam com ponto muda de servidor para servidor: confere-se pedindo, não supondo). Com o `.git`, o atacante reconstrói o repositório e o histórico, inclusive o segredo apagado três commits atrás (a 8.1 volta). Variável com prefixo `NEXT_PUBLIC_` ou `VITE_` vai para o bundle por definição. Source map reconstrói o código original do bundle com nomes e comentários; no Next.js e no Vite ele vem desligado no build de produção, e liga com uma opção (`productionBrowserSourceMaps`, `build.sourcemap`) que alguém ativou para depurar e esqueceu. O source map não cria o segredo, porque o bundle minificado já é público; ele só tira o trabalho de quem lê. Rota de teste, `/api/debug`, health check que devolve variáveis de ambiente, Swagger ou OpenAPI de uso interno, painel admin sem rede restrita, listagem de diretório, método `TRACE`, CORS aberto (2.3), cabeçalhos ausentes (2.5), deploy de preview com dado real e sem proteção. E o padrão que ninguém trocou: o Supabase auto-hospedado traz no `.env.example` um `JWT_SECRET` e chaves de demonstração, com o aviso em maiúsculas para trocar antes de subir; quem não troca entrega a qualquer um o poder de assinar um token de `service_role`. Na mesma família está a configuração que falha aberta: no vulnerable-node, se a variável `DEBUG_ERRORS` some, o debug **liga**, porque o padrão do código é `"1"`. O padrão seguro é o que vale quando ninguém configurou nada.

Mensagens de erro. O erro que chega ao usuário diz o que ele pode fazer e traz um identificador; o detalhe (stack, SQL, nome de constraint, versão de biblioteca) vai para o log com o mesmo identificador (a 13.1 trata o log). O Next.js já faz isso nos Server Components em produção: troca a mensagem por uma genérica com um `digest` que casa com o log do servidor. O vazamento comum no stack do aluno é o código dele: o Route Handler que devolve `error.message` do Supabase com nome de tabela e de coluna, ou `JSON.stringify(err)`. Erro verboso é reconhecimento grátis: confirma a injeção da 6.1 e mapeia o stack.

Varredura. O baseline do ZAP roda o spider por um minuto e só observa (não ataca): pega cabeçalho ausente, cookie sem flag, informação vazando nas respostas que ele viu. Não adivinha caminho que nenhuma página linka, então não acha o `.env`. O nuclei faz o contrário: pede caminhos conhecidos a partir de templates, e só acha o que algum template descreve. Nenhum dos dois entende quem pode ver o quê (M5), lógica de negócio (7.6) ou o que é segredo no contexto do cliente. O relatório vem com ruído, e triar é parte do trabalho: cada alerta vira real, ruído ou aceito com motivo escrito.

Sala e oficina. A 2.3, a 2.5 e a 6.1 já foram dadas: referencie. Fica para depois: segredos e histórico do git (8.1), inventário de API e rota antiga (7.2), reconhecimento com fuzzing (12.1), logs (13.1).

## Marcos

`node .claude/scripts/trilha.js milestone 6.6 <id>`:

- `publicado-sem-querer`: ele diz de onde vem cada vazamento (`public/`, build, `.git`, prefixo público) e confere o que o build entrega. *Aplicação:* uma confeitaria de Belo Horizonte tem o site em Vite na Vercel, e você descobre que o build de produção publica o source map. O que você confere antes de decidir se é grave? Caça quem trata o source map como o vazamento em si e esquece de procurar segredo no bundle.
- `so-o-necessario`: ele sabe o que não vai para produção (rota de teste, documentação interna, painel, preview com dado real) e como tirar.
- `contas-padrao`: ele reconhece credencial e chave de exemplo como porta aberta, e o padrão de configuração que falha aberto. *Conceito:* por que um `JWT_SECRET` de exemplo num Supabase auto-hospedado é tão grave quanto vazar a chave secreta? Caça quem acha que segredo padrão só importa se alguém souber que o sistema existe.
- `mensagens`: ele faz o erro sair genérico com identificador e o detalhe ir para o log.
- `varredura`: ele roda ZAP e nuclei, tria o relatório e lista o que a varredura não acha. *Previsão, antes:* o `.env` está publicado e nenhuma página aponta para ele; o baseline do ZAP acha? Caça quem acha que scanner limpo quer dizer app limpo.

## Caso real

Claude Code (31/03/2026): a versão 2.1.88 do pacote `@anthropic-ai/claude-code` foi publicada no npm com um source map de depuração que permitia baixar o código TypeScript original, com cerca de 1.900 arquivos. A ferramenta de build gerava source map por padrão e nada no processo de publicação conferia o que ia no pacote. A empresa chamou de erro humano de empacotamento e disse que não havia dado de cliente nem credencial. A lição vale para o site do aluno: o que vai para o público é o que o build gera, não o que ele pensa que gera, e se confere com lista explícita do que entra (o `files` do `package.json`, o `npm pack --dry-run`, olhar a pasta de saída do build).

## Laboratório

Na oficina, em rede interna.

1. No vulnerable-node: provoque os três erros verbosos do lab 09 (busca com aspas, ordenação inválida, produto com ID que não é número). Desligue o debug e veja o erro sumir. Depois **apague** a variável do `docker-compose.yml` e confira: o debug voltou. Corrija o padrão no `config.js` para desligado.
2. Suba o Balcão em modo de produção (`./balcao subir --producao`). Rode o baseline do ZAP pela imagem oficial, na mesma rede, gravando o relatório em HTML.
3. Trie o relatório: cada alerta vira real, ruído ou aceito com motivo.
4. Escreva um template do nuclei que acha `/.env` publicado (status 200 e linha `NOME=valor` no corpo) e rode contra o Balcão pela imagem `projectdiscovery/nuclei`.
5. À mão, com o navegador do Burp e o DevTools, procure o que o build de produção entrega além do app: arquivo de configuração, mapa do código, rota de depuração, documentação de API. Corrija no código do Balcão e rode de novo o passo 4.

Passa se: o template acha o `.env` antes e não acha depois; o relatório do ZAP está triado com motivo; e ele lista o que achou à mão e o ZAP não, dizendo por que a ferramenta não tinha como achar.

Próxima: 6.7, Falhar fechado: exceções e estado parcial.
