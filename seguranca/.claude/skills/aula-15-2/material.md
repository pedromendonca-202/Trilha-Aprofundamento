# Material da aula 15.2: o checklist do ASVS 5.0.0

Apoio para a auditoria. Você mostra o esqueleto e uma linha preenchida; as outras são do aluno. O arquivo `meu-padrao-asvs.md` mora no repositório do sistema auditado, em `docs/`, e não na sala. Os resumos são nossos, em português, para achar o requisito depressa, e alguns deixam detalhe de fora; na dúvida sobre o que ele pede, vale o texto oficial (CC BY-SA 4.0, com tradução para o português), e é ele que o aluno cita para terceiros.

## O esqueleto

```markdown
# Verificação ASVS: <sistema>

Padrão: OWASP ASVS v5.0.0 · Nível: L1 | L2 · Motivo do nível: <dado, dinheiro, tenants, exigência do cliente>
Escopo: <repositórios, ambientes, provedores> · Fora do escopo: <o quê e por quê>
Commit: <hash> · Data: <dia> · Quem verificou: <nome> · Quem reconferiu a amostra: <outro nome>

## 1. Requisitos

| ID | estado | evidência (ou motivo do n.a.) | onde | data |
|---|---|---|---|---|
| 8.2.2 | atende | `testes/rotas`: B pede o pedido de A, 404; A pede o dela, 200. `supabase test db`: B lê 0, A lê 3 | testes/rotas/, supabase/tests/010-pedidos.sql, CI | 13/12 |
| 14.2.1 | não atende | busca de cliente manda CPF em `?cpf=` | src/app/api/clientes/busca | 13/12 |
| 4.4.1 | n.a. | o sistema não abre WebSocket (grep por `WebSocket` e `channel(` sem resultado) | - | 13/12 |

## 2. Lacunas

| ID | risco em uma frase | o que fazer | dono | prazo |
|---|---|---|---|---|

## 3. O que o ASVS não cobre e eu verifico mesmo assim

| hábito | evidência | aula |
|---|---|---|
| Backup restaurado num banco limpo | tempo e contagem de linhas do último ensaio | 13.3 |
| Domínio com DMARC, sem registro pendurado | saída do checkdmarc | 11.5 |
| CI com ações por SHA e `permissions` | saída do zizmor | 8.6 |
| Contas com passkey e tokens com vencimento | `contas-e-tokens.md` | 10.1 |
| Inventário de dados e provedores | documento da LGPD | 14.1 |
| Ataques de IA em regressão | execução do conjunto | 9.10 |

## 4. Declaração

Verificado internamente contra o OWASP ASVS v5.0.0, nível _, no commit _, em _, com o escopo, os itens não aplicáveis e as lacunas acima. Não é certificação: a OWASP não certifica produtos.
```

## A régua da evidência

Da mais fraca à mais forte: "a gente usa X" → print de configuração → trecho de código com caminho e commit → comando com saída → tentativa de violar, com a recusa e o controle positivo → a mesma tentativa rodando no CI. Para requisito de documento, a evidência é o documento, mais um exemplo de código que o segue. Para o que é do provedor, a configuração conferida no painel ou pela API, com a data.

A pergunta que decide, em qualquer linha: *esta evidência sairia diferente se o requisito estivesse violado?*

## Como preencher uma linha, do começo ao fim

Faça esta junto com ele, em voz alta, e deixe as outras com ele. O requisito é o 3.3.1.

1. **Ler e traduzir.** "Todo cookie tem `Secure` e um nome que começa com `__Host-` ou `__Secure-`."
2. **O que eu veria se estivesse violado?** Um `Set-Cookie` sem `Secure`, ou um nome comum.
3. **Olhar no lugar certo.** O site publicado, não o `localhost`: `curl -s -D - -o /dev/null https://app.exemplo.com.br` nas páginas que gravam cookie (o `-I` manda `HEAD`, e há rota que só grava no `GET`), e a aba de cookies do navegador depois do login, porque o de sessão só aparece ali.
4. **Decidir.** O cookie de sessão é `__Host-sessao`, com `Secure`. O de preferência de idioma se chama `idioma`, sem nada. O requisito fala de todos os cookies: **não atende**.
5. **Escrever.** `3.3.1 | não atende | idioma sem Secure e sem prefixo; __Host-sessao certo | src/lib/idioma.ts | 14/12`, e a lacuna, com dono e prazo.

Repare no passo 4: quem só olhou o cookie importante teria escrito "atende".

## Os 70 do nível 1

Os cinco 10.4.x valem para o servidor de autorização, quem emite os tokens no OAuth. Se ele é de outro (o provedor do login social, o Supabase Auth), o item não é n.a.: a evidência é a configuração conferida e a documentação do provedor. Só é n.a. se o sistema não usa OAuth de jeito nenhum.

| ID | O que pede (resumo) | Aula | Evidência que serve |
|---|---|---|---|
| 1.2.1 | Saída codificada conforme o lugar (HTML, atributo, CSS, cabeçalho) | 2.4 | payload salvo num campo aparece como texto na tela |
| 1.2.2 | URL montada com dado codificado, só protocolo seguro | 2.4 | link salvo com `javascript:` não vira link |
| 1.2.3 | Escape ao montar JavaScript ou JSON na página | 2.4 | dado com `</script>` não quebra a página |
| 1.2.4 | Consulta parametrizada | 6.1 | regra do Semgrep sem achado, e lista dos SQL montados à mão |
| 1.2.5 | Sem injeção de comando do sistema | 6.2 | busca por `exec`/`spawn`; cada uso com lista de argumentos |
| 1.3.1 | HTML de editor sanitizado por biblioteca | 2.4 | payload no editor sai limpo; biblioteca e versão |
| 1.3.2 | Sem `eval` nem código montado em execução | 6.2 | busca por `eval` e `new Function`; caixa da 9.5 se roda código do modelo |
| 1.5.1 | XML sem entidade externa | 6.2 | arquivo com entidade externa é recusado |
| 2.1.1 | Documento: regras de validação da entrada | 7.1 | os schemas, apontados como o documento |
| 2.2.1 | Validação por lista, faixa ou estrutura | 7.1 | valor fora da faixa devolve 400 |
| 2.2.2 | Validação no servidor | 2.1 | o mesmo valor, mandado sem a tela, devolve 400 |
| 2.3.1 | Fluxo só na ordem certa | 7.6 | chamar a última etapa direto é recusado |
| 3.2.1 | Resposta não é renderizada no contexto errado | 6.4 | arquivo enviado baixa ou vem de outro domínio; `nosniff` no `curl -I` |
| 3.2.2 | Texto mostrado por função segura | 2.4 | busca por `dangerouslySetInnerHTML`; cada uso justificado |
| 3.3.1 | Cookie com `Secure` e prefixo `__Host-` ou `__Secure-` | 2.2 | `Set-Cookie` de produção |
| 3.4.1 | HSTS de pelo menos um ano em toda resposta | 2.5 | `curl -I` na raiz, numa API e num 404 |
| 3.4.2 | CORS com origem fixa ou lista | 2.3 | `Origin: https://atacante.test` não volta refletida |
| 3.5.1 | Requisição sensível conferida como da própria origem | 2.3 | POST com `Origin` de fora é recusado |
| 3.5.2 | Se conta com preflight, nada sensível escapa dele | 2.3 | POST com `text/plain` é recusado |
| 3.5.3 | Função sensível nunca por GET | 2.3 | lista das rotas GET, nenhuma muda estado |
| 4.1.1 | `Content-Type` certo, com charset em texto e XML | 2.5 | `curl -I` em página, API e arquivo; `application/json` sem charset está certo |
| 4.4.1 | WebSocket só por WSS | 2.3 | aba de rede; nenhum `ws://` no código |
| 5.2.1 | Tamanho máximo de arquivo | 6.4 | arquivo acima do limite é recusado no servidor |
| 5.2.2 | Extensão e conteúdo conferidos | 6.4 | HTML renomeado para `.png` é recusado |
| 5.3.1 | Arquivo enviado nunca executa no servidor | 6.4 | onde fica guardado e por quem é servido |
| 5.3.2 | Caminho gerado por dentro, não pelo nome enviado | 6.2 | envio com `../` no nome vira nome gerado |
| 6.1.1 | Documento: defesas contra força bruta, sem travar a vítima | 4.1 | a regra escrita, com números |
| 6.2.1 | Senha de no mínimo 8 (15 recomendado) | 4.1 | configuração do Auth, e senha de 7 recusada |
| 6.2.2 | Usuário troca a senha | 4.1 | o fluxo, feito |
| 6.2.3 | Troca pede a senha atual | 4.6 | troca sem a atual é recusada, também pela API |
| 6.2.4 | Contra as 3.000 senhas mais comuns | 4.1 | senha comum recusada no cadastro e na troca |
| 6.2.5 | Sem regra de composição | 4.1 | frase longa só com minúsculas é aceita |
| 6.2.6 | Campo `type=password` | 4.1 | o HTML do login |
| 6.2.7 | Colar e gerenciador de senha permitidos | 4.1 | feito no navegador |
| 6.2.8 | Senha conferida como digitada | 3.3 | senha longa com o último caractere trocado falha |
| 6.3.1 | As defesas do 6.1.1 funcionando | 4.1 | script local de tentativas: em que número bloqueia |
| 6.3.2 | Sem conta padrão | 4.1 | consulta em usuários; seed de teste ausente em produção |
| 6.4.1 | Senha inicial e código de ativação aleatórios e curtos no tempo | 4.6 | link usado duas vezes e link vencido falham |
| 6.4.2 | Sem dica nem pergunta secreta | 4.1 | o fluxo de recuperação |
| 7.2.1 | Sessão conferida no servidor | 4.2 | token adulterado é recusado; `getClaims` ou `getUser`, nunca `getSession` |
| 7.2.2 | Token de sessão gerado, não chave fixa | 4.2 | dois logins, dois tokens |
| 7.2.3 | Token de referência com 128 bits aleatórios | 4.2 | trecho que gera, ou o provedor |
| 7.2.4 | Token novo a cada login | 4.2 | token antes e depois |
| 7.4.1 | Sessão encerrada não serve mais | 4.2 | repetir a requisição depois do logout: 401. Se o JWT ainda passa até vencer, é **não atende**; a lacuna diz o que reduz o risco (JWT curto, `getUser` ou conferência da sessão nas rotas que importam, 4.2) |
| 7.4.2 | Conta desativada derruba as sessões | 4.2 | desativar e repetir: recusado na hora; aceito até o `exp` é **não atende** |
| 8.1.1 | Documento: quem pode o quê | 5.1 | `matriz.md` |
| 8.2.1 | Função só com permissão explícita | 5.1 | atendente chamando ação de dono é recusado |
| 8.2.2 | Dado só com permissão explícita | 5.1 | dois tenants, por rota e por tabela, nas duas portas |
| 8.3.1 | Regra imposta no servidor | 5.1 | a mesma chamada sem a tela é recusada |
| 9.1.1 | Assinatura do token conferida | 3.4 | token com `sub` trocado é recusado |
| 9.1.2 | Algoritmos em lista, sem `none` | 3.4 | token com `alg: none` é recusado |
| 9.1.3 | Chave de fonte configurada | 3.4 | trecho com a URL fixa do JWKS |
| 9.2.1 | `exp` e `nbf` conferidos | 3.4 | token vencido é recusado |
| 10.4.1 | `redirect_uri` registrada e exata | 4.3 | lista do painel, sem curinga em produção; URI diferente falha |
| 10.4.2 | Código de uso único | 4.3 | do provedor: repetir a troca falha |
| 10.4.3 | Código vence em até 10 minutos | 4.3 | do provedor: documentação ou configuração |
| 10.4.4 | Só os grants necessários, sem implicit nem password | 4.3 | configuração do cliente |
| 10.4.5 | Replay de refresh token mitigado | 4.3 | rotação ligada; refresh repetido derruba a sessão |
| 11.3.1 | Sem ECB nem padding fraco | 3.1 | inventário da 8.2 e busca no código |
| 11.3.2 | Só cifra aprovada (AES-GCM) | 3.1 | o mesmo inventário |
| 11.4.1 | Só hash aprovado, sem MD5 | 3.1 | busca por `md5` e `sha1`, uso por uso |
| 12.1.1 | Só TLS 1.2 e 1.3 | 3.2 | relatório do testssl no domínio dele |
| 12.2.1 | TLS em tudo que é externo, sem cair para HTTP | 3.2 | `curl http://` só redireciona |
| 12.2.2 | Certificado público confiável | 3.2 | o mesmo relatório |
| 13.4.1 | Sem `.git` acessível | 6.6 | `GET /.git/HEAD` dá 404, e a imagem não o contém |
| 14.2.1 | Dado sensível nunca na URL | 13.1 | parâmetros das rotas e uma amostra do log de acesso |
| 14.3.1 | Dado do usuário some do navegador ao sair | 4.2 | depois do logout: armazenamento vazio e botão voltar sem dado |
| 15.1.1 | Documento: prazo de correção de dependências | 8.3 | a política da 15.1 |
| 15.2.1 | Dependências dentro do prazo | 8.3 | osv-scanner de hoje contra a política |
| 15.3.1 | Resposta só com os campos necessários | 7.1 | JSON cru de três rotas, campo a campo |

## Por onde começar o nível 2

São 183, além dos 70 do L1. Quando o L1 estiver fechado, esta é a ordem que mais rende num SaaS com vários clientes:

1. Isolamento e privilégio: 8.4.1 (5.4), 8.1.2 e 8.2.3 (5.1 e 7.1), 13.2.2 (5.2).
2. Conta: 6.3.3, MFA (4.5); 7.1.1 e 7.3.x, prazos de sessão (4.2); 7.5.1, reautenticar antes de mudar email (4.2 e 4.6).
3. Navegador: 3.3.2 a 3.3.4 (2.2), 3.4.3 a 3.4.6 (2.5).
4. Servidor: 1.3.6 e 13.2.4 a 13.2.5, SSRF e saída (6.3); 2.3.3 e 2.3.4, transação e corrida (6.7 e 7.7); 2.4.1, abuso (7.3).
5. Segredos e dados: 13.3.1 e 13.3.2 (8.1), 11.1.1 (8.2), 14.1.1 (14.1), 15.1.2, SBOM (8.3).
6. Rastro: todo o capítulo 16 que é L2 (13.1 e 6.7).

Do L2, a trilha deixa 21 de fora, e para quase todo sistema deste público eles são n.a. com motivo: 1.2.6 a 1.2.8 (LDAP, XPath, LaTeX), 1.3.9 e 1.3.10 (memcache, format string), 1.4.1 a 1.4.3 (memória não gerenciada), 10.5.5, 10.6.1, 10.6.2 e 10.7.1 a 10.7.3 (logout OIDC por canal de trás, ser provedor de identidade, tela de consentimento) e o capítulo 17 (WebRTC próprio). Se o sistema dele usa algum, o n.a. cai, e ele estuda o requisito na fonte.
