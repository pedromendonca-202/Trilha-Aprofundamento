---
name: aula-6-5
description: Aula 6.5, Integridade e deserialização. Por que transformar bytes de fora em objetos executa código (pickle, YAML, prototype pollution, React2Shell) e como conferir atualização, script de CDN e estado do cliente antes de confiar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.5: Integridade e deserialização

**Goal:** o aluno sabe separar formato que só descreve dados de formato que reconstrói objetos, explica por que o segundo executa código sem que ninguém injete código, polui o `Object.prototype` de um servidor Node local e corrige o merge em todos os níveis, trata script de CDN, atualização e estado devolvido pelo cliente como coisa a conferir, e tem um roteiro para o dia em que sai um CVE crítico do framework que ele usa.

Contexto para discorrer, do seu jeito: até aqui, o atacante precisava que alguém *usasse* mal o que ele mandou: colar numa consulta, jogar num shell, abrir um arquivo. Hoje o ataque acontece antes. O servidor recebe os bytes, vai transformá-los em objetos para poder trabalhar com eles, e é nessa hora que perde o controle. Nenhuma linha do seu código chegou a rodar.

Foi o que aconteceu em 3 de dezembro de 2025 com quem tinha Next.js no ar. Uma requisição, sem login, e o atacante rodava comandos no servidor. Não havia erro no código de ninguém que construiu esses sites; o erro estava na peça do framework que abre o pacote. A aula sai do caso mais cru (um formato que executa por natureza), passa pela versão JavaScript da doença, chega ao caso do React e termina nas duas perguntas que ficam: **eu confiro antes de confiar?** e **o que eu faço no dia em que o furo não é meu?** Fica para depois: dependências e lockfile (8.3), CI que publica artefato (8.6), modelo de IA baixado como código (9.8) e o processo de patch do time (15.1).

## Antes de começar

- **Objeto e JSON:** dentro do programa, os dados são objetos na memória. Para viajar ou ser gravados, viram texto ou bytes. JSON é o formato mais comum para isso.
- **MAC** (3.1): um selo calculado com uma chave que só o servidor tem. Se alguém mudar um byte do conteúdo, o selo deixa de bater.
- **Schema estrito** (zod): a descrição exata da forma que a entrada pode ter; o que não está nela é recusado.
- **SRI** (2.5): a impressão digital de um arquivo, escrita na tag `<script>`; o navegador só executa se o que baixou bater.
- **CVE e CVSS:** CVE é o número de registro de uma falha conhecida. CVSS é a nota de gravidade dela, de 0 a 10.

## Como explicar

### deserializar

**Comece por:** duas encomendas. Numa vem uma lista: "três cadeiras, uma mesa". Na outra vem um móvel com um manual, e alguém da sua casa segue o manual ao pé da letra. Em qual das duas quem mandou a caixa decide o que acontece na sua casa?

**A ideia:** **serializar** é transformar um objeto em bytes; **deserializar** é o caminho de volta. Há duas famílias de formato, e a diferença entre elas é a aula.

A primeira só **descreve dados**: texto, número, lista, mapa. JSON, CSV e protobuf são assim. O resultado da leitura é sempre a mesma meia dúzia de tipos, e ler não faz mais nada.

A segunda **reconstrói objetos**: o `pickle` do Python, a serialização nativa do Java, o `unserialize` do PHP. Nela, os bytes dizem *que tipo de objeto montar e como*. E montar um objeto, nessas linguagens, chama código: conexões são abertas, campos são calculados. Quem escreve os bytes escolhe o que será montado; logo, escolhe que código é chamado.

**Mostre:** inofensivo, e pode rodar na oficina.

```python
import pickle

class Recibo:
    def __reduce__(self):                     # "para me reconstruir, chame isto"
        return (print, ("executei só de ler",))

dados = pickle.dumps(Recibo())                # o que o atacante mandaria

pickle.loads(dados)                           # o que o servidor faz
# executei só de ler
```

O servidor só pediu para *ler*. E repare no que foi enviado: nenhuma linha de código, só o nome de uma função que já existe no Python (`print`) e o argumento. Troque `print` por `os.system` e o argumento por um comando, e isso é execução remota de código, **RCE**.

