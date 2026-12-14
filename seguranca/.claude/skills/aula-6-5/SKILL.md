---
name: aula-6-5
description: Aula 6.5, Integridade e deserialização. Por que transformar bytes de fora em objetos executa código (pickle, YAML, prototype pollution, React2Shell) e como conferir atualização, script de CDN e estado do cliente antes de confiar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.5: Integridade e deserialização

**Goal:** o aluno sabe separar formato que só descreve dados de formato que reconstrói objetos, explica por que o segundo executa código sem que ninguém injete código, polui o `Object.prototype` de um servidor Node local e corrige o merge em todos os níveis, trata script de CDN, atualização e estado devolvido pelo cliente como coisa a conferir, e tem um roteiro para o dia em que sai um CVE crítico do framework que ele usa.

Contexto para discorrer, do seu jeito: serializar é transformar objeto em bytes; deserializar é o caminho de volta. Há duas famílias de formato. JSON, CSV e protobuf só descrevem dados: texto, número, lista, mapa. `pickle` do Python, `ObjectInputStream` do Java, `unserialize` do PHP, o `BinaryFormatter` do .NET e YAML com tags descrevem **objetos de um tipo**: quem escreve os bytes escolhe que classe nasce e com que campos, e reconstruir chama código (`__reduce__` no pickle, `readObject` no Java, `__wakeup` e `__destruct` no PHP). O atacante não injeta código: encadeia *gadgets*, classes que já estão nas bibliotecas do servidor e cuja reconstrução, uma chamando a outra, termina num comando. Em 2015, uma biblioteca comum do Java, a Apache Commons Collections, bastou para isso em JBoss, WebLogic e Jenkins. Onde o público pisa: modelo baixado em `.pkl` (a 9.8 volta) e cache guardado com pickle, em que quem escreve no cache executa no servidor. No YAML, o PyYAML tem `safe_load`; o js-yaml, desde a versão 4, carrega seguro por padrão. JSON puro não executa nada, mas volta a ser perigoso quando o formato carrega o nome do tipo (o *default typing* do Jackson, o `TypeNameHandling` do Json.NET). A regra: entrada externa vira objeto só por formato de dados, validado por schema (zod) que diz a forma exata.

Prototype pollution é o jeito JavaScript da mesma doença. Todo objeto literal herda de `Object.prototype`, e ler uma propriedade ausente sobe a cadeia. `JSON.parse` cria `__proto__` como chave comum e não polui nada; quem polui é o código que copia chaves recursivamente (merge, `set(obj, "a.b.c", v)`, parser de query string), porque `alvo["__proto__"]` devolve o protótipo e o merge escreve nele. A variante `constructor.prototype` chega ao mesmo lugar. Depois disso, todo objeto do processo responde à propriedade plantada: `if (opcoes.isAdmin)`, um `status` de erro, um `shell` que o `child_process` lê das opções (a PortSwigger documenta o caminho até execução). No servidor o efeito é global e dura até o processo reiniciar, por isso se detecta sem destruir, mudando algo inofensivo como o status de uma resposta de erro. Correção: pular `__proto__`, `constructor` e `prototype` em todo nível; `Map` para chave dinâmica; schema `.strict()` com lista fixa de chaves; `Object.create(null)` só ajuda se for em todos os níveis, porque o merge cria filhos com protótipo normal. O lodash teve CVE disso em 2019 (`defaultsDeep`): não é bug de iniciante, é bug de biblioteca.

No Next.js, o protocolo dos Server Components serializa as chamadas às Server Functions e o servidor deserializa o que chega: foi aí o React2Shell (Caso real). Integridade (A08) é a mesma pergunta fora da deserialização: confiro antes de usar? Script de CDN sem SRI (`integrity` com hash, só serve para arquivo fixo e versionado); estado que o servidor manda ao cliente e recebe de volta sem MAC (3.1); atualização baixada sem assinatura. No polyfill.io, em 2024, o domínio mudou de dono e o script passou a redirecionar visitantes para golpes em mais de 100 mil sites; como o serviço montava um arquivo diferente para cada navegador, nem SRI cabia, e a defesa era hospedar a própria cópia.

