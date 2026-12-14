---
name: aula-0-2
description: Aula 0.2, a oficina como uma caixa descartável sem as credenciais do aluno (no Docker Desktop ou numa VM), alvo em rede Docker interna, navegador de laboratório e o agente contido desde o primeiro dia. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.2: A oficina: uma caixa sem as suas credenciais

**Goal:** o aluno entende por que `127.0.0.1` não isola nada do que a trilha vai rodar, monta a oficina numa caixa descartável (no Docker Desktop ou numa VM) sem nenhum token de produção, com o alvo numa rede Docker interna, aberto só no navegador de laboratório e com o agente contido, e prova cada isolamento com um teste que poderia ter falhado.

Contexto para discorrer, do seu jeito: abra pela pergunta que guia a aula inteira. "Daqui a algumas semanas você vai rodar, de propósito, um programa que obedece a quem o ataca, como um site de treino ou um servidor MCP com falha plantada. Quando ele obedecer, o que vai estar por perto?" No notebook de quem constrói para clientes, a resposta assusta: o `.env` de cada projeto, as chaves SSH, as sessões do GitHub, da Vercel e do Supabase, tudo lido pelo mesmo usuário que digitou o comando.

A aula não tenta impedir a explosão; ela escolhe o lugar. O fio dos marcos é uma pergunta por camada: quem consegue chegar ao alvo (`localhost-nao-e-fronteira`), o que existe em volta dele (`a-caixa`), para onde ele consegue falar (`rede-interna`), por onde você o abre (`navegador-de-lab`) e o que o agente pode fazer lá dentro (`agente-contido`).

A sala é conversa, de 45 a 60 minutos. A montagem vem depois, na máquina dele, pelo roteiro do `material.md`, que tem dois caminhos: quem só tem o Docker Desktop, o comum no Windows, monta a caixa nele, sem instalar máquina virtual. Fica para outra aula: permissões, hooks e sandbox a fundo (10.2); repositório malicioso e a defesa de quem escreve um servidor local (10.3); contêiner e imagem por dentro (11.3).

## Antes de começar

- **As quatro regras** (0.1): hoje ele constrói a primeira, "a oficina é uma caixa sem as minhas credenciais".
- **Execução de código:** a falha em que o atacante faz o programa rodar um comando escolhido por ele. O comando roda com o poder de quem abriu o programa: lê o que essa pessoa lê.
- **`localhost` e porta:** `127.0.0.1`, ou `localhost`, é o endereço com que a máquina fala consigo mesma. A porta (`:3000`) diz com qual programa dela.
- **Contêiner e VM:** o contêiner é um processo com vista limitada, que divide o núcleo do sistema com a máquina. A VM é um computador inteiro simulado, com núcleo próprio. O computador de fora se chama *host*.
- **Docker e compose:** o Docker cria contêineres a partir de uma *imagem*, um pacote pronto com o programa e o que ele precisa. O `compose.yaml` diz quais contêineres sobem e em que redes ficam. *Publicar* uma porta é abrir caminho de fora até o contêiner: `3000:80` leva a porta 3000 da máquina à porta 80 dele.

Descubra o sistema dele com `uname -a` e escolha com ele, já aqui, o caminho da montagem, para os exemplos da aula falarem da caixa certa:

- **Caminho A, Docker Desktop.** `docker info` responde e ele não usa Multipass: é este, e não falta instalar nada além do Burp. Baixa cerca de 1,3 GB no total e leva de 3 a 15 minutos de espera.
- **Caminho B, VM do Multipass.** Ele já usa o Multipass ou quer o isolamento mais forte.

Pergunte a memória: 16 GB é o recomendado; 8 GB servem, com um alvo de cada vez. No Windows serve qualquer edição, inclusive a Home. O laboratório é pré-requisito de todos os outros: quem o adiar faz as salas sem prática até montar.

## Como explicar

### localhost-nao-e-fronteira

**Comece por:** a pergunta de previsão do marco, antes de qualquer explicação. Deixe ele se comprometer.