Em Java não dá para apontar uma função qualquer: só se escolhem *classes*. Então o atacante procura, entre as bibliotecas que o servidor já tem, classes que ao nascer chamam outras, que chamam outras, até uma que roda um comando. Cada peça dessas é um **gadget**. Em 2015, uma biblioteca comuníssima, a Apache Commons Collections, bastou para isso em JBoss, WebLogic e Jenkins.

A regra cabe numa frase: **entrada externa vira objeto só por formato de dados, e conferida por um schema.**

**Onde confunde:** "eu valido os campos depois de carregar". Tarde demais: o código rodou *durante* o carregamento. E "estamos protegidos porque ninguém injeta código aqui": ninguém precisa. O código é o seu e o das suas bibliotecas; o atacante só escolhe a ordem.

**Se ele travar:** lista de compras contra receita. Se um estranho te entrega uma lista, o pior que acontece é você ler uma lista estranha. Se ele te entrega uma receita e você cozinha sem ler, ele mandou na sua cozinha usando as suas panelas.

**Para ir mais fundo:**

- Os ganchos que executam: `__reduce__` no pickle, `readObject` no Java, `__wakeup` e `__destruct` no PHP. O `BinaryFormatter` do .NET é da mesma família.
- YAML fica no meio: é formato de dados, mas tem *tags* que pedem um tipo. Em Python, use `yaml.safe_load`. O js-yaml, desde a versão 4, recusa essas tags por padrão.
- JSON puro não executa, e volta a ser perigoso quando a biblioteca deixa o texto dizer o nome da classe: o *default typing* do Jackson, o `TypeNameHandling` do Json.NET.
- Onde isso encosta em quem faz IA: modelo baixado em `.pkl` (a 9.8 volta) e cache guardado com pickle. No cache, quem consegue escrever na chave executa no servidor.

### prototype-pollution

**Comece por:** a pergunta de previsão do marco. Um usuário manda um JSON estranho nas preferências *dele*. O que acontece com os outros?

**A ideia:** em JavaScript, um objeto quase nunca está sozinho. Quando você pede uma propriedade que ele não tem, a linguagem sobe e procura no "pai" dele, o **protótipo**. E quase todos os objetos têm o mesmo pai: o `Object.prototype`. É por isso que `({}).toString` funciona sem ninguém ter escrito um `toString` ali.

Agora junte duas coisas. Existe um nome que leva ao pai: `objeto.__proto__`. E existe um tipo de código, o **merge**, que copia chaves de um JSON para dentro de um objeto, descendo nível por nível, usando os nomes que vieram de fora. Se uma das chaves se chama `__proto__`, o merge não cria um campo: ele sobe até o pai e escreve lá. Daí em diante, todo objeto do programa, de todo usuário, responde com aquele valor.

**Mostre:**

```js
function merge(alvo, origem) {
  for (const chave of Object.keys(origem)) {
    if (origem[chave] && typeof origem[chave] === 'object') {
      if (!alvo[chave]) alvo[chave] = {}        // alvo['__proto__'] já existe: é o pai de todos
      merge(alvo[chave], origem[chave])
    } else alvo[chave] = origem[chave]
  }
  return alvo
}

const bruno = { nome: 'Bruno' }                 // não participa de nada
merge({}, JSON.parse('{"tema":"escuro","__proto__":{"isAdmin":true}}'))

bruno.isAdmin          // true
Object.keys(bruno)     // ['nome']     ← olhando o objeto, não se vê nada errado
```

Leia em voz alta o caminho da segunda chave: `alvo['__proto__']` devolve o pai, e `merge(pai, {isAdmin: true})` escreve no pai.

O que se faz com isso? Todo código que confia em "se ninguém preencheu, é falso" passa a mentir: `if (usuario.isAdmin)`, `if (opcoes.semLimite)`. E como o estrago fica na memória do processo, dura até o servidor reiniciar.

A correção, da mais forte para a mais fraca:

1. **Schema com lista fixa de chaves.** `z.strictObject({ tema: z.string() })` recusa a chave estranha antes do merge.
2. **Pular `__proto__`, `constructor` e `prototype`** em *todos* os níveis do merge.
3. **`Map` para chave que vem de fora.** Num `Map`, `__proto__` é só uma palavra.

**Onde confunde:** três enganos. "Fica só no objeto daquele usuário": não, é o pai de todos. "O `JSON.parse` é o culpado": não, ele cria uma chave comum com esse nome; quem polui é a cópia. E "troco o objeto de cima por `Object.create(null)`, que não tem pai": resolve o primeiro nível, mas o merge cria os filhos com `{}`, que têm. O `{"tema":{"__proto__":{...}}}` passa, e o laboratório mostra.

