# Referências, aula 15.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

O PDF e os arquivos da tag `v5.0.0` não mudam; o ramo principal do repositório muda toda semana ("bleeding edge"). Aponte sempre para a tag, ou o número que ele cita hoje pode não bater amanhã. Todas as URLs foram conferidas em 13/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `o-que-e-asvs`**

- **OWASP, *Application Security Verification Standard 5.0.0*, página do projeto** — asvs.owasp.org, versão de 30/05/2025 · ~3 min de leitura
  https://asvs.owasp.org/
  A porta de entrada: a versão estável vigente e os links para os formatos.

- **OWASP, *ASVS 5.0.0 em português do Brasil* (PDF)** — tradução do projeto, tag v5.0.0 · consulta durante a auditoria
  https://github.com/OWASP/ASVS/raw/v5.0.0/5.0/OWASP_Application_Security_Verification_Standard_5.0.0_pt.pdf
  O texto oficial traduzido, para ler o requisito inteiro quando o resumo do checklist não bastar.

- **OWASP, *What is the ASVS?*, seções "Scope of the ASVS" e "How to Reference ASVS Requirements"** — repositório, tag v5.0.0 · ~10 min de leitura (as seções)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md
  O que é requisito e o que é recomendação, o que fica fora (DNS, backup, CI), por que existem requisitos de documento e como citar com a versão.

- **OWASP, *ASVS mappings*** — repositório, tag v5.0.0 · consulta de 2 min
  https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/mappings
  O arquivo `mapping_v4.0.3_to_v5.0.0.yml` traduz o número antigo que aparece em relatório, curso e resposta de modelo.

- **OWASP, *OpenCRE*** — opencre.org · consulta de 3 min
  https://opencre.org/
  Digite um requisito do ASVS e veja o que corresponde em CWE, NIST, Top 10 e WSTG.

- **OWASP, *AISVS: AI Security Verification Standard*** — repositório, versão 1.01 · ~8 min de leitura (o README e um capítulo)
  https://github.com/OWASP/AISVS
  O equivalente para a parte de IA, com níveis e IDs próprios; os capítulos 9 (agentes) e 10 (MCP) conversam direto com a 9.4 e a 9.7.

Muito artigo e muito modelo ainda dizem que o AISVS está em rascunho. A 1.0 saiu em junho de 2026; confira a versão no README antes de citar.

**marco `niveis`**

- **OWASP, *What is the ASVS?*, seção "Application Security Verification Levels"** — repositório, tag v5.0.0 · ~5 min de leitura (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md#application-security-verification-levels
  A descrição dos três níveis, a frase "Most applications should be striving to achieve this level" sobre o L2 e o exemplo da startup e do banco.

**marco `auditar`**

- **OWASP, *Assessment and Certification*** — repositório, tag v5.0.0 · ~6 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x04-Assessment_and_Certification.md
  O que um relatório precisa ter (escopo, todos os requisitos, os n.a. e o porquê), o que conta como evidência e por que ferramenta pronta não verifica regra de negócio nem controle de acesso.

- **OWASP, *ASVS 5.0.0 em CSV*** — repositório, tag v5.0.0 · arquivo para baixar
  https://github.com/OWASP/ASVS/raw/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv
  Os 345 requisitos com a coluna de nível: filtre por 1 e confira que o checklist dele tem os 70.

**marco `contrato`**

- **OWASP, *Assessment and Certification*, seção "OWASP's Stance on ASVS Certifications and Trust Marks"** — repositório, tag v5.0.0 · ~1 min de leitura (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x04-Assessment_and_Certification.md#owasps-stance-on-asvs-certifications-and-trust-marks
  O parágrafo que diz que a OWASP não certifica ninguém: é o que separa uma declaração honesta de um selo inventado.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `niveis`**

- **Elar Lang, *OWASP ASVS: What Is It and What Is New in the V5.0 Release*** — YouTube, canal OWASP Netherlands, publicado em 06/12/2026 · 44 min 44 s no total, trecho de 4 min 30 s, de 13:00 a 17:30
  https://www.youtube.com/watch?v=Qr6mv4EFNqQ&hl=en&persist_hl=1&t=780
  Um dos líderes do projeto explica a decisão documentada como entrada da verificação e o que um número de nível quer dizer.

Ofereça antes da pergunta de aplicação do marco. Corte em 17:30, onde ele passa às estatísticas da mudança de versão.

**fechamento**

- **Aram Hovsepyan, *Maturing Your Application Security Program with ASVS-Driven Development*** — YouTube, canal OWASP Foundation, mar. 2025 · 45 min
  https://www.youtube.com/watch?v=QvJaam-N-Po&hl=en&persist_hl=1
  O passo seguinte: requisitos do ASVS viram testes no CI. Ele estima que 58% dos requisitos dá para verificar com teste automatizado e conta 90 implementados em 10 dias de trabalho.

A palestra é anterior à 5.0.0: os números de requisito que aparecem nela são da versão 4. A ideia vale igual; o ID, não.
