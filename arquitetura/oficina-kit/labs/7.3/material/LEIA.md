# Laboratório 7.3: a busca que respondia com o documento do vizinho

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e a decisão são suas.

**A situação.** O Agendê responde dúvidas no WhatsApp com base nos documentos de cada cliente: política de cancelamento, preços, preparo da sessão. Rafa fez a primeira versão da busca numa tarde. Aqui estão dois clientes, a Clínica Aurora e o Salão da Praça, com 33 perguntas de pacientes e o trecho que responde cada uma.

Este laboratório mede só a **recuperação**: o trecho certo chegou entre os cinco primeiros? Não há LLM respondendo. Se o trecho não chega, nenhum prompt conserta.

| Arquivo | O que é |
|---|---|
| `corpus/` | os documentos dos dois clientes |
| `perguntas.json` | a pergunta, o documento certo e a frase que responde |
| `cortar.mjs` | **é este que você muda:** documento vira trechos |
| `fusao.mjs` | **é este que você muda:** duas listas viram uma |
| `busca.mjs` | **é este que você muda:** as três buscas |
| `ingestao.mjs` | **é este que você muda (só `apagarDocumento`)** |
| `embedding.mjs`, `medir.mjs` | não mexa |

O Postgres é de verdade. O embedding é de mentira: uma lista de sinônimos escrita à mão, para o laboratório rodar sem conta paga e dar o mesmo número em toda máquina. Ele acerta sinônimo e tropeça em código e nome próprio, que é a tendência de um modelo real. O tamanho da diferença aqui não vale para os seus documentos: meça com os seus.

## 1. Preveja (4 min)

Leia umas dez perguntas de `perguntas.json`. Escreva em `decisao.md`, na **Previsão**: qual pergunta a busca por palavra vai errar, e qual a busca por sentido vai errar?

## 2. Meça o que existe (3 min)

```
node medir.mjs
```

Leva uns dez segundos. Esperado:

```
recall@5 em 33 perguntas     lexical       vetorial      híbrida
  corte por tamanho              17 (52%)      26 (79%)      17 (52%)
  corte por secao                17 (52%)      26 (79%)      17 (52%)
```

As duas linhas saem iguais porque `porSecao` ainda copia `porTamanho`, e a híbrida é igual à lexical porque ainda não existe. Mais abaixo: `Trechos de OUTRO cliente nas respostas: 286 de 854`. Um terço do que a busca devolve é documento do vizinho.

## 3. Feche o vazamento (6 min)

Em `busca.mjs`, `tenant` chega às buscas e ninguém usa. Ponha o filtro **dentro das consultas**, no `where`.

Esperado: `0` trechos de outro cliente, antes e depois de a rede Bem Viver entrar no índice.

Para ver por que o filtro é na consulta, experimente por um minuto o contrário: tire do `where` e filtre o resultado no JavaScript. O vazamento também some. Agora compare a última linha, `Trechos devolvidos`: 103 com o filtro na consulta, 69 com o filtro depois. O vizinho grande ocupou as vagas, e o seu cliente ficou com o que sobrou. Volte o filtro para a consulta.

## 4. Corte por seção (8 min)

Escreva `porSecao` em `cortar.mjs`: um trecho para cada `## `, e cada trecho começa com o título do documento e o da seção. O texto que vem antes da primeira seção é só o título, e não vira trecho.

Esperado: na linha `secao`, a lexical sobe para perto de 24 e a vetorial fica como estava.

## 5. Junte as duas (8 min)

1. Escreva `fundir` em `fusao.mjs`: cada id soma `1 / (k + posição)` em cada lista em que aparece.
2. Escreva `hibrida` em `busca.mjs`: 20 candidatos de cada busca, `fundir`, os 5 melhores.

Esperado:

```
  corte por tamanho              18 (55%)      26 (79%)      27 (82%)
  corte por secao                24 (73%)      26 (79%)      31 (94%)
```

Leia a lista pergunta a pergunta. `L.H` é acerto que veio só da palavra (códigos, nomes de produto); `.VH`, só do sentido. Procure também a pergunta que a vetorial acertava e a híbrida perdeu: juntar listas tem custo.

## 6. Apague de verdade (4 min)

A Clínica Aurora pediu para tirar um documento do ar. `apagarDocumento` tira da tabela `documentos`, e os trechos continuam respondendo. Conserte em `ingestao.mjs`. Repare que os dois clientes têm um documento chamado `cancelamento`.

## 7. Decida (5 min)

Rode `node medir.mjs` uma última vez e termine `decisao.md`. Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 7.3`

Se a medição reclamar da porta 4739, há outra aberta em algum terminal: espere ou feche.