**Se ele travar:** um mural na portaria do prédio. Cada apartamento tem o próprio quadro de avisos; quando não há resposta no seu, você olha o da portaria. Alguém colou no da portaria "visitantes podem subir". Ninguém mexeu no seu quadro, e a regra da sua casa mudou.

**Para ir mais fundo:**

- `{"constructor":{"prototype":{...}}}` chega ao mesmo pai por outro caminho; por isso bloquear só `__proto__` não basta.
- No servidor, o teste que não destrói nada é mudar algo visível e inofensivo, como o status de uma resposta de erro. É o do laboratório.
- Da poluição à execução de código: a PortSwigger documenta o caminho pelo `child_process`, o módulo do Node que abre outros programas. Plantar `shell` ou `execArgv` no protótipo já não funciona no Node 24, porque as opções são copiadas para um objeto sem pai. Plantar `NODE_OPTIONS` ainda funciona: as variáveis de ambiente herdadas do protótipo vão para o processo filho e, se ele for um Node, executam o código do atacante. Nas versões mais novas (24.24), isso acontece quando a chamada passa `env`, como em `{ env: { ...process.env } }`, que é o comum. Somam-se a isso as bibliotecas que leem opção ausente.
- Não é bug de iniciante: o `defaultsDeep` do lodash teve CVE disso em 2019. Um merge escrito à mão é o lugar mais comum. O ASVS 15.3.6 (nível 2) pede a prevenção.

### rsc

**Comece por:** "quando você clica num botão que chama uma Server Function, o que viaja pela rede? E quem abre o pacote do outro lado?".

**A ideia:** você chama `adicionar(produto, quantidade)` num componente e aquilo roda no servidor. É uma **Server Function**, o nome geral do React; a Server Action da 5.1 é uma delas. Parece chamada de função, e é uma requisição HTTP: o React empacota os argumentos no navegador e os desempacota no servidor. O formato do pacote não é JSON puro, porque precisa carregar coisas que o JSON não sabe, como datas, partes que chegam depois e referências a funções. Ou seja: é uma **deserialização**, feita pelo framework, de bytes que qualquer um pode escrever.

Em dezembro de 2025 apareceu uma falha exatamente nessa abertura. Uma requisição montada à mão fazia a reconstrução terminar executando código no servidor. Deram a ela o nome de **React2Shell**.

**Mostre:** a ordem das coisas.

```
requisição chega
   │
   ├─ 1. o framework desempacota os argumentos      ◄── a falha estava aqui
   │
   ├─ 2. a sua função começa
   │       conferir sessão                          ◄── nunca chegou a rodar
   │       validar com zod                          ◄── nem isto
   │
   └─ 3. resposta
```

Por isso foi nota 10: sem login, pela rede, em muito app que nunca errou nada.

**Onde confunde:** dois enganos. "Eu não uso Server Functions, estou fora": o aviso do React diz que o app podia estar vulnerável só por *suportar* Server Components, porque a peça que abre o pacote estava lá. E "eu valido tudo com zod": a validação é a sua primeira linha, e o problema veio antes dela. Validar continua obrigatório; só não defende você do seu próprio framework. O que defende é atualizar, que é o último marco.

**Se ele travar:** o correio da empresa. Você treinou a recepcionista para conferir a identidade de quem chega. O pacote explodiu na sala de triagem, antes dela.

**Para ir mais fundo:** no Next.js, o React2Shell atingiu as versões 15 e 16 com App Router. As versões estáveis 13 e 14, o Pages Router e o Edge Runtime ficaram fora dele; o caso real mostra que, para a 13 e a 14, o sossego durou uma semana. No JavaScript do lado do cliente, sem servidor React, não havia o que explorar.

### integridade

**Comece por:** "o que o seu sistema usa hoje que foi escrito por outra pessoa e chega pronto?". Um script de fora, um pacote, um binário, e o que o navegador devolve.

**A ideia:** tudo nesta aula é o mesmo erro: usar antes de conferir. **Integridade** é poder responder "isto é exatamente o que devia ser, e veio de quem devia vir?". No Top 10 da OWASP é uma categoria inteira, a A08. Três lugares onde ela costuma faltar:

