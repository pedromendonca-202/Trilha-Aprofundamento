---
name: aula-11-5
description: Aula 11.5, Domínio, DNS e email. O registrador como raiz de tudo, o registro que aponta para algo que não existe mais, quem pode enviar email em seu nome, o caminho de p=none a p=reject lendo os relatórios e os emails que o próprio app manda. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.5: Domínio, DNS e email

**Goal:** o aluno trata o domínio como a credencial mais forte que o cliente tem, protege registrador e zona, acha e remove registro que aponta para recurso que já não é dele, sabe o que SPF, DKIM e DMARC provam e o que não provam, leva o DMARC até `p=reject` pelos relatórios sem derrubar email legítimo, e não deixa o formulário do app virar arma.

Contexto para discorrer, do seu jeito: tudo que a trilha montou se apoia num nome. Quem controla o DNS aponta o site para onde quiser, recebe os emails (inclusive os de reset, 4.6) e tira um certificado válido em minutos, porque para a CA controlar o DNS **é** ser o dono. Duas contas para proteger: a do registrador, onde o domínio está em seu nome, e a de onde a zona é editada, muitas vezes outra (Cloudflare, Vercel). Nas duas, passkey ou MFA forte (4.5), email de contato que não dependa do próprio domínio, trava de transferência onde existir e renovação automática com cartão válido: domínio expirado é comprado por outro. E domínio de cliente fica em nome do cliente.

CAA é o registro que diz quais autoridades podem emitir certificado para o nome: `0 issue "letsencrypt.org"`. Sem CAA, qualquer CA pública pode. Liste **todas** as que os seus provedores usam, ou a renovação falha numa madrugada. Não protege de quem já controla o DNS. Os logs de CT (3.2) avisam de emissão que você não pediu.

Registro pendurado. `blog.cliente.com` é um CNAME para um bucket, um GitHub Pages ou uma loja que alguém apagou. O registro ficou. Quem criar de novo o recurso com aquele nome passa a servir o conteúdo sob o domínio do cliente, sem invadir nada. Ganha: phishing com domínio verdadeiro e cadeado; os cookies com `Domain=.cliente.com`; ser "mesmo site" (2.3), o que fura `SameSite`; e cada allowlist que aceita `*.cliente.com` (CORS, CSP, redirect de OAuth). Várias plataformas pedem um TXT de verificação; outras entregam o nome a quem chegar primeiro, como o bucket S3 apagado. A ordem certa ao desligar algo é **primeiro o registro, depois o recurso**, e a conferência é trimestral. Duas versões piores: o alvo do CNAME é um **domínio** que expirou, e basta registrá-lo; ou um `NS` delegado a servidor que não existe mais, que entrega a zona inteira.

Por que email é falsificável (revisão; configurar é da Infraestrutura 4.6). O SMTP deixa quem envia escrever o remetente que quiser. SPF publica quais servidores podem enviar por um domínio, mas confere o endereço do **envelope**, que o leitor não vê; passou de 10 termos que consultam o DNS, dá erro permanente, como se não houvesse SPF. DKIM assina a mensagem com uma chave publicada no DNS, sob um seletor; o domínio de quem assina também pode não ser o do From. DMARC liga as pontas: pelo menos um dos dois tem de passar **e** estar alinhado ao domínio do From, que é o que a pessoa lê. E diz o que fazer com o resto (`none`, `quarantine`, `reject`) e para onde mandar relatório (`rua`). Desde maio de 2026 o padrão é a RFC 9989, que aposentou a 7489: a marca `pct` saiu, porque quase ninguém a aplicava direito, e entrou `t=y`, modo de teste, que pede um degrau abaixo da política. Tutorial com `pct=25` é velho.

De `none` a `reject`. `p=none` não protege ninguém: só liga os relatórios. Eles são XML diário, um por provedor, com IP, quantidade e quem passou. O parsedmarc transforma em tabela, com três grupos: o que você conhece e está certo; o que é seu e está errado (o emissor de nota fiscal, o CRM), que você conserta assinando com DKIM do seu domínio; e o que não é seu. Quando o segundo grupo zera, sobe para `quarantine`, espera, e depois `reject`. A RFC fala em pelo menos um mês em cada degrau e proíbe quem publica `reject` de depender só de SPF, porque encaminhamento quebra o SPF e preserva o DKIM. Domínio que **não** envia email nenhum vai direto: SPF `v=spf1 -all` e DMARC `p=reject`, hoje. Transacional e marketing em subdomínios separados, para a campanha não queimar o reset. Desde fevereiro de 2024 o Gmail exige SPF, DKIM e DMARC de quem manda mais de 5 mil mensagens por dia, e descadastro em um clique; a política pode ser `none`. Cumprir o Gmail não é estar protegido, e DMARC não cobre domínio **parecido**: `cIiente.com` tem o DMARC dele.

