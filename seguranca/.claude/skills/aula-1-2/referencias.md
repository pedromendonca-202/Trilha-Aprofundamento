# Referências, aula 1.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês; a página da OWASP está em português. As páginas do Next.js e do Supabase mudam com as versões (o `middleware` virou `proxy` no Next.js 16; as chaves `anon` e `service_role` estão sendo substituídas pelas `sb_publishable_` e `sb_secret_`); foram conferidas em 13/12/2026. Se o aluno usa outra versão, diga o nome que vale para ele.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `menor-privilegio`**

- **Berkeley CS161, *Security Principles*** — textbook.cs161.org, CC BY-SA 4.0 · ~20 min de leitura (o capítulo inteiro)
  https://textbook.cs161.org/principles/principles.html
  A melhor leitura curta da aula: um princípio por seção, cada um com um exemplo do mundo físico. A seção 1.6 tem a frase do marco (menor privilégio não reduz a chance da falha, reduz o custo esperado dela); a 1.5 é defesa em profundidade; a 1.7, as duas chaves; a 1.13, TOCTTOU.

- **Supabase Docs, *API keys*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  A documentação oficial dizendo as duas coisas da aula: a chave publicável pode ir ao navegador porque a RLS decide o que ela alcança, e a chave secreta ignora toda política de RLS e nunca sai do servidor. Recomenda também uma chave secreta por componente.

O OpenSSH está na aula 5 do MIT 6.566, em "Sugeridas": as notas em texto trazem o que o processo sem privilégio faz e a lista fechada de pedidos ao monitor.

**marco `mediacao-completa`**

- **Next.js Docs, *How to think about data security in Next.js* — seção "Authentication and authorization"** — nextjs.org · ~4 min de leitura (a seção)
  https://nextjs.org/docs/app/guides/data-security#authentication-and-authorization
  Server action é alcançável por POST direto, e a checagem da página não se estende às actions dentro dela; o exemplo mostra o `auth()` repetido dentro da action e a checagem de posse do recurso (autorização, não só autenticação).

- **Saltzer e Schroeder, *The Protection of Information in Computer Systems* — seção "Design Principles"** — MIT (texto do artigo de 1975) · ~10 min de leitura (a seção)
  https://web.mit.edu/Saltzer/www/publications/protection/Basic.html
  A fonte dos oito princípios, com as definições originais: "todo acesso a todo objeto deve ser checado" e "decidir com base em permissão, não em exclusão". Os dois princípios extras (fator de trabalho e registro de comprometimento) antecipam a 1.1 e o M13.

A página é longa; os princípios estão na parte 3 da seção I.A. Não mande ler o resto, que trata de mecanismos dos anos 1970.

**marco `falhar-fechado`**

- **OWASP Top 10:2025, *A10 Tratamento Incorreto de Condições Excepcionais*** — top10.owasp.org, 2025, em português · ~8 min de leitura
  https://top10.owasp.org/2025/pt-BR/A10_2025-Mishandling_of_Exceptional_Conditions/
  A categoria nova da lista: falhar aberto é a CWE-636 mapeada nela, e o cenário da transferência interrompida no meio mostra por que o atacante provoca o erro de propósito.

- **OWASP Proactive Controls 2024, *C5: Secure By Default Configurations*** — top10proactive.owasp.org, 2024 · ~4 min de leitura
  https://top10proactive.owasp.org/the-top-10/c5-secure-by-default/
  O padrão seguro como lista prática para quem constrói: acesso negado por padrão e liberado por lista do que pode.

**marco `defesa-em-profundidade`**

- **Next.js Docs, *proxy.js* — seção "Execution order"** — nextjs.org · ~3 min de leitura (a seção)
  https://nextjs.org/docs/app/api-reference/file-conventions/proxy#execution-order
  A própria documentação avisando que uma mudança de `matcher`, ou uma server action que muda de rota, tira a cobertura do proxy sem aviso, e que a autorização tem de ser verificada dentro de cada server action.

O fim da mesma página, "Migration to Proxy", explica por que o nome mudou (middleware é para ser último recurso). Use como argumento, não como leitura.

**marco `toctou`**

O CS161 citado acima, seção 1.13, tem o exemplo do caixa eletrônico que a aula usa, e o vídeo curto está em "Sugeridas". A corrida como ataque é a 7.7.

## Caso real

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, mar/2025 · ~8 min de leitura
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  A linha do tempo oficial (reporte em 27/02, correção em 17 e 18/03, divulgação em 21/03), quem foi afetado e quem não foi, e a frase que fecha o marco: middleware não deve ser o único método de proteger rotas.

- **Rachid Allam (zhero) e Yasser Allam (inzo_), *Next.js and the corrupt middleware*** — zhero-web-sec.github.io, mar/2025 · ~15 min de leitura
  https://zhero-web-sec.github.io/research-and-things/nextjs-and-the-corrupt-middleware
  A pesquisa original, para quem quiser ver como se acha uma falha dessas lendo o código do framework. É longa e técnica; ofereça só se ele perguntar como foi descoberta.

O link antigo `nextjs.org/blog/cve-2025-29927` redireciona para o postmortem da Vercel; use o da Vercel.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **Fireship, *Next.js rocked by critical 9.1 level exploit...*** — YouTube, mar/2025 · 3:49 (recorte: até cerca de 2:10)
  https://www.youtube.com/watch?v=AaCnBOqyvIM&hl=en&persist_hl=1
  O caso da aula em poucos minutos: o que é um middleware e como um cabeçalho fazia o servidor pular o porteiro. Vale logo depois do caso real.

- **Professor Messer, *Race Conditions*** — YouTube, curso CompTIA Security+ SY0-701 · 4:58
  https://www.youtube.com/watch?v=MKptc1lPSw8&hl=en&persist_hl=1
  Duas transferências ao mesmo tempo, com os saldos na tela passo a passo. É a explicação mais calma do marco `toctou` para quem nunca viu o assunto.

- **Adam Shostack, *The Security Principles of Saltzer and Schroeder*** — shostack.org, textos de 2005 reunidos, com introdução recente · ~20 min de leitura
  https://shostack.org/blog/the-security-principles-of-saltzer-and-schroeder/
  Os oito princípios de 1975 explicados com cenas de Star Wars, um por seção: a versão divertida do artigo original. Dá para ler só um princípio.

O vídeo do Fireship tem humor ácido e, depois do recorte, briga entre empresas e patrocínio; diga isso ao oferecer.

- **MIT 6.566, aula 5 "Privilege separation", Nickolai Zeldovich** — YouTube, primavera de 2026 · 1:29:10
  https://www.youtube.com/watch?v=ABHyM2gJ5Bw&hl=en&persist_hl=1
  O caso OpenSSH inteiro: por que o código que lê a rede roda sem privilégio, como o monitor conversa com ele e como escolher o plano de separação. É o longo da semana, e a base do que a trilha faz com agentes no M9 e no M10.

- **MIT 6.566, notas da aula 5 (*Privilege separation in OpenSSH*)** — MIT, 2026 · ~12 min de leitura (texto puro)
  https://css.csail.mit.edu/6.566/2026/lec/l06-openssh.txt
  A versão em texto da mesma aula, para quem prefere ler; a lista de "planos de separação" (por tipo de dado, por usuário, por exposição a ataque) cabe inteira no sistema dele.
