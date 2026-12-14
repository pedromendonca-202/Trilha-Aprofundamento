# Referências, aula 8.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Um cuidado com versões: o comportamento padrão de scripts de instalação mudou entre o npm 11 (roda e avisa) e o npm 12 (bloqueia), e o pnpm renomeou as opções no 11 (`onlyBuiltDependencies` virou `allowBuilds`); o pnpm 12 é de agosto de 2026. Antes de dar comando, peça que ele rode `npm -v` e `pnpm -v` e mande para a página da versão dele. Guias de terceiros, como o do Liran Tal, às vezes estão atrás das docs oficiais.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `mapa-da-cadeia`**

- **SLSA v1.2, *Supply chain threats*** — slsa.dev · ~10 min de leitura
  https://slsa.dev/spec/v1.2/threats-overview
  O desenho da cadeia por elo (fonte, build, dependências, distribuição) com uma ameaça real em cada um; é o mapa da aula com nome técnico.

- **OWASP Top 10:2025, *A03 Software Supply Chain Failures*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/
  Por que a cadeia virou categoria própria e subiu no ranking em 2025, com cenários de ataque.

- **Andres Freund, *backdoor in upstream xz/liblzma leading to ssh server compromise*** — oss-security, 29/03/2024 · ~10 min de leitura
  https://www.openwall.com/lists/oss-security/2024/03/29/4
  O email que revelou o xz: o login por SSH mais lento, a investigação, e o detalhe que importa: o grosso do código malicioso estava no git, disfarçado de arquivo de teste, e a linha que o ligava só existia no tarball de release.

- **Russ Cox, *Timeline of the xz open source attack*** — research.swtch.com, abr/2024 · ~12 min de leitura
  https://research.swtch.com/xz-timeline
  Os mais de dois anos de paciência, data por data: os patches úteis, a pressão sobre o mantenedor cansado e a entrega da chave.

**marco `postinstall`**

- **npm Docs (v11), *npm approve-scripts*** — docs.npmjs.com · ~5 min de leitura
  https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts
  Na versão que vem com o Node LTS, os scripts ainda rodam por padrão e a instalação só lista os não revisados; a página anuncia que uma versão futura bloquearia.

- **npm Docs (v12), *npm approve-scripts*** — docs.npmjs.com · ~5 min de leitura
  https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts
  No npm 12, scripts de instalação de dependências bloqueados por padrão, a política `allowScripts` no `package.json` e a lista do que foi pulado no fim da instalação.

- **pnpm, *Mitigating supply chain attacks*** — pnpm.io · ~8 min de leitura
  https://pnpm.io/supply-chain-security
  Scripts de dependência só com aprovação (`allowBuilds`), `strictDepBuilds`, `minimumReleaseAge` com o padrão de 1440 minutos, `trustPolicy` e `blockExoticSubdeps`.

A página acima diz que versão nova "não será resolvida" antes de um dia; a referência da opção, em `defesas-npm`, explica que o padrão cede quando só há versão nova.

**marco `worm`**

- **CISA, *Widespread Supply Chain Compromise Impacting npm Ecosystem*** — cisa.gov, 23/09/2025 · ~5 min de leitura
  https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem
  O alerta oficial do Shai-Hulud: mais de 500 pacotes, o que o worm procurava, como se propagava, e a lista de ações (rotacionar tudo, MFA resistente a phishing, revisar dependências).

- **GitHub Changelog, *npm classic tokens revoked, session-based auth and CLI token management now available*** — github.blog, 09/12/2025 · ~3 min de leitura
  https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/
  O que mudou no token depois dos worms: os clássicos, sem vencimento, foram revogados; o que publica vale no máximo 90 dias, e o `npm login` dá uma sessão de duas horas.

**marco `defesas-npm`**

- **Liran Tal, *npm-security-best-practices*** — GitHub · ~20 min de leitura; ~6 min nas seções de scripts e de cooldown
  https://github.com/lirantal/npm-security-best-practices
  A configuração para copiar: `ignore-scripts`, cooldown no npm (`min-release-age`, em dias), no pnpm (`minimumReleaseAge`, em minutos), no Bun e no Yarn, e o `allow-git` do npm.