1. **Estado que vai ao cliente e volta.** O servidor manda um valor, o navegador guarda e devolve. Entre a ida e a volta, quem manda é o usuário.
2. **Script de CDN.** Roda na sua origem (2.5). Arquivo fixo e versionado leva SRI.
3. **Atualização ou programa baixado.** Antes de executar, confere-se a assinatura de quem publicou.

**Mostre:** o primeiro, que é o que mais aparece em sistema feito com pressa.

```
sem selo
  servidor manda     plano = {"plano":"gratis","loja":12}
  o usuário edita    plano = {"plano":"pro","loja":12}
  servidor lê        "ah, é pro"

com selo (MAC da 3.1, com chave que só o servidor tem)
  servidor manda     {"plano":"gratis","loja":12} . BAe47oie…
  o usuário edita    {"plano":"pro","loja":12} . BAe47oie…
  servidor recalcula e não bate → recusa
```

Melhor ainda: não mande. Guarde o plano no banco e mande só o identificador da sessão. O que não viaja não precisa de selo.

Agora o limite do SRI, com um caso. O polyfill.io era um script que milhares de sites carregavam para dar suporte a navegadores antigos. Em 2024 o domínio mudou de dono, e o script passou a mandar visitantes de celular para um site de apostas, em mais de 100 mil sites. SRI teria ajudado? Não: o serviço montava um arquivo *diferente para cada navegador*, então não havia uma impressão digital para escrever. Quando o arquivo muda sozinho, a defesa é hospedar a própria cópia ou tirar.

**Onde confunde:** "baixei, conferi o hash que estava na página de download, está íntegro". Se o atacante trocou o arquivo no site, trocou o hash ao lado. O hash pega arquivo corrompido; quem prova a autoria é a **assinatura**, feita com uma chave que não mora naquele site. E "está assinado" não quer dizer "é atual": um estado antigo, com selo válido, pode ser devolvido de novo. Ponha validade dentro do que é selado.

**Se ele travar:** o lacre do remédio. Ele não diz se o remédio é bom. Diz que ninguém abriu depois que saiu da fábrica.

**Para ir mais fundo:** `curl ... | bash` executa sem conferir nada; baixe, leia e só então rode. O pacote npm é o maior "código de outra pessoa" do seu projeto, e tem aula própria (8.3).

### patch

**Comece por:** a pergunta de aplicação do marco. Sexta, 21h. Aviso com nota 10 no framework. Quatro sites de clientes no ar. Deixe ele montar a lista antes de mostrar a sua.

**A ideia:** nesse dia o furo não é seu, e o prazo também não. No React2Shell, a exploração começou *horas* depois da divulgação. Quem sai na frente não é quem programa melhor: é quem já sabe o que tem no ar e já fez isso com calma uma vez. O roteiro tem cinco perguntas, nesta ordem.

**Mostre:**

```
1. Estou exposto?      quais sites usam, em que versão, EM PRODUÇÃO
                       (no console do navegador, num app Next.js: next.version)
2. Estanca             atualizar para a versão corrigida que o aviso indica, a mais
                       próxima da sua (15.4.7 → 15.4.8); um deploy por site,
                       começando pelo que mais dói perder
3. Chegou mesmo?       abrir cada site e ler a versão de novo; e os previews e deploys antigos?
4. Entraram antes?     ficou exposto depois da divulgação? então trate como invadido:
                       trocar todas as chaves do servidor e olhar os logs
5. Acabou?             ninguém sabe ainda: assinar o aviso e repetir na próxima correção
```

No passo 2, a sua linha pode não aparecer no aviso. Isso não quer dizer que você está a salvo: ela pode ter saído do suporte, e aí a correção, em geral, não vem. Suba para a linha que recebeu correção.

Os passos 3, 4 e 5 são os que se pulam. O passo 3, porque o `package.json` diz a versão que você *pediu*, não a que está rodando. O 4, porque corrigir a porta não tira quem já entrou: o próprio Next.js recomendou trocar todos os segredos de quem estava no ar sem correção a partir de 4 de dezembro. O 5, porque foi o que aconteceu no caso real.

**Onde confunde:** "a Vercel já bloqueou, posso deixar para segunda". Os provedores puseram regras temporárias, e o React escreveu com todas as letras que não se dependa delas. Regra de bloqueio reconhece as formas conhecidas do ataque; a correção tira a falha. Compra horas, não o fim de semana.