Sala e oficina. A 3.1 (MAC e assinatura) e a 6.1 (vulnerable-node na oficina) já foram dadas: referencie. Fica para depois: dependências e lockfile (8.3), CI que publica artefato (8.6), modelo baixado como código (9.8), processo de patch do time (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 6.5 <id>`:

- `deserializar`: ele separa formato de dados de formato de objetos e explica gadget sem dizer "o atacante manda código". *Conceito:* um app Python guarda a sessão em pickle, em base64, num cookie assinado com HMAC; um colega propõe tirar a assinatura porque "o pickle só guarda dados". O que muda? Caça quem acha que deserializar é só ler e que o perigo é o conteúdo, não o formato.
- `prototype-pollution`: ele mostra como `__proto__` e `constructor.prototype` chegam ao protótipo pelo merge e por que o efeito é do processo inteiro. *Previsão, antes:* o merge recebe `{"__proto__": {"isAdmin": true}}` nas preferências de um usuário; o que acontece com os outros usuários que nunca mandaram nada? Caça quem acha que o dano fica no objeto daquele usuário.
- `rsc`: ele conta o React2Shell pelo mecanismo (bytes da requisição viram objetos no servidor) e sabe que app sem Server Function declarada também estava exposto.
- `integridade`: ele aplica "confiro antes de usar" a SRI, estado no cliente e atualização, e sabe quando SRI não serve.
- `patch`: ele tem o roteiro do dia do CVE crítico. *Aplicação:* sai um aviso CVSS 10 do framework numa sexta à noite e você tem quatro sites de cliente no ar com ele; o que faz, em que ordem, e como sabe que terminou? Caça quem confia na mitigação do provedor ou considera encerrado no primeiro patch.

## Caso real

React2Shell (dez. 2025): uma falha na decodificação do que chega às Server Functions dava execução remota sem login (CVE-2025-55182, CVSS 10.0), mesmo em app que não declarava nenhuma. Reportado em 29/11 por Lachlan Davidson pelo programa de recompensas da Meta, corrigido e divulgado em 03/12 nas versões 19.0.1, 19.1.2 e 19.2.1 dos pacotes `react-server-dom-*`, que o Next.js embute. A AWS viu grupos ligados ao Estado chinês explorando horas depois da divulgação, e a CISA pôs o CVE no catálogo de vulnerabilidades exploradas em 05/12. Em 11/12 vieram mais três CVEs (negação de serviço e exposição de código-fonte), achados por quem tentava furar o patch, e parte das correções intermediárias saiu incompleta: quem atualizou uma vez precisou atualizar de novo, e houve outra rodada em 26/01/2026. Os provedores aplicaram regras temporárias de bloqueio, e o próprio React avisou para não depender delas. A lição: patch não é um evento, é um processo com inventário, prazo e conferência da versão que está em produção. A 15.1 volta ao caso pelo lado do processo do time.

## Laboratório

Na oficina, contra o vulnerable-node que subiu na 6.1 (mesmo commit, rede interna). Nada daqui roda fora da caixa.

1. Linha de base: peça `/products/abc` e anote o status (`curl -s -o /dev/null -w '%{http_code}\n'`), um erro sem status próprio.
2. Entre como `alice` (senha `alice123`, guarde o cookie) e mande às preferências da conta, em JSON, `{"__proto__":{"status":510}}`. Repita o passo 1: o status mudou. Explique de onde veio o número lendo o tratador de erro do `server.js`.
3. `docker compose restart web` e repita o passo 1: voltou. Isso prova que a poluição é estado do processo, não do banco.
4. Leia o merge que as preferências usam e corrija: chaves perigosas recusadas em todo nível, ou preferências validadas por schema com lista fixa de chaves. Reconstrua a imagem.
5. Mande os três payloads: o do passo 2, `{"constructor":{"prototype":{"status":510}}}` e `{"tema":{"__proto__":{"status":510}}}`. Nenhum pode mudar o status.

Passa se: o 510 aparece antes; depois da correção, os três payloads deixam o status como na linha de base; e ele explica por que trocar só o objeto de cima por `Object.create(null)` não fecha o terceiro. Opcional: a lição de deserialização insegura do WebGoat, em contêiner na mesma rede interna.

Próxima: 6.6, Misconfiguração e o que o app publica sem querer.