- **pnpm, *Settings: Dependency resolution*, opções `minimumReleaseAge`, `minimumReleaseAgeExclude` e `minimumReleaseAgeStrict`** — pnpm.io · ~4 min (as três opções)
  https://pnpm.io/settings/dependency-resolution
  Onde está escrito que o cooldown padrão é mole e que o configurado por você é rígido; e como abrir exceção para uma versão só.

- **GitHub Docs, *Dependabot options reference*, opção `cooldown`** — docs.github.com · ~4 min (a opção)
  https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
  O padrão de 3 dias para atualização de versão, que não vale para as de segurança, e como mudar o prazo para major, minor e patch.

**marco `sca-e-sbom`**

- **google/osv-scanner** — GitHub, README · ~8 min
  https://github.com/google/osv-scanner
  O `scan source -r` sobre o lockfile, a varredura de imagem, o modo offline e o `fix`.

- **OSV.dev** — osv.dev · ~5 min
  https://osv.dev/
  A base aberta que agrega advisories de vários ecossistemas, inclusive o GHSA, com versões afetadas legíveis por máquina; busque um pacote do próprio aluno. Os três avisos da tabela da aula abrem aqui pelo número GHSA.

- **anchore/syft** — GitHub, README · ~6 min
  https://github.com/anchore/syft
  Gera o SBOM de um diretório ou imagem em CycloneDX ou SPDX com um comando.

- **CycloneDX, *Specification overview*** — cyclonedx.org · ~6 min
  https://cyclonedx.org/specification/overview/
  O que um SBOM contém (componentes, versões, hashes, licenças, relações) e o formato que o cliente costuma pedir.

## Caso real

- **Wiz, *Sha1-Hulud 2.0 Supply Chain Attack: 25K+ Repos Exposed*** — wiz.io, 24/11/2025 · ~10 min de leitura
  https://www.wiz.io/blog/shai-hulud-2-0-ongoing-supply-chain-attack
  A segunda onda: `preinstall`, mais de 25 mil repositórios com dados expostos, as credenciais por tipo e o registro da máquina como runner auto-hospedado.

O alerta da CISA (marco `worm`) cobre a primeira onda; a Wiz, a segunda. Os números da Wiz variam dentro do próprio post (contagem de pacotes e de usuários); use o "mais de 25 mil repositórios", que é o estável.

## Sugeridas

Vídeo longo: um só, no fechamento. Ofereça o do MIT a quem quer o panorama; o da DEF CON a quem se interessou pelo xz e já viu o do Computerphile.

**marco `worm`**

- **Low Level, *the npm malware is a hacking masterpiece*** — YouTube · 7:22 (o essencial até 1:36)
  https://www.youtube.com/watch?v=lqZo4waMB3c&hl=en&persist_hl=1
  A segunda onda do Shai-Hulud, de novembro de 2025: até 1:36, como o worm se espalha; depois, a parte do GitHub Actions, que é ponte para a 8.6. Tem propaganda de chave física na descrição.

**marco `mapa-da-cadeia`**

- **Computerphile, *XZ Exploit* (Richard G. Clegg, Queen Mary University of London)** — YouTube · 14:41
  https://www.youtube.com/watch?v=LY8_35a_DEA&hl=en&persist_hl=1
  O xz contado para quem não é da área: como um colaborador prestativo escondeu código numa peça que quase tudo usa. Longo para o meio da aula; ofereça para depois.

**fechamento**

- **MIT 6.566, Spring 2026, Lecture 11: *Supply chain security* (Russ Cox)** — YouTube, canal de Nickolai Zeldovich · 1:26:59
  https://www.youtube.com/watch?v=BNLdRJt_1Us&hl=en&persist_hl=1
  A aula de cadeia de suprimentos do curso de segurança de sistemas do MIT, dada por Russ Cox, que foi líder técnico do Go; o panorama acadêmico do que esta aula faz no npm.

- **DEF CON 32, *The XZ Backdoor Story: The Undercover Op That Set the Internet on Fire* (Thomas Roccia)** — YouTube, DEFCONConference · 41:41
  https://www.youtube.com/watch?v=hwuIb-Vv2Ew&hl=en&persist_hl=1
  A engenharia social de dois anos contada passo a passo: como se ganha a chave de um projeto aberto sem roubar nada.