O email do app. Formulário que põe o email do visitante no From reprova no DMARC dele: From seu, visitante em `Reply-To`. Entrada de usuário nunca vira cabeçalho montado à mão, porque uma quebra de linha no "assunto" acrescenta um `Bcc:` (CRLF, parente da 6.2); use os campos da biblioteca. Convite com texto livre é phishing assinado pelo seu domínio: limite (7.3) e modelo fixo. E alerta também é email: no GitLab, em 2017, os avisos de falha do backup eram recusados pelo DMARC, e ninguém soube (13.3).

Sala e oficina. A 2.2, a 2.3, a 3.2, a 4.6 e a 7.3 já foram dadas: referencie. Fica para depois: subdomínios como reconhecimento (12.1), alertas que chegam (13.1), backup (13.3).

## Marcos

`node .claude/scripts/trilha.js milestone 11.5 <id>`:

- `dominio-raiz`: ele diz o que se alcança com a conta do registrador e o que CAA e CT fazem.
- `registro-pendurado`: ele explica o CNAME órfão, o que se ganha com ele e a ordem de desligar. *Aplicação:* acabou a promoção, e `natal.cliente.com` aponta para um projeto que você vai apagar hoje. Em que ordem você faz o quê, e o que confere em três meses? Caça quem apaga o projeto e deixa o DNS "para depois".
- `spf-dkim-dmarc`: ele diz o que cada um confere. *Conceito:* chega um email com From `financeiro@cliente.com`, o SPF passou e o DMARC reprovou. Como os dois podem ser verdade? Caça quem acha que SPF olha o remetente que a pessoa lê.
- `ate-reject`: ele lê um relatório em três grupos e escreve o plano. *Previsão, antes:* o domínio do cliente nunca teve DMARC; você publica `p=reject` numa segunda-feira. Que emails param, e quem reclama primeiro? Caça quem acha que só o golpista é barrado.
- `email-do-app`: ele corrige o formulário de contato e diz que domínio assina o reset.

## Caso real

SubdoMailing (Guardio Labs, 26/02/2024). `marthastewart.msn.com` era um CNAME de uma promoção de 2001, apontando para um domínio que expirou. Em setembro de 2022 alguém o registrou de novo e pôs nele um SPF com mais de 17 mil IPs: um servidor qualquer passou a enviar email **autorizado** por um subdomínio da Microsoft. Em outros casos o defeito estava dentro do SPF do domínio principal, que ainda citava um fornecedor morto em 2006 (a Swatch). A Guardio contou mais de 8 mil domínios tomados, de marcas como VMware e eBay, e milhões de mensagens por dia. Nenhum servidor foi invadido: a autorização é que estava pendurada.

## Laboratório

Nos domínios **seus**, só com consultas DNS públicas; nada é reivindicado. Sem domínio próprio, use a zona `confeitaria.test` do kit (`./oficina subir dns`), que tem um pendurado e um SPF estourado. Opcional.

1. `~/oficina/kit/lab-11-5/auditar.sh <dominio>`: checkdmarc, CAA, e a lista de subdomínios do crt.sh com o destino de cada CNAME. Refaça duas linhas à mão, com `dig`.
2. Para cada CNAME: o que é, de quem é, ainda existe? Pendurado se remove, não se testa.
3. DKIM não se descobre de fora: abra um email real do seu sistema, ache `d=` e `s=` em `DKIM-Signature` e consulte `<s>._domainkey.<d>`.
4. Publique `p=none` com `rua` (se não houver política melhor) e escreva o plano até `reject`: quem envia, o que falta alinhar, datas e o sinal que autoriza cada degrau.

Passa se o relatório mostra SPF válido com no máximo 10 consultas, a chave DKIM do provedor, DMARC com política e `rua`, e todo subdomínio com destino conhecido, sem nenhum pendurado (ou com o registro já removido).

Próxima: Q11, Quiz do Módulo 11.
