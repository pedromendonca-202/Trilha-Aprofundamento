# Referências, aula 6.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. A única em português é o vídeo da sugerida. O Top 10:2025 tem tradução pt-BR no repositório da OWASP (https://github.com/OWASP/Top10 , pasta `2025/docs/pt-BR`); ofereça se ele preferir ler em português.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `publicado-sem-querer`**

- **InfoQ, *Claude Code Source via npm Source Map File*** — infoq.com, abr/2026 · ~6 min de leitura
  https://www.infoq.com/news/2026/04/claude-code-source-leak/
  O caso real: a versão publicada com o source map, por que ele foi junto (o runtime gerava por padrão), o que a empresa declarou e as três formas simples de evitar.

- **Next.js Docs, *productionBrowserSourceMaps*** — nextjs.org · 2 min
  https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps
  A própria documentação diz que o source map fica desligado no build de produção para não vazar o código, e que ligado ele é servido ao lado dos arquivos JS.

- **Vite Docs, *Build Options*, seção `build.sourcemap`** — vite.dev · 1 min (a seção)
  https://vite.dev/config/build-options#build-sourcemap
  O equivalente no Vite: padrão `false`, e as opções `true`, `inline` e `hidden`.

- **Vite Docs, *Env Variables and Modes*** — vite.dev · ~5 min de leitura
  https://vite.dev/guide/env-and-mode
  Variável com prefixo `VITE_` vai para o código do cliente; o exemplo da página mostra a que vaza e a que não vaza.

- **arthaud/git-dumper** — GitHub · 2 min (o README)
  https://github.com/arthaud/git-dumper
  A ferramenta que reconstrói um repositório a partir de um `.git` publicado num site. Só para entender o que o atacante faz; não rode contra site de ninguém.

Na Aplicação do marco, a resposta boa procura no bundle e no mapa o que não devia estar no cliente (chave, rota interna, regra de negócio que só o servidor devia ter). Source map sozinho num site de vitrine é achado de severidade baixa.

**marco `so-o-necessario`**

- **OWASP Top 10:2025, *A02 Security Misconfiguration*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/
  A lista do que conta como misconfiguração, o número que justifica a subida para o 2º lugar e os quatro cenários (aplicação de exemplo com conta padrão, listagem de diretório, stack trace, storage aberto).

- **Vercel Docs, *Deployment Protection*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/deployment-protection
  Como proteger os deploys de preview, que é onde dado real aparece sem ninguém lembrar.

**marco `contas-padrao`**

- **Supabase Docs, *Self-Hosting with Docker*, seção "Configuring and securing Supabase"** — supabase.com · ~5 min (a seção)
  https://supabase.com/docs/guides/self-hosting/docker#configuring-and-securing-supabase
  O passo que manda gerar segredos e chaves próprios antes de subir. O `.env.example` do repositório traz em maiúsculas o aviso de trocar todos os valores padrão.

- **cr0hn/vulnerable-node, *Lab 09: Debug mode + verbose errors*** — GitHub, 2026 · ~4 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/09-misconfig-debug.md
  O roteiro original do lab. Ele diz que o código trata tudo que não é `"1"` como desligado; o passo 1 do laboratório mostra que a variável ausente liga o debug, porque o padrão no `config.js` é `"1"`.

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
  Como combinar status e regex no corpo com `matchers-condition: and`, que é o template do passo 4.

Depois da Previsão, o argumento está na primeira frase da página do baseline: ele não ataca, e quem não ataca não pede caminho que ninguém linkou.

## Sugeridas

**marco `publicado-sem-querer`**

- **Solyd Offensive Security, *Essas são as PIORES FALHAS! OWASP Top 10 2025 - Hacker Profissional Explica TUDO*** — YouTube, em português · 13 min 34 s
  https://www.youtube.com/watch?v=WYSXGax0r5w&hl=en&persist_hl=1
  Panorama do Top 10:2025 em português, com a misconfiguração no 2º lugar. Bom para quem quer ver o módulo inteiro de cima.

É longo para pausar a aula: ofereça no fechamento, uma vez.
