# Referências, aula 2.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A documentação do GitHub existe em português, traduzida por máquina em boa parte. Num ponto a tradução erra: sobre rascunho de PR, ela diz que os donos são chamados a revisar, e o original em inglês diz que não são. Na dúvida, troque `/pt/` por `/en/` no endereço. Planos e preços foram lidos em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `conta-da-empresa`**

- **GitHub, *Manter a continuidade da titularidade na sua organização*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/organizations/managing-peoples-access-to-your-organization-with-roles/maintaining-ownership-continuity-for-your-organization
  A recomendação de pelo menos dois donos, com o motivo e o passo a passo para promover alguém.

- **GitHub, *Transferir um repositório*** — documentação oficial, em português · ~5 min
  https://docs.github.com/pt/repositories/creating-and-managing-repositories/transferring-a-repository
  O que vai junto e o que se perde ao tirar um repositório da conta pessoal, e o aviso sobre reutilizar o endereço antigo.

**marco `menor-alcance`**

- **GitHub, *Funções de repositório para uma organização*** — documentação oficial, em português · consulta
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization
  Os seis cargos, do menor para o maior, com a tabela do que cada um faz. Traz também o aviso sobre a chave de deploy de quem saiu.

- **GitHub, *Definindo permissões base para uma organização*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/setting-base-permissions-for-an-organization
  A base vale para todo membro em todo repositório, e um acesso maior vence. É a regra do cálculo que ele fez na aula.

**marco `trava-na-main`**

- **GitHub, *Sobre os conjuntos de regras*** — documentação oficial, em português · ~6 min
  https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
  Em que plano a regra vale, como várias se somam e quem consegue vê-las.

- **GitHub, *Sobre os proprietários de código*** — documentação oficial, em português · ~8 min
  https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
  A sintaxe do CODEOWNERS, com o exemplo comentado em que a última linha vence. Leia o exemplo antes da prosa.

- **supabase/supabase, `.github/CODEOWNERS`** — arquivo real, licença Apache-2.0 · ~2 min
  https://github.com/supabase/supabase/blob/master/.github/CODEOWNERS
  Como fica num projeto com muitos times: preço é da cobrança, pagamento é da segurança, e um arquivo fica sem dono de propósito. Serve para ver o que **não** copiar com cinco pessoas.

- **GitHub, *Pricing*** — página de planos · ~3 min
  https://github.com/pricing
  Para conferir no dia o que é pago em repositório privado e quanto custa por pessoa.

**marco `entrada-e-saida`**

- **GitHub, *Remover um integrante da organização*** — documentação oficial, em português · ~4 min
  https://docs.github.com/pt/organizations/managing-membership-in-your-organization/removing-a-member-from-your-organization
  O que fecha ao remover, e o que fica: as cópias locais são responsabilidade de quem administra.

- **GitHub, *Gerenciar chaves de implantação*** — documentação oficial, em português · a parte de chaves de implantação
  https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/managing-deploy-keys
  A frase que muda o roteiro de saída: a chave continua ativa depois que a pessoa é removida, e não tem validade.

- **Ruby Central, *AWS Root Access Event, September 2025*** — relato da entidade · ~8 min, em inglês
  https://rubycentral.org/news/rubygems-org-aws-root-access-event-september-2025/
  A metade "o que continua aberto" do caso real: a senha compartilhada que ninguém trocou. O texto cita nomes; a aula não.

**marco `decisao-do-time`**

- **Rouan Wilsenach, *Ship / Show / Ask*** — martinfowler.com, 2021 · ~8 min, em inglês
  https://martinfowler.com/articles/ship-show-ask.html
  O argumento contra fazer todo PR esperar, e quando esperar vale a pena.

- **GitHub, *Syntax for issue forms*** — documentação oficial, em inglês · consulta
  https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms
  Os campos que um formulário de tarefa aceita, com um exemplo inteiro para adaptar. O recurso ainda está em prévia pública.

## Sugeridas

Para depois da aula. Ofereça uma, a que combinar com o momento do time.

- **Richard Schneeman, *RubyGems Fracture Incident Report*** — março de 2026 · ~40 min, em inglês
  https://www.schneems.com/2026/03/31/rubygems-fracture-incident-report/
  O caso inteiro, com a linha do tempo tirada do registro do GitHub e a lista de lições. Longo, e o melhor estudo que encontramos do que acontece quando não há roteiro de saída.

- **Carnegie Mellon, *Team Contract Workshop*** — curso 17-313 · ~5 min, em inglês
  https://cmu-313.github.io/recitations/reci2-teamcontract/
  As perguntas para escrever o combinado do time: expectativas, prazo de resposta, rodízio e o que fazer quando alguém não entrega.

- **Martin Fowler, *Code Ownership*** — nota curta · ~3 min, em inglês
  https://martinfowler.com/bliki/CodeOwnership.html
  Três jeitos de um time dividir a posse do código, e o que ele acha de cada um.

- **GOV.UK, *Application ownership*** — documentação para desenvolvedores · ~3 min, em inglês
  https://docs.publishing.service.gov.uk/manual/ownership-meaning.html
  O que se espera de quem cuida de um sistema, e o que não: ser dono não é ser o único que mexe. A própria página avisa que está sem revisão há um tempo.

- **formbricks, modelo de PR** — arquivo real · ~2 min, em inglês
  https://github.com/formbricks/formbricks/blob/main/.github/pull_request_template.md
  A pergunta que vale copiar: desfazer o merge resolve, ou é uma porta que só abre para um lado?

- **GitHub, *Arquivar repositórios*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/repositories/archiving-a-github-repository/archiving-repositories
  O que fica só para leitura, e o que fechar antes.
