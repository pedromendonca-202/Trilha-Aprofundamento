# Referências, aula 12.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 14/12/2026. O crt.sh é lento e às vezes não responde: tente de novo antes de concluir que caiu. O WSTG estável é a v4.2; a página do projeto diz que a 5.0 está em desenvolvimento: confira antes de afirmar que mudou. As opções das ferramentas (katana, ffuf, httpx, nuclei) mudam de versão para versão: o que vale é o `-h` da versão que o kit fixou.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `fases`**

- **OWASP, *Web Security Testing Guide v4.2*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/
  O roteiro da trilha daqui em diante: o capítulo 4 traz as 12 categorias com os IDs que o relatório cita; o capítulo 5, o relatório (12.4).

- **OWASP, *Web Security Testing Guide* (página do projeto)** — owasp.org · ~3 min de leitura
  https://owasp.org/projects/web-security-testing-guide
  Situação das versões: 4.2 estável, 5.0 em desenvolvimento, com outra numeração de casos. Os IDs da trilha são os da 4.2.

**marco `recon-passivo`**

- **crt.sh, *Certificate Search*** — Sectigo · ferramenta
  https://crt.sh/
  Busca nos logs de Certificate Transparency; `%.dominio` lista todo nome que já ganhou certificado. Só no domínio dele.

- **projectdiscovery/subfinder** — GitHub, MIT · README ~5 min
  https://github.com/projectdiscovery/subfinder
  Enumeração passiva de subdomínios a partir de várias fontes; algumas exigem chave de API, e sem chave ele roda com as abertas.

- **OWASP WSTG-INFO-05, *Review Webpage Content for Information Leakage*** — wstg.owasp.org · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/01-Information_Gathering/05-Review_Webpage_Content_for_Information_Leakage
  O que o front entrega a quem lê: comentários, JS, source maps, chaves. O caso de teste que o mapa dele cita.

- **Next.js, *productionBrowserSourceMaps*** — nextjs.org, docs · ~2 min de leitura
  https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps
  Source map no navegador vem desligado no build de produção; é esta opção que alguém liga e esquece.

**marco `recon-ativo`**

- **projectdiscovery/katana** — GitHub, MIT · README ~8 min
  https://github.com/projectdiscovery/katana
  Crawler com análise de JS (`-jc`) e arquivos conhecidos (`-kf`, que pede profundidade 3 ou mais, o padrão). O `-duf` desliga o filtro que esconde rotas com resposta repetida; a lista de opções do README é a referência do laboratório.

- **ffuf/ffuf** — GitHub, MIT · README ~8 min
  https://github.com/ffuf/ffuf
  Fuzzing de rotas e de parâmetros; filtros por status, tamanho e palavras, e a autocalibração (`-ac`) que tira o ruído do 200 universal.

- **danielmiessler/SecLists** — GitHub, MIT · consulta
  https://github.com/danielmiessler/SecLists
  As listas do laboratório, em `Discovery/Web-Content/` (`quickhits.txt`, `common.txt`, `api/api-endpoints.txt`).

- **projectdiscovery/httpx** — GitHub, MIT · README ~5 min
  https://github.com/projectdiscovery/httpx
  Sondagem de hosts: status, título, tecnologia.

- **OWASP WSTG-CONF-04, *Review Old Backup and Unreferenced Files for Sensitive Information*** — wstg.owasp.org · ~10 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/04-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information
  O caso de teste do arquivo que ninguém linkou e o servidor entrega.

- **HackerOne, relatório 2383486, *Insecure S3 Bucket Exposing Git Directory in Mozilla Foundation Infographics Project*** — hackerone.com, divulgado em 13/03/2024 · ~4 min de leitura
  https://hackerone.com/reports/2383486
  O caso real da aula: `/.git` acessível num bucket com listagem fechada, baixado inteiro com GitDump; resolvido, severidade baixa.

Conte o caso pelo que o relatório diz. Não diga que vazou segredo: o relatório não afirma isso, e a severidade baixa é coerente com o repositório público que ele mesmo aponta.

**marco `mapa`**

- **OWASP WSTG-INFO-06, *Identify Application Entry Points*** — wstg.owasp.org · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/01-Information_Gathering/06-Identify_Application_Entry_Points
  Como listar pontos de entrada e parâmetros antes de testar: a base do mapa de superfície.

**marco `scanner-apoio`**

- **projectdiscovery/nuclei** — GitHub, MIT · README ~6 min
  https://github.com/projectdiscovery/nuclei
  O scanner por templates; os da comunidade cobrem CVE, painel e exposição.

- **ProjectDiscovery, *Templates: introduction*** — docs.projectdiscovery.io · ~10 min de leitura
  https://docs.projectdiscovery.io/templates/introduction
  Estrutura de um template (`id`, `info`, `http`, `matchers`): o que ele precisa para escrever os dois do laboratório.

## Sugeridas

**fechamento**

- **NahamSec, *What is Fuzzing (using ffuf)*** — YouTube · 13 min
  https://www.youtube.com/watch?v=0v1CTSyRpMU&hl=en&persist_hl=1
  Fuzzing apresentado do começo, com a mesma ferramenta do laboratório. O mais acessível dos três, para quem nunca rodou um fuzzer.

- **Jason Haddix, *The Bug Hunter's Methodology - Application Analysis*** — HackerOne, YouTube · 47 min
  https://www.youtube.com/watch?v=FqnSAa2KmBI&hl=en&persist_hl=1
  Como um caçador experiente estuda o app antes de atacar: as perguntas sobre o sistema que viram o mapa. Serve também para a 12.3.

- **Jason Haddix, *Modern Recon for Red Teams and Pentesters*** — Wild West Hackin' Fest, YouTube · 50 min
  https://www.youtube.com/watch?v=B1YcflQRvOI&hl=en&persist_hl=1
  Reconhecimento no nível da organização (domínios, subdomínios, ativos). Mais largo que o laboratório; vale para quem cuida de vários sistemas de clientes.

Ofereça um só: o do NahamSec se o `recon-ativo` foi novidade; o *Application Analysis* se ele quer método de análise; o *Modern Recon* se ele cuida de muitos domínios. Lembre que as técnicas ali valem só para o que é dele; para domínio de cliente, só com a autorização por escrito da 1.4.