**Se ele travar:** o recall de um carro. A montadora avisou do freio. Você não quer só saber que existe recall: quer saber quais dos seus quatro carros são, levar um por um, e conferir que a peça foi trocada. E, se um deles bateu antes do aviso, olhar o que aconteceu.

**Para ir mais fundo:** sinal de prioridade: o catálogo KEV, da CISA, lista o que *já* está sendo explorado. Para o aviso chegar até você, siga o feed de segurança do framework e ligue o alerta de dependências do repositório (8.3). Que linhas ainda recebem correção está em https://nextjs.org/support-policy: em dezembro de 2026, só a 16 e a 15, e a 15 até 31/01/2027. Por isso o lançamento de novembro de 2026 corrigiu apenas 16.4.5 e 15.5.29. Em 2026 o Next.js passou a marcar data para lançamentos de segurança: em 01/12/2026 avisou que no dia 15 sairiam correções para oito falhas altas, uma média e uma baixa. Se ele tem Next.js no ar, confira com ele se os sites já estão na versão que saiu ali. Se não dá para atualizar na hora, tirar o site do ar por algumas horas também é resposta.

## Marcos

`node .claude/scripts/trilha.js milestone 6.5 <id>`:

- `deserializar`: ele separa formato de dados de formato de objetos e explica gadget sem dizer "o atacante manda código". *Conceito:* um app Python guarda a sessão em pickle, em base64, num cookie assinado com HMAC; um colega propõe tirar a assinatura porque "o pickle só guarda dados". O que muda? (Sem a assinatura, qualquer visitante escreve o cookie e executa código no servidor. E o bom mesmo é trocar por JSON, porque hoje basta a chave vazar.) Caça quem acha que deserializar é só ler e que o perigo é o conteúdo, não o formato.
- `prototype-pollution`: ele mostra como `__proto__` e `constructor.prototype` chegam ao protótipo pelo merge e por que o efeito é do processo inteiro. *Previsão, antes:* o merge recebe `{"__proto__": {"isAdmin": true}}` nas preferências de um usuário; o que acontece com os outros usuários que nunca mandaram nada? Caça quem acha que o dano fica no objeto daquele usuário.
- `rsc`: ele conta o React2Shell pelo mecanismo (bytes da requisição viram objetos no servidor, antes do código dele) e sabe que app sem Server Function declarada também estava exposto.
- `integridade`: ele aplica "confiro antes de usar" a SRI, estado no cliente e atualização, e sabe quando SRI não serve.
- `patch`: ele tem o roteiro do dia do CVE crítico. *Aplicação:* sai um aviso CVSS 10 do framework numa sexta à noite e você tem quatro sites de cliente no ar com ele; o que faz, em que ordem, e como sabe que terminou? Caça quem confia na mitigação do provedor ou considera encerrado no primeiro patch.

## Caso real

React2Shell, dezembro de 2025. Conte como linha do tempo, depois do marco `rsc` ou dentro do `patch`.

```
29/11   Lachlan Davidson relata a falha ao programa de recompensas da Meta
03/12   correção e divulgação juntas: CVE-2025-55182, CVSS 10.0
        React 19.0.1, 19.1.2 e 19.2.1 (pacotes react-server-dom-*, que o Next.js embute)
03/12   horas depois, a AWS já vê tentativas de grupos ligados ao Estado chinês
05/12   a CISA põe o CVE no catálogo do que está sendo explorado
11/12   três CVEs novos, achados por quem tentava furar a correção:
        dois de negação de serviço e um que expunha código-fonte
26/01   a correção da negação de serviço estava incompleta: mais uma rodada
```

O primeiro patch fechou mesmo a execução de código. Mas quem atualizou no dia 3 e deu o assunto por encerrado continuava exposto a ter o site derrubado no dia 11, e de novo em janeiro. E quem estava no Next.js 13.3 ou mais novo, ou no 14, fora do primeiro aviso, entrou no segundo: a negação de serviço pegava essas versões, e a correção saiu na 14.2.35. O time do React avisou que isso é comum: uma falha crítica chama todo mundo para olhar as linhas vizinhas. A lição: patch não é um evento, é um processo, com inventário, prazo e conferência do que está em produção. A 15.1 volta ao caso pelo lado do time.

## Laboratório

