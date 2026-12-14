# Referências, aula 6.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês; URLs abertas em 14/12/2026. A única em português é o vídeo longo da sugerida. O exemplo do build foi gerado com Vite 8.4.2, e o template do `.git` e o gabarito do `.env` (passo 5) rodaram com o nuclei 3.11.1 contra um servidor local: acham o arquivo publicado e ficam quietos num app que responde 200 a tudo. O Top 10:2025 tem tradução pt-BR no repositório da OWASP (https://github.com/OWASP/Top10 , pasta `2025/docs/pt-BR`); ofereça se ele preferir ler em português.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `publicado-sem-querer`**

- **InfoQ, *Claude Code Source via npm Source Map File*** — infoq.com, abr/2026 · ~6 min de leitura
  https://www.infoq.com/news/2026/04/claude-code-source-leak/
  O caso real: a versão publicada com o source map, para onde o mapa apontava, o que a empresa declarou e as três formas simples de evitar. A matéria diz que o Bun gera source map por padrão; a documentação do Bun diz o contrário.

- **Bun Docs, *Bundler*, opção `sourcemap`** — bun.com · 1 min (a opção)
  https://bun.com/docs/bundler
  O padrão é `none`, sem source map. Por isso a aula não afirma por que o mapa foi gerado no caso real.

- **Next.js Docs, *productionBrowserSourceMaps*** — nextjs.org · 2 min
  https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps
  A própria documentação diz que o source map fica desligado no build de produção para não vazar o código, e que ligado ele é servido ao lado dos arquivos JS.

- **Vite Docs, *Build Options*, seção `build.sourcemap`** — vite.dev · 1 min (a seção)
  https://vite.dev/config/build-options#build-sourcemap
  O equivalente no Vite: padrão `false`, e as opções `true`, `inline` e `hidden`.

- **Vite Docs, *Env Variables and Modes*** — vite.dev · ~5 min de leitura
  https://vite.dev/guide/env-and-mode
  Variável com prefixo `VITE_` vai para o código do cliente; o exemplo da página mostra a que vaza e a que não vaza.

- **Vercel Docs, *Protected Source Maps*** — vercel.com · ~3 min de leitura
  https://vercel.com/docs/deployment-protection/protected-source-maps
  Os `.map` respondem 404 a quem não tem acesso ao projeto: ligado de fábrica em projeto novo, opcional nos antigos.

- **arthaud/git-dumper** — GitHub · 2 min (o README)
  https://github.com/arthaud/git-dumper
  A ferramenta que reconstrói um repositório a partir de um `.git` publicado num site. Só para entender o que o atacante faz; não rode contra site de ninguém.

Na Aplicação do marco, a resposta boa procura no bundle e no mapa o que não devia estar no cliente (chave, rota interna, regra de negócio que só o servidor devia ter). Source map sozinho num site de vitrine é achado de severidade baixa.

