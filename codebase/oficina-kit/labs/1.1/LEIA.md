# Laboratório 1.1: o raio-x

Você vai olhar três projetos pelo lado de fora, com as mesmas cinco perguntas: um da Farol, um projeto aberto bem cuidado e o seu. No fim, dá uma nota ao seu e decide o que arrumar primeiro. De 35 a 40 minutos.

O que tem aqui:

- `raio-x.mjs`: a ferramenta. Só lê. Serve em qualquer pasta, hoje e depois da trilha.
- `farol-site/`: o site onde os alunos da Farol estudam, com seis meses de histórico feito por quatro pessoas. Não conserte nada nele: hoje é só olhar.
- `relatorio.md`: onde você escreve. A conferência lê esse arquivo.

Todo comando roda da pasta da oficina. O Claude da oficina pode rodar, procurar e preencher as provas com você. A previsão, a nota e a decisão são suas.

## 1. Preveja (2 min)

Abra o `relatorio.md` e escreva as duas linhas de "Previsão". Só depois rode alguma coisa.

## 2. A Farol (8 min)

```
node labs/1.1/raio-x.mjs labs/1.1/farol-site
```

Deve aparecer: `21 arquivos`, `34 commits de 4 pessoas`. Se aparecer "não achei a pasta", você não está na pasta da oficina.

Compare as listas "Maiores arquivos" e "O que mais muda". Elas não começam pelo mesmo arquivo, e a resposta do laboratório está nessa diferença. Preencha "O que o raio-x mostrou na Farol" e a tabela da Farol.

Para a pergunta 5, procure no histórico quem pôs a nota mínima:

```
git -C labs/1.1/farol-site log --oneline -S"m >= 7" -- src/utils.js
```

Deve aparecer um commit só. Leia a mensagem: ela diz o quê ou o porquê?

## 3. Um projeto aberto (10 min)

```
git clone https://github.com/epicweb-dev/epic-stack labs/1.1/aberto
node labs/1.1/raio-x.mjs labs/1.1/aberto
```

São uns 26 MB. É só para ler: não rode `npm install` nele. Os números mudam de um mês para o outro; o que interessa é a lista "O que existe e o que falta". Preencha a tabela do projeto aberto. Serve outro projeto, se você preferir: escreva a pasta dele em "Pasta".

Se a rede da empresa bloquear o clone, baixe o projeto pelo site, em zip, e descompacte em `labs/1.1/aberto`. O zip traz uma pasta dentro (`epic-stack-main`): suba o conteúdo dela, para o `README.md` ficar direto em `labs/1.1/aberto`. O raio-x avisa que não há histórico e mostra o resto.

## 4. O seu projeto (10 min)

```
node labs/1.1/raio-x.mjs "C:/caminho/do/seu-projeto"
```

No macOS e no Linux o caminho começa com `/`. Preencha a tabela, a nota e a decisão. Nome de pessoa, de cliente e segredo não entram no relatório.

## 5. O modelo e o guia (8 min)

```
git init -b main modelo
```

Dentro de `modelo/`, crie três arquivos:

- `README.md`: o nome e, em uma ou duas frases, o que é isto e para quem.
- `package.json`: com `"name"`, `"private": true` e `"type": "module"`.
- `.gitignore`: `node_modules` e os arquivos `.env`, mas deixando o `.env.example` entrar.

E guarde:

```
git -C modelo add -A
git -C modelo commit -m "Começo do modelo"
```

Em `guia/checklist.md`, escreva as cinco perguntas, uma por linha, e ao lado de cada uma onde você olha a resposta.

## Conferir

```
node ../codebase/oficina-kit/kit.mjs conferir 1.1
```