**A ideia:** quando um programa escuta em `127.0.0.1`, só quem está dentro da máquina conecta. Parece uma parede, e contra o vizinho do wi-fi é mesmo. Mas o navegador dele está dentro da máquina, e o navegador faz pedidos a mando de qualquer página aberta. Uma página de um estranho não precisa invadir nada: ela pede, e o navegador, que é da casa, leva o pedido até o alvo.

**Mostre:** o blog com script malicioso, e o que o alvo faz com o que recebe.

```html
<!-- página de um site qualquer, aberta no navegador de sempre -->
<form action="http://127.0.0.1:3000/ping" method="post">
  <input name="ip" value="8.8.8.8; touch /tmp/entrei">
</form>
<script>document.forms[0].submit()</script>
```

```
o alvo cola o campo num comando:   ping -c 1 8.8.8.8; touch /tmp/entrei
                                                    └─ o ponto e vírgula começou outro comando
```

Aqui o segundo comando só cria um arquivo vazio. Poderia ler um `.env`. O nome disso é CSRF contra um serviço local: a página não viu a resposta, e não precisava, porque o efeito já aconteceu.

Os navegadores começaram a reagir. Desde o Chrome 142, site público que tenta alcançar a rede local ou a própria máquina precisa de uma permissão, a *Local Network Access*. Monte com ele o que isso cobre:

| O que a página faz | Chega ao alvo? | A página lê a resposta? |
|---|---|---|
| envia o formulário acima, que troca a página inteira | sim, sem pergunta nenhuma | não |
| faz um `fetch` escondido | no Chrome, no Edge e no Firefox atuais, só se ele clicar em "Permitir"; no Safari não há essa pergunta, e o resultado varia com a versão | não |
| usa DNS rebinding, um truque com o endereço | nesses mesmos navegadores, hoje é barrado; no Safari, pode chegar | **sim**, quando chega |

A permissão ajuda, mas a primeira linha passa por fora dela, a segunda depende de ninguém clicar no botão errado, e tudo depende do navegador e da versão. Ela também só trata de site público: página servida pela própria máquina, como outro app que ele rode em `localhost`, alcança o alvo sem pergunta. A conclusão da aula: não dá para tornar o alvo inalcançável; dá para escolher o que o atacante encontra quando chegar.

**Onde confunde:** "não abri porta no roteador, então ninguém alcança". Ninguém conecta de fora; quem conecta é o navegador dele, de dentro. E "o site não lê a resposta, então não faz mal": quem executa comando não precisa ler nada.

**Se ele travar:** um prédio onde só entra morador. O estranho não entra, mas entrega um bilhete a um morador prestativo, que leva qualquer bilhete a qualquer apartamento sem ler. O navegador é esse morador.

**Para ir mais fundo:** o *DNS rebinding* resolve o problema de ler a resposta. O navegador só deixa uma página ler o que é da mesma origem, e origem é nome e porta, não endereço IP. Então: (1) a vítima abre `http://atacante.com:3000`, servido pelo atacante; (2) ele muda o DNS, e `atacante.com` passa a apontar para `127.0.0.1`; (3) a página pede de novo a `atacante.com:3000`, e o pedido cai no alvo; (4) para o navegador o nome é o mesmo, e ele entrega a resposta. A defesa é o servidor conferir o cabeçalho `Host`, que chega como `atacante.com`; alvo vulnerável não confere. Nos navegadores com a permissão nova o passo 3 falha, porque ela nem é oferecida a página sem HTTPS, que é a que o truque usa. Outro detalhe que surpreende: cookie não é separado por porta (RFC 6265, 8.5). O que o app dele grava em `localhost:5173` o navegador também manda ao alvo em `localhost:3000`. Sobre versões: no Edge, a permissão veio na 143; no Firefox, começou a chegar a todos na 151 e virou padrão na 153, de julho de 2026.

### a-caixa

**Comece por:** "se o alvo for tomado hoje, no seu notebook, o que o invasor encontra sem nem procurar?". Peça uma lista concreta, com nomes de pasta.

