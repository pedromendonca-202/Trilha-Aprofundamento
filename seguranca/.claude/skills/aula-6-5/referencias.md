# Referências, aula 6.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. As páginas de aviso de segurança (React, AWS, CISA) mudam com o tempo: antes de citar uma versão corrigida, abra a página, porque o React atualizou o primeiro aviso depois da publicação.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `deserializar`**

- **OWASP, *Deserialization Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura (as seções de Python, Java e "Language-Agnostic Methods")
  https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
  A referência da ementa: o que é deserializar, os métodos mágicos por linguagem e as duas defesas que valem em qualquer stack, trocar por formato de dados e só deserializar o que foi assinado.

- **Python, documentação do módulo `pickle`, aviso no topo da página** — docs.python.org · 1 min (o aviso)
  https://docs.python.org/3/library/pickle.html
  A frase da própria linguagem: o pickle não é seguro, dá para montar bytes que executam código ao reconstruir, e só se faz unpickle do que é confiável (ou assinado com HMAC).

- **PortSwigger Web Security Academy, *Insecure deserialization*** — portswigger.net · ~15 min de leitura
  https://portswigger.net/web-security/deserialization
  Como o atacante pensa a classe: identificar o formato, mexer nos atributos, e por que gadget chain dispensa injetar código. Tem labs online, opcionais.

Para quem programa só em TypeScript, a ponte é o JSON com nome de tipo: diga que o perigo não é a linguagem, é o formato que deixa quem escreve os bytes escolher o tipo.

**marco `prototype-pollution`**

- **PortSwigger Web Security Academy, *Server-side prototype pollution*** — portswigger.net · ~20 min de leitura
  https://portswigger.net/web-security/prototype-pollution/server-side
  As técnicas de detecção sem derrubar o servidor (a "Status code override" é a do laboratório) e o caminho até execução de comando pelo `child_process`.

- **cr0hn/vulnerable-node, *Lab 13: Prototype pollution via deep merge*** — GitHub, 2026 · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/13-prototype-pollution.md
  O roteiro original do lab, com o merge vulnerável e a correção por lista de chaves bloqueadas.

- **GitHub Advisory Database, *Prototype Pollution in lodash* (CVE-2019-10744)** — github.com/advisories · 2 min
  https://github.com/advisories/GHSA-jf85-cpcp-j695
  O caso de biblioteca famosa: o `defaultsDeep` do lodash antes da 4.17.12 deixava `{constructor: {prototype: {...}}}` alterar todos os objetos.

O roteiro do vulnerable-node detecta a poluição rodando o merge num processo novo; o laboratório desta aula usa o status de erro porque prova a poluição no processo que está servindo. Não deixe o aluno pular o passo do `restart`: é ele que mostra que o estrago é do processo.

**marco `rsc`**

- **React Team, *Critical Security Vulnerability in React Server Components*** — react.dev, 03/12/2025 (atualizado em 26/01/2026) · ~6 min de leitura
  https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
  A fonte primária: CVE-2025-55182, CVSS 10.0, as versões afetadas e corrigidas, a linha do tempo e o aviso de que app sem Server Function também podia estar exposto.

- **AWS Security Blog, *China-nexus cyber threat groups rapidly exploit React2Shell vulnerability (CVE-2025-55182)*** — aws.amazon.com, dez/2025 · ~8 min de leitura
  https://aws.amazon.com/blogs/security/china-nexus-cyber-threat-groups-rapidly-exploit-react2shell-vulnerability-cve-2025-55182/
  Exploração observada horas depois da divulgação, nos honeypots da AWS, e a observação de que vários exploits públicos eram falsos.

**marco `integridade`**

- **OWASP Top 10:2025, *A08 Software or Data Integrity Failures*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A08_2025-Software_or_Data_Integrity_Failures/
  A categoria inteira: CDN e plugin de fonte não confiável, atualização sem assinatura, dado serializado que o cliente vê e altera; o cenário 4 é estado do usuário em objeto Java indo e voltando ao navegador.

- **MDN, *Subresource Integrity*** — developer.mozilla.org · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity
  Como o atributo `integrity` funciona, o `crossorigin` que ele exige e como gerar o hash.

- **Sansec, *Polyfill supply chain attack hits 100K+ sites*** — sansec.io, 25/06/2024 · ~4 min de leitura
  https://sansec.io/research/polyfill-supply-chain-attack
  O relato original: o domínio do polyfill.io mudou de dono e o script passou a redirecionar visitantes para golpes.

**marco `patch`**

- **React Team, *Denial of Service and Source Code Exposure in React Server Components*** — react.dev, 11/12/2025 (atualizado em 26/01/2026) · ~5 min de leitura
  https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components
  O segundo e o terceiro capítulo: CVEs achados por quem tentava furar o patch, correções intermediárias incompletas e a nota do próprio React de que CVE crítico costuma puxar outros.

- **CISA, *Known Exploited Vulnerabilities Catalog*** — cisa.gov · consulta
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  O catálogo em que o CVE-2025-55182 entrou em 05/12/2025. Serve como sinal de prioridade: CVE nessa lista já está sendo explorado.

O roteiro do marco é do aluno, não seu. Se ele travar, as perguntas que ajudam: quais sistemas meus usam isso (e como sei sem abrir cada repositório), quem aplica no projeto de cliente entregue há seis meses, e como confiro a versão que está rodando em produção, não a do `package.json`.

## Sugeridas

**marco `deserializar`**

- **PwnFunction, *Insecure Deserialization Attack Explained*** — YouTube · 8 min 51 s
  https://www.youtube.com/watch?v=jwzeJU_62IQ&hl=en&persist_hl=1
  Animação curta que mostra objeto virando bytes, bytes adulterados e o objeto que volta fazendo outra coisa. Bom para o painel.

Ofereça logo depois da pergunta de conceito do marco, nunca antes: o vídeo é a resposta. Cabe inteiro, pode pausar a aula.

Material longo para o fechamento: a lição de deserialização insegura do WebGoat (https://github.com/WebGoat/WebGoat), em contêiner na rede interna da oficina, para quem quer ver gadget chain em Java de verdade. É opcional e pesada; ofereça só a quem fez o laboratório e quer mais.
