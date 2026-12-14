# Painel da Farol

Painel simples e rápido para acompanhar os alunos! 🚀

## Requisitos

- Node 18

## Instalação

É só instalar e rodar:

```
npm install
npm run dev
```

Crie um arquivo `.env` com a porta:

```
PORT=3000
API_KEY=peça para o Caio
```

Depois abra http://localhost:3000/painel.

## Testes

Rode `npm run test:unit` antes de subir.

## Como funciona

O painel lê as notas prontas do arquivo `notas.json`, que o motor atualiza toda noite.

Para publicar, veja `docs/deploy.md`.