**O que dá para fazer hoje.** Tudo, menos o opcional do fim: este laboratório não usa o Balcão, e o vulnerable-node já está no kit. Se ele não estiver de pé, na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node`. Os comandos `docker compose` dos passos 3 e 4 rodam na pasta `~/alvos/vulnerable-node`. Só o WebGoat não vem no kit; pode pular. Quem não montou a caixa testa o `merge` num arquivo, como diz o último parágrafo desta seção, ou faz o lab gratuito [Privilege escalation via server-side prototype pollution](https://portswigger.net/web-security/prototype-pollution/server-side/lab-privilege-escalation-via-server-side-prototype-pollution), da PortSwigger, nível Practitioner (o médio).

Ele traz para a sala: os status antes e depois da correção e o diff do `merge.js`. O laboratório é opcional e não segura a aula.

Na oficina, contra o vulnerable-node que subiu na 6.1 (mesmo commit, rede interna). Uns 40 minutos. Nada daqui roda fora da caixa. Os comandos supõem `OFICINA_IP` definido, como na 0.2.

1. **Linha de base.** Peça um produto que não existe desse jeito e anote o status. *Esperado:* `500`, um erro do banco que não traz status próprio.

   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' http://$OFICINA_IP:8888/products/abc
   ```

2. **Polua.** Entre como `alice` e mande o JSON às preferências. Antes de repetir o passo 1, preveja o número.

   ```bash
   curl -s -c cookies.txt http://$OFICINA_IP:8888/login/auth -d 'username=alice' -d 'password=alice123'
   curl -s -b cookies.txt http://$OFICINA_IP:8888/preferences \
     -H 'Content-Type: application/json' -d '{"__proto__":{"status":510}}'
   ```

   *Esperado:* a resposta diz `{"ok":true,"prefs":{}}`, como se nada tivesse entrado, e o passo 1 agora dá `510`, inclusive sem cookie nenhum. Ache de onde veio o número no tratador de erro do `server.js` (a expressão é `err.status || 500`). *Se continuar 500:* o login falhou; veja se o `cookies.txt` tem o `nodebazaar.sid`.
3. **Reinicie.** `docker compose restart web` e repita o passo 1. *Esperado:* `500`. A poluição morava na memória do processo, não no banco.
4. **Corrija** o `model/merge.js`: chaves perigosas recusadas em todo nível, ou preferências validadas por schema com lista fixa de chaves. Reconstrua: `docker compose build web && docker compose up -d web`.
5. **Ataque de novo,** com os três payloads: o do passo 2, `{"constructor":{"prototype":{"status":510}}}` e `{"tema":{"__proto__":{"status":510}}}`. Faça o login outra vez antes: a sessão também vivia na memória e morreu com o reinício. *Esperado:* o passo 1 dá `500` depois de cada um. *Se algum der 510:* corrija e reinicie antes de testar o próximo, porque a poluição fica na memória e contamina os seguintes. Se for só o terceiro, a sua correção olha apenas o primeiro nível.

Ele traz: os status antes e depois, o diff e a explicação. Passa se o 510 aparece antes; depois da correção, os três payloads deixam o status como na linha de base; e ele explica por que trocar só o objeto de cima por `Object.create(null)` não fecha o terceiro. O roteiro original do lab diz que fecha; ele vai ver que não.

Sem o vulnerable-node à mão, o `merge` do segundo marco roda num arquivo `.js` com `node`, e os três payloads dão para testar ali mesmo. Opcional: a lição de deserialização insegura do WebGoat, em contêiner na mesma rede interna.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Formato que reconstrói objetos deixa quem escreveu os bytes escolher que código roda. Entrada de fora entra por JSON com schema.
- `__proto__` num merge escreve no pai de todos os objetos: um usuário manda, todos são afetados, até o processo reiniciar.
- O React2Shell rodou antes da minha primeira linha; nenhuma validação minha defendia, só a atualização.
- O que sai da minha mão e volta, eu selo ou não mando. Arquivo fixo de fora leva SRI; arquivo que muda sozinho, eu hospedo ou tiro.
- No dia do CVE eu começo por esta lista: ___ (os sites que tenho no ar, com a versão de cada um).

Onde isso entra: ele procura no projeto por merge feito à mão, `pickle`, `yaml.load` e estado em cookie ou campo escondido; e escreve hoje, sem pressa, a lista do último item.

Próxima: 6.6, Misconfiguração e o que o app publica sem querer. Gancho: hoje alguém precisou achar uma falha rara; amanhã o atacante só pede um arquivo pelo nome, e o seu servidor entrega.