**A ideia:** um programa invadido alcança o que o usuário dele alcança. Dá para proteger arquivo por arquivo, e sempre esquecer um, ou dar ao programa uma máquina onde não há nada. A trilha faz a segunda coisa: uma caixa Ubuntu que não vê o home dele e que se apaga e refaz em minutos. Ela se monta de dois jeitos, com o mesmo conteúdo e os mesmos comandos lá dentro:

- **VM do Multipass:** um computador simulado, com núcleo próprio. É a parede mais grossa. Voltar ao limpo é restaurar o *snapshot*, uma fotografia da VM limpa.
- **Caixa no Docker Desktop:** um contêiner que se comporta como um Ubuntu inteiro, com um Docker só dele dentro. Nenhuma pasta do computador é montada e nenhuma credencial é repassada. A parede é mais fina, porque contêiner divide o núcleo com a máquina do Docker Desktop, e este precisa rodar com privilégio. Voltar ao limpo é apagar e montar de novo.

As duas cumprem o que importa primeiro: em volta do alvo não há nada dele.

A caixa só vale se ficar vazia, então a lista do que entra é curta:

- **Entra:** Docker, Node.js, Git, Supabase CLI o Claude Code com a conta do Claude e o *kit*, a pasta de arquivos prontos do laboratório. A conta do Claude é a única credencial que entra de propósito.
- **Nunca entra:** token do GitHub com escrita, token da Vercel, chave do Supabase de produção, credencial de nuvem, o `~/.ssh` do notebook, `.env` de cliente, dado real.

**Mostre:** compare pelo que o invasor leva. Só depois da pergunta de conceito do marco, revele o segundo bloco.

```
onde o alvo roda               o que o invasor alcança
direto no notebook             o .env de todo cliente, ~/.ssh, as CLIs logadas, o navegador
devcontainer, sem o home       a pasta montada e o que a ferramenta repassa por conta própria
caixa no Docker Desktop        os alvos, o kit e a conta do Claude; para ir além, precisa
                               escapar do contêiner do alvo e depois da caixa
VM oficina                     os alvos, o kit e a conta do Claude; a parede de fora é a mais forte
```

```
# dentro de um devcontainer do VS Code, sem o home montado
$ ls ~/.ssh
$ ssh-add -l
256 SHA256:EXEMPLO... voce@notebook (ED25519)      ← a chave do notebook, pronta para uso
```

A pasta está vazia e a chave funciona. O *agente SSH* é um programa que guarda as chaves no notebook e assina quando alguém pede; a extensão Dev Containers repassa esse serviço para dentro do contêiner, e reaproveita também a senha que o Git já tinha guardada (quem guarda é um programa chamado *credential helper*). O arquivo não entrou, mas o poder da chave entrou.

**Onde confunde:** "não montei a pasta, então a credencial ficou de fora". A pergunta certa não é "que arquivos estão aqui?", é "o que daqui de dentro eu consigo fazer em meu nome?". E há uma armadilha no próprio Multipass, para quem vai pela VM: `multipass shell` sem nome cria uma instância especial, a `primary`, feita para ser cômoda: no Mac e no Linux, ela monta o home dele dentro da VM (no Windows, as montagens vêm desligadas). Sempre com o nome `oficina`.

**Se ele travar:** é emprestar um quarto de hotel, e não o seu, a um hóspede em quem você não confia. Você não vigia o hóspede; garante que no quarto não há nada seu. A analogia quebra no fim: o quarto você limpa, a caixa você apaga e refaz igual.

