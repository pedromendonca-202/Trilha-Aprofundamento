# Referências, aula 12.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 14/12/2026. Nenhum item aqui é dica do Balcão cego, e você não deve apresentar como se fosse.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `sem-pista`**

- **PortSwigger, *Mystery lab challenge*** — Web Security Academy · ferramenta, gratuita com conta
  https://portswigger.net/web-security/mystery-lab-challenge
  Um lab aleatório com título e descrição escondidos; a página diz que é para treinar reconhecimento e análise. É a parte (b) do laboratório.

- **PortSwigger, *Burp Suite Certified Practitioner*** — Web Security Academy · ~3 min de leitura
  https://portswigger.net/web-security/certification
  A certificação, paga e opcional, cuja preparação exige cinco mystery labs de nível practitioner: quem certifica gente também acha que treinar com rótulo não basta.

**marco `hipoteses`**

- **OWASP WSTG v4.2, *Introduction to Business Logic*** — wstg.owasp.org · ~6 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/10-Business_Logic_Testing/00-Introduction_to_Business_Logic/
  Por que falha de lógica exige conhecer o negócio e não aparece em scanner.

- **OWASP, *Web Security Testing Guide v4.2*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/
  O controle de cobertura: no fim, ele percorre as categorias e marca onde o teste não chegou.

**marco `comparar`**

- **PortSwigger, *Comparer*** — Burp docs · ~3 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/comparer
  A ferramenta que mostra a diferença entre duas respostas, por palavra ou por byte.

- **Quitten/Autorize** — GitHub · README ~5 min
  https://github.com/Quitten/Autorize
  Extensão do Burp que repete cada requisição com a sessão do papel mais fraco e sem sessão. Aponta candidatos; quem decide é a matriz.

**marco `variacoes-e-ineditas`**

- **PortSwigger, *Examples of business logic vulnerabilities*** — Web Security Academy · ~10 min de leitura
  https://portswigger.net/web-security/logic-flaws/examples
  Escrita para quem está começando: cada falha nasce de uma suposição errada do dev, e as listas de perguntas no meio do texto servem de roteiro. Se ele já leu na 7.6, reveja só as perguntas.

**marco `fechar`**

- **X41 D-Sec, *Penetration Test on Backstage*** — no repositório public-pentesting-reports, 24/08/2022 · 63 páginas; ~4 min nas pp. 9 e 10
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/X41%20D-Sec/X41-Backstage-Audit-2022-Final-Report-PUBLIC.pdf
  A seção 2.4, *Coverage*, diz qual pergunta do escopo não foi respondida e por quê. É o modelo de "onde o teste não chegou".

## Sugeridas

**fechamento**

- **Jason Haddix, *The Bug Hunter's Methodology - Application Analysis*** — HackerOne, YouTube · 47 min
  https://www.youtube.com/watch?v=FqnSAa2KmBI&hl=en&persist_hl=1
  As perguntas que um caçador faz ao aplicativo antes do primeiro payload. Se ele já viu na 12.1, reveja só a parte das perguntas, agora com o caderno de hipóteses na mão.
