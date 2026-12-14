# Laboratório 2.4: alguém sai da empresa

Os acessos da Farol cresceram sozinhos: cada um criou o que precisava com a conta que tinha. Aqui eles são um arquivo, `acessos.json`, e um simulador. Você tira uma pessoa, vê o que para e o que continua aberto para ela, e redesenha até poder tirar qualquer uma.

De 30 a 40 minutos: 5 no desastre, 20 no redesenho, 15 nos arquivos. O Claude da oficina pode editar o JSON e o YAML; as previsões, quem são os donos e quantas aprovações são decisão sua.

Nada aqui toca uma conta de verdade. Rode tudo da pasta `oficina-codebase`.

## Parte 1: o desastre

1. Leia `labs/2.4/acessos.json`. **Antes de rodar, escreva:** se Caio sair hoje, o que para? O que ele ainda consegue abrir na semana que vem?
2. Rode `node labs/2.4/simular.mjs sair caio` e compare.
3. Depois `sair bia`, `sair ana`, `sair teo`, e os outros dois olhares:

   ```
   node labs/2.4/simular.mjs alcance
   node labs/2.4/simular.mjs main
   ```

## Parte 2: o redesenho

Mude só o `acessos.json`. As quatro pessoas, os repositórios, os serviços e as credenciais continuam existindo; muda quem manda em quê. O que cada pessoa precisa para trabalhar está em `trabalho.json`, que não muda.

| Campo | O que pode receber |
|---|---|
| `plano` | `free`, ou `team` (pago, por pessoa) |
| `permissaoBase` | `none`, `read`, `write`: vale para todo membro em todo repositório |
| `times` | os times que você quiser: `"nome": ["pessoa", "pessoa"]` |
| `acesso` de um repositório | time ou pessoa, com `read`, `triage`, `write`, `maintain` ou `admin` |
| `conta` de um repositório | a da organização (`farol`) ou a de uma pessoa |
| `visibilidade` | `privado` ou `publico` |
| `arquivado` | `true` ou `false` |
| `regrasDaMain` | `exigirPR`, `bloquearForcePush`: `true` ou `false`; `aprovacoes`: quantas todo PR espera, de 0 para cima; `exigirDonoDaPasta`: `true` faz o PR que mexe numa pasta do CODEOWNERS esperar um dono dela; `checagemExigida`: o nome da checagem, por exemplo `verificar`; `podemIgnorar`: quem passa por cima |
| `repositoriosSemTrava` | `"nome": "por que aceito ficar sem"`, só para onde o merge não publica nada |
| `tipo` de uma credencial | `token pessoal`, `chave de deploy`, `app da organização` ou `segredo` |
| `quemConhece` | quem já viu o valor. Para encurtar a lista na vida real, é preciso trocar o valor |
| `roteiroDeSaida` | um passo por coisa a fechar: `{ "fechar": "vercel", "como": "...", "quemPodeFazer": ["ana", "bia"] }`. Em `fechar` vai `github`, o nome de um serviço ou o nome de uma credencial |

Rode `node labs/2.4/simular.mjs` a cada mudança: ele dá o resumo.

## Parte 3: os arquivos do GitHub

1. Abra `labs/2.4/rascunho/.github/CODEOWNERS`. Pela intenção escrita no topo, quem deveria revisar cada caminho abaixo? Preveja e rode:

   ```
   node labs/2.4/simular.mjs dono .github/workflows/ci.yml --arquivo labs/2.4/rascunho/.github/CODEOWNERS
   node labs/2.4/simular.mjs dono src/notas/regra.ts --arquivo labs/2.4/rascunho/.github/CODEOWNERS
   ```

2. Copie o rascunho para `modelo/.github/CODEOWNERS` e conserte lá. Para o simulador, o `modelo` tem os mesmos acessos do repositório `site`. Se a pasta `modelo/.github` não existir, crie antes com `mkdir modelo/.github`. Uma linha que aponta para pasta que não existe não chama ninguém: se no seu modelo a nota mora em outra pasta, troque `/src/notas/` por ela, aqui e no comando. A de migrations fica: a pasta nasce na 2.5.

   ```
   cp labs/2.4/rascunho/.github/CODEOWNERS modelo/.github/CODEOWNERS
   node labs/2.4/simular.mjs dono src/notas/regra.ts --arquivo modelo/.github/CODEOWNERS
   ```

3. Escreva `modelo/.github/pull_request_template.md`, com as perguntas que todo PR responde: por que mudou, como conferir, como voltar atrás, e as que o seu time acrescentar.
4. Escreva `modelo/.github/ISSUE_TEMPLATE/tarefa.yml`, o formulário de uma tarefa. O esqueleto está abaixo; falta nele a pergunta mais importante, **como se sabe que a tarefa está pronta**, e o que mais você achar que vale perguntar. Cada campo novo é outro bloco que começa com `- type:`, com um `id` só dele.

   ```yaml
   name: Tarefa
   description: Uma mudança pequena, que uma pessoa termina em até dois dias.
   body:
     - type: textarea
       id: problema
       attributes:
         label: O que incomoda hoje, e a quem
       validations:
         required: true
   ```

5. Copie `labs/2.4/formularios/github.md` para `guia/github.md` e preencha.

   ```
   cp labs/2.4/formularios/github.md guia/github.md
   ```

6. Feche, dentro de `modelo`, com `npm run arrumar`, `npm run verificar` e commit.

## Conferir

```
node ../codebase/oficina-kit/kit.mjs conferir 2.4
```