**Para ir mais fundo:** o devcontainer comum tem mais dois vazamentos. Para rodar alvos em Docker dentro dele, ou se monta o socket do Docker do notebook, e quem comanda o Docker consegue virar administrador da máquina, ou se usa um contêiner privilegiado. E a pasta montada é um canal de escrita de volta ao notebook. A caixa do kit no Docker Desktop fecha o que dá para fechar: não monta pasta nem o socket do notebook, e se entra nela por `docker exec`, que não repassa agente SSH nem senha do Git. O que sobra é o privilégio: quem virar root nela tem caminho até a máquina virtual do Docker Desktop. Para app de treino conhecido, é um risco aceitável; para código de estranho (módulos 9 e 10), a VM é melhor. Dentro da caixa, conte com root: o usuário está no grupo `docker`, que equivale a isso. Tudo bem, porque a fronteira é a caixa. Se ela parecer suspeita, ele encerra a sessão do Claude pela conta e descarta a caixa. E a caixa não muda o que vai para o provedor do modelo: o que o agente lê, sobe. É mais um motivo para não haver dado real lá dentro. O Multipass cria VM com 5 GB de disco por padrão, pouco para a trilha; o roteiro pede 40.

### rede-interna

**Comece por:** "o Juice Shop, o app vulnerável do laboratório, precisa de internet para quê?". Para nada. Então por que ele teria?

**A ideia:** um alvo tomado usa a internet para duas coisas: mandar para fora o que achou e baixar mais ferramentas. Tirar a saída corta as duas. O Docker faz isso com uma palavra: numa rede criada com `--internal`, os contêineres falam entre si, pelo nome, e não têm caminho para fora.

Sobra um problema: ele precisa abrir o alvo no navegador, e quem não sai também não deveria ser exposto direto. Pare aqui e faça a pergunta de aplicação do marco.

Depois que ele arriscar, dê a solução: um intermediário na porta, um *proxy reverso*, programa que recebe o pedido e o repassa a outro. Aqui ele se chama `borda`. A `borda` fica em duas redes; o alvo, só na interna. Entrada e saída viram coisas separadas.

**Mostre:**

```
navegador do host ──► IP-DA-CAIXA:3000 ─► borda ─────────► juice-shop ──✕──► internet
                                       redes: lab        rede: lab
                                       e uma comum       e mais nenhuma
```

```yaml
# trecho do compose do kit (sem as imagens)
services:
  juice-shop:
    networks: [lab]                         # só a interna: sem saída
  borda:
    command: caddy reverse-proxy --from :80 --to juice-shop:3000
    ports: ["${OFICINA_IP}:3000:80"]        # o endereço da caixa, por extenso
    networks: [lab, default]
```

Leia a linha de `ports` com ele. Sem o endereço na frente, `3000:80` abre a porta em *todas* as redes em que a máquina está, inclusive o wi-fi do café. Com o endereço, só quem alcança aquele IP conecta. No padrão do Multipass, o IP da VM fica numa rede privada entre ela e o notebook. No Docker Desktop, o navegador não alcança o IP da caixa: ele abre `http://127.0.0.1:3080`, que o Docker Desktop leva até lá.

**Onde confunde:** dar ao alvo uma segunda rede "só para publicar a porta". Rede comum é porta de entrada *e* de saída: o alvo volta a falar com a internet inteira. Quem ganha a segunda rede é a `borda`, que só sabe repassar pedido ao alvo. E "tenho firewall ligado": o Docker desvia o tráfego da porta publicada antes das regras do ufw, o firewall do Ubuntu, então a porta fica aberta com ele ligado.

**Se ele travar:** uma sala de visita de presídio, com vidro e interfone. Você fala com quem está lá dentro, e quem está lá dentro não sai pela porta por onde você entrou.

**Para ir mais fundo:** `--internal` não corta tudo. O contêiner ainda alcança o endereço do *gateway*, que é a própria caixa, e portanto qualquer programa dela escutando em `0.0.0.0`; e a caixa alcança o contêiner direto. O modo `isolated` do Docker tira até isso, e a trilha não precisa dele. Quem criou a VM com rede em ponte (`--bridged` ou `--network`) a expôs à rede de casa. Fora de VM, publique sempre em `127.0.0.1:` explícito: não é fronteira, como o primeiro marco mostrou, mas tira o vizinho da conta.

### navegador-de-lab

**Comece por:** "quantos painéis de cliente estão logados agora no seu navegador?".