- **OWASP ASVS 5.0.0, capítulo V13 Configuration, seção V13.4** — GitHub do OWASP, mai/2025 · ~3 min (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x22-V13-Configuration.md
  A lista verificável desta aula: `.git` fora do ar (13.4.1), debug desligado (13.4.2), sem listagem de pasta (13.4.3), sem `TRACE` (13.4.4) e documentação interna fechada (13.4.5).

**marco `so-o-necessario`**

- **OWASP Top 10:2025, *A02 Security Misconfiguration*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/
  A lista do que conta como misconfiguração, o número que justifica a subida para o 2º lugar e os quatro cenários (aplicação de exemplo com conta padrão, listagem de diretório, stack trace, storage aberto).

- **Vercel Docs, *Deployment Protection*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/deployment-protection
  Como proteger os deploys de preview, que é onde dado real aparece sem ninguém lembrar. Projeto novo já nasce com a Standard Protection; nos antigos, confira.

**marco `contas-padrao`**

- **Supabase Docs, *Self-Hosting with Docker*, seção "Configuring and securing Supabase"** — supabase.com · ~5 min (a seção)
  https://supabase.com/docs/guides/self-hosting/docker#configuring-and-securing-supabase
  O passo que manda gerar segredos e chaves próprios antes de subir. O `.env.example` do repositório traz em maiúsculas o aviso de trocar todos os valores padrão, e a `SERVICE_ROLE_KEY` dele já vem assinada com o `JWT_SECRET` do exemplo.

- **Grafana, *Configure Grafana*, opção `admin_password`** — grafana.com · 1 min (a opção)
  https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/
  O `admin`/`admin` de que todo mundo fala, na documentação oficial de uma ferramenta muito instalada: é o padrão até alguém trocar.

- **cr0hn/vulnerable-node, *Lab 09: Debug mode + verbose errors*** — GitHub, 2026 · ~4 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/09-misconfig-debug.md
  O roteiro original do lab. Ele diz que o código trata tudo que não é `"1"` como desligado; o passo 2 do laboratório mostra que a variável ausente liga o debug, porque o padrão no `config.js` é `"1"`, e que com o debug desligado a mensagem do Postgres continua na tela, porque o tratador do `server.js` manda `err.message` sempre.

**marco `mensagens`**

- **OWASP, *Error Handling Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
  Tratador global, resposta genérica para o usuário e detalhe só no log; os exemplos são de Java e .NET, a ideia vale para Route Handler.

- **Next.js Docs, *error.js*, parte `error.digest`** — nextjs.org · 3 min
  https://nextjs.org/docs/app/api-reference/file-conventions/error
  Em produção, o erro de Server Component chega ao cliente com mensagem genérica e um `digest` que casa com o log do servidor. É o padrão do marco, pronto no framework.

**marco `varredura`**

- **ZAP, *Baseline Scan*** — zaproxy.org · ~5 min de leitura
  https://www.zaproxy.org/docs/docker/baseline-scan/
  O que o baseline faz (spider por um minuto e varredura passiva, sem ataque), as opções de relatório e o comando com a imagem `ghcr.io/zaproxy/zaproxy:stable`.

- **ProjectDiscovery, *Templates: Introduction*** — docs.projectdiscovery.io · ~6 min de leitura
  https://docs.projectdiscovery.io/templates/introduction
  Como é um template do nuclei: identificação, informação, requisição e o que conta como achado.

- **ProjectDiscovery, *Matchers*** — docs.projectdiscovery.io · ~5 min de leitura
  https://docs.projectdiscovery.io/templates/reference/matchers
  Como combinar status e regex no corpo com `matchers-condition: and`, que é o template do passo 5.

Depois da Previsão, o argumento está na primeira frase da página do baseline: ele não ataca, e quem não ataca não pede caminho que ninguém linkou.

Gabarito do passo 5, para você conferir o do aluno, não para entregar: o mesmo template do `.git`, com o caminho `/.env` e a expressão `(?m)^[A-Z_]+=.+`.

## Sugeridas

**marco `publicado-sem-querer`**

- **Ostorlab Academy, *Exposed .git Folders and Backup Files: How Source Code Leaks*** — YouTube, dez/2026, em inglês · 5 min 18 s
  https://www.youtube.com/watch?v=yCqYSX5EgAc&hl=en&persist_hl=1
  Aula curta para iniciante, com uma loja inventada: como a pasta `.git` vai parar no servidor, como um estranho remonta o código e o histórico, e por que cópias de segurança e `.env` vazam do mesmo jeito. Os capítulos terminam com como conferir o seu.

Cabe no meio da aula, depois da explicação do marco. O próximo é longo e fica para o fechamento.

- **Solyd Offensive Security, *Essas são as PIORES FALHAS! OWASP Top 10 2025 - Hacker Profissional Explica TUDO*** — YouTube, em português · 13 min 34 s
  https://www.youtube.com/watch?v=WYSXGax0r5w&hl=en&persist_hl=1
  Panorama do Top 10:2025 em português, com a misconfiguração no 2º lugar. Bom para quem quer ver o módulo inteiro de cima.

Ofereça no fechamento, uma vez.