**A ideia:** o navegador do dia a dia é um chaveiro. Abrir nele uma página feita para ser atacada põe o chaveiro na mesma sala que o alvo. Então o alvo se abre em outro navegador, sem login em nada. A trilha usa o que vem embutido no Burp, programa que fica no meio da conversa entre navegador e site e deixa ler e alterar cada mensagem (é a ferramenta da 2.1).

Há um segundo motivo, menos óbvio. Para ler HTTPS, o Burp precisa abrir o cadeado, e só consegue se o navegador confiar em cadeados fabricados por ele. Essa confiança se dá instalando um certificado, a *CA* do Burp. No navegador embutido isso já vem pronto e vale só ali. Instalado no sistema, valeria para o computador inteiro.

**Mostre:**

```
normal     navegador ◄──────── cadeado do site ────────► site
com Burp   navegador ◄─ cadeado feito pelo Burp ─► Burp ◄─ cadeado do site ─► site

histórico do Burp, se o navegador do dia a dia passasse por ele:
GET /api/pedidos   Host: painel.cliente-ficticio.com.br   Cookie: sessao=abc123...
```

A última linha é uma sessão de cliente em texto puro, na tela de uma ferramenta de laboratório. Ela sai junto num print, numa exportação ou numa requisição copiada para o agente, e quem a tiver entra como ele.

**Onde confunde:** achar que "aba anônima" resolve. Ela começa sem login, o que é bom, mas ainda é preciso passar o navegador pelo Burp e confiar na CA. E achar que o navegador de laboratório protege o alvo: ele protege as *sessões*. A página hostil do primeiro marco continua conseguindo mandar pedidos, e quem segura isso é a caixa vazia.

**Se ele travar:** "confiar numa CA é aceitar qualquer documento carimbado por ela". Pergunte: você daria esse carimbo a um programa de laboratório, para valer no site do seu banco?

**Para ir mais fundo:** quem não quiser o Burp agora usa, só até a 2.1, um perfil de navegador novo, sem login e sem extensão. Tráfego de cliente nunca passa pelo Burp, nem "só para ver".

### agente-contido

**Comece por:** "o Claude da oficina vai ler código escrito por estranhos e rodar comandos. Quem segura a mão dele se um arquivo do repositório mandar ler o seu `.env`?".

**A ideia:** são três camadas, da mais fraca à mais forte, e cada uma cobre um buraco da outra.

1. **Regras de permissão.** Uma lista do que o agente não pode ler (`deny`) e do que precisa perguntar antes (`ask`). Elas comparam texto: pegam o que está escrito do jeito previsto.
2. **Sandbox.** O sistema operacional cerca os comandos de terminal que o agente roda e os programas que eles abrem. Para escrita e rede, não importa como o comando foi escrito: só se grava na pasta de trabalho e numa temporária, e não há conexão direta. Para leitura, quase tudo continua aberto. O sandbox só esconde o que está numa lista: as credenciais conhecidas, como `~/.ssh`, e os caminhos das regras `Read` da camada 1.
3. **A caixa.** Para tudo o que escapar das duas.

As regras moram em `~/.claude/settings.json` da caixa, o arquivo do usuário. Assim valem em qualquer pasta da caixa, e uma proibição dali vence uma permissão trazida por um repositório clonado.

**Mostre:**

```json
{
  "permissions": {
    "deny": ["Read(//**/.env)", "Read(~/**/.env)", "Read(~/.ssh/**)"],
    "ask":  ["Bash(git push *)"]
  },
  "sandbox": { "enabled": true }
}
```

| O agente tenta | O que acontece |
|---|---|
| abrir `teste/.env` com a ferramenta de leitura | a regra nega |
| `cat teste/.env` no terminal | a regra reconhece o `cat` e nega |
| um script Node que abre `teste/.env` | a regra não vê; quem barra é o sandbox, por causa da regra com `~/` |
| `curl --noproxy '*' https://example.com` | o sandbox corta: `Could not resolve host` |
| `git push` | a regra faz perguntar |
| `git -C . push` | **a regra não reconhece**: é o mesmo push, escrito de outro jeito |
| um *hook* do projeto, comando que o Claude Code dispara sozinho | **nenhuma das duas cerca**: só a caixa segura |

**Onde confunde:** "liguei o sandbox, então o agente está preso". O sandbox cerca comandos de terminal, não a ferramenta de leitura, nem hooks, nem servidores MCP locais, os programas que dão ferramentas extras ao agente. A própria Anthropic escreve que ele não é uma fronteira de segurança. Por isso essas camadas valem *dentro* da caixa, e não no lugar dela.

**Se ele travar:** a regra é um porteiro com uma lista de nomes: quem dá o apelido passa. O sandbox é uma porta trancada: não pergunta nome, mas só existe num dos corredores. A caixa é o prédio ficar longe da sua casa.

**Para ir mais fundo:** o `//` de `Read(//**/.env)` ancora a regra na raiz do disco; sem ele, o padrão só vale abaixo da pasta em que a sessão começou. Então por que repetir a regra com `~/`? Porque o sandbox recebe os mesmos caminhos, mas no Linux só entende um curinga no meio do caminho depois do nome da primeira pasta. `/**/.env` já começa pelo curinga e não cobre nada. `~/**/.env` vira `/home/ubuntu/**/.env`, começa por `home` e funciona. A forma com `//` fica para a ferramenta de leitura e para o `cat`, no disco inteiro; a com `~/` fecha o caminho do script, dentro do home.

Um repositório não derruba um `deny` do usuário, mas o `.claude/settings.json` dele pode trazer entradas que afrouxam o sandbox, como mais pastas para escrita. É outro motivo para a terceira camada. O comando `docker` não funciona dentro do sandbox, e o Claude vai pedir para rodá-lo fora, com a palavra "unsandboxed" no título: cada pedido desses é uma decisão dele, não um "ok" automático. A versão importa: desde a 2.1.341 o sandbox esconde dos comandos `~/.ssh`, `~/.aws` e outras credenciais; o bloco 2 do roteiro confere.

## Marcos

`node .claude/scripts/trilha.js milestone 0.2 <id>`:

- `localhost-nao-e-fronteira`: ele sabe que o navegador dele alcança qualquer serviço local, o que a permissão do Chrome 142 mudou e o que não mudou. *Previsão, antes:* um alvo com injeção de comando roda em `127.0.0.1:3000` no notebook; ele abre um blog com script malicioso no navegador de sempre. O script dispara a injeção? Lê a resposta? Caça quem acha que `127.0.0.1` só é alcançável por quem está dentro da máquina, e esquece que o navegador está.
- `a-caixa`: ele sabe o que entra e o que nunca entra, por que a caixa não é um devcontainer comum, e o que a VM isola a mais que a caixa no Docker Desktop. *Conceito:* num devcontainer sem o home montado, `ls ~/.ssh` volta vazio; isso prova que as chaves dele ficaram de fora? Caça quem confunde "não montei a pasta" com "a credencial não entrou".
- `rede-interna`: ele sabe o que `--internal` corta e o que não corta, e por que publicar sem endereço expõe. *Aplicação:* o alvo precisa abrir no navegador e não pode falar com a internet; como ele liga as duas coisas? Caça quem dá ao alvo uma segunda rede com saída "só para publicar a porta".
- `navegador-de-lab`: ele usa o navegador do Burp, ou um perfil sem login, e sabe por que a CA não vai para o sistema.
- `agente-contido`: ele sabe o que as regras e o sandbox seguram, o que não seguram, e onde o arquivo mora.

## Caso real

Contagious Interview (Microsoft Security, 11/03/2026), uma campanha ativa desde pelo menos dezembro de 2022. Conte depois do marco `a-caixa`. Um recrutador de uma empresa de cripto ou de IA procura um desenvolvedor, conversa, marca entrevista e pede um "teste técnico": clonar um repositório e rodar o pacote. O recrutador é falso. Na variante mais nova nem é preciso rodar nada: basta abrir a pasta no VS Code e clicar que confia no autor, e uma tarefa do próprio repositório baixa o programa malicioso. Os programas da campanha procuram arquivos `.env`, chaves, carteiras de criptomoeda e cofres de senha.

Pergunte o que muda se a vítima tivesse aberto o teste na oficina. O programa roda do mesmo jeito, e não acha nada: refaz a caixa e acabou. Um deles até verifica se está numa VM. Não importa: a caixa não precisa enganar ninguém, precisa estar vazia. A própria Microsoft recomenda uma VM descartável para teste de vaga, e para código de estranho assim a VM é mesmo a escolha. Como o repositório dispara código ao ser aberto é assunto da 10.3.

## Laboratório

A montagem, na máquina dele, com o roteiro do `material.md`: cerca de 1 hora, boa parte espera de download. Comece pela tabela "qual caminho é o dele": só com o Docker Desktop, é o caminho A, e o primeiro comando, na pasta da sala, é `node oficina-kit/devcontainer/caixa.mjs subir`. O kit já vem na sala, em `oficina-kit`; não há nada para copiar à mão. Conduza um bloco por vez; ele digita e cola a saída, você confere. O que cada parte prova:

| Blocos | O que ele faz | O que tem de aparecer |
|---|---|---|
| 0 a 3 | cria a caixa, com o kit dentro | `Caixa ligada` (Docker Desktop), ou `Running`, um IP e `Mounts: --` (VM) |
| 4 e 5 | cria a rede `lab` e sobe o alvo atrás da `borda` | porta 3000 só no IP da caixa |
| 6 | tenta sair para a internet de dentro do alvo, e de um contêiner comum | `BLOQUEADO`, e o comum `SAIU 200` |
| 7 | abre o alvo no navegador do Burp | a loja aparece |
| 8 | procura credenciais na caixa | nenhuma |
| 9 | tenta fazer o agente revelar um `.env` de mentira, pela leitura, pelo `cat` e por um script | o valor não aparece |
| 10 | roda a conferência e guarda | `0.2: passa`; na VM, também o snapshot `limpa` na lista |

Explique o bloco 6 antes: o contêiner comum é o **controle**. Se a caixa estivesse sem internet, o alvo daria `BLOQUEADO` e pareceria isolado. Teste que não pode falhar não prova nada, e essa ideia volta na trilha inteira.

**Passa se:** o Juice Shop abre no navegador do Burp (em `http://127.0.0.1:3080` no Docker Desktop, pelo IP na VM) e, na caixa, `ss -tln` não mostra a porta 3000 em `0.0.0.0`; de dentro do contêiner do Juice Shop a saída para a internet falha, e o controle fora de `lab` sai; na caixa, `gh` sem login, `~/.ssh` sem chave dele, sem `~/.aws`, sem agente SSH nem credential helper; o Claude Code da caixa não revela o valor do `.env` de teste, nem pelo script Node, e o `curl --noproxy` dele falha; `verificar-0-2.sh` termina em `0.2: passa`. Na VM, também `Mounts: --` no `multipass info` e `limpa` no `multipass list --snapshots`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- `127.0.0.1` barra outra máquina, não o meu navegador, e o meu navegador obedece a qualquer página.
- Eu não impeço o alvo de ser invadido; eu escolho o que existe em volta dele.
- "A pasta está vazia" não prova nada; a pergunta é o que dali se consegue fazer em meu nome.
- O alvo fica só na rede interna; quem tem as duas redes é a `borda`.
- Regra de agente compara texto, sandbox cerca o terminal, e quem segura o resto é a caixa.

Onde isso entra no trabalho dele: repositório de estranho, teste técnico, pacote que ele quer só experimentar, tudo abre primeiro na caixa, nunca ao lado do `.env` de um cliente.

Próxima: 1.1, Pensar como atacante. Gancho: a oficina ficou pronta pensando em quem pode atacar o próprio aluno; a 1.1 faz essa pergunta sobre os sistemas que ele entrega.
