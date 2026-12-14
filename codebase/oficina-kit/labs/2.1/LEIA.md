# Laboratório 2.1: a distância até o banco e o mapa de serviços

A Farol usa Vercel, Supabase e Railway. A tela em que a equipe acompanha a turma está lenta, os certificados sumiram uma vez, e ninguém sabe dizer de quem é cada conta. Você vai medir, decidir e escrever o mapa.

De 30 a 40 minutos: 15 na primeira parte, 10 em cada uma das outras. O Claude da oficina pode escrever o código e copiar dos `achados/` para o mapa, e você confere; as previsões, os limites e as escolhas são suas.

Nada aqui toca uma conta de verdade. Rode tudo da pasta `oficina-codebase`.

## Parte 1: a distância

1. Sem rodar nada, abra `labs/2.1/src/painel-da-turma.ts` e conte: com 12 alunos, quantas consultas a tela faz, e quantas esperam a anterior terminar? Se cada uma custa 118 ms, quanto a tela demora? **Escreva a previsão.**
2. Rode `node labs/2.1/medir.mjs`.
3. Agora preveja a ordem, da mais rápida para a mais lenta, e só depois rode:

   ```
   node labs/2.1/medir.mjs --funcao sao-paulo --banco sao-paulo
   node labs/2.1/medir.mjs --funcao sao-paulo --banco washington
   node labs/2.1/medir.mjs --funcao washington --banco washington
   ```

4. O banco da Farol está em São Paulo e não vai sair de lá. Conserte as duas coisas que dependem de você:
   - a região, em `labs/2.1/vercel.json` (os códigos estão em `cenario.json`);
   - as viagens, em `labs/2.1/src/painel-da-turma.ts`. A tela tem de mostrar exatamente o mesmo de antes. Não mexa em `banco.mjs`.
5. Meça de novo, e também com `--alunos 40`.

## Parte 2: a ficha de cada carga

1. Leia `cargas.json` (os três trabalhos) e `limites.json` (o que cada lugar aguenta).
2. Preencha `decisoes.json`:
   - `onde`: `vercel` ou `railway`;
   - `limiteEmMsCom40Alunos`: quanto a equipe aceita esperar. O número é seu;
   - `segundosPorExecucao`: 2400 se os certificados saem de uma vez; menos, se você dividir o trabalho em partes;
   - `osPDFsFicamEm`: `disco` (a pasta do programa), `volume` ou `storage` (os arquivos do Supabase);
   - `porque` e `mudariaSe`: uma frase cada.

## Parte 3: o mapa

1. Leia os três arquivos de `achados/`.
2. Em `publicacoesForaDaLinha`, escreva os ids do que foi ao ar sem ter passado pela `main`. Exemplo do formato: `["p-00", "p-99"]`.
3. Copie os dois formulários e preencha. Se a pasta `modelo/docs` não existir, crie antes com `mkdir modelo/docs`.

   ```
   cp labs/2.1/formularios/servicos.md modelo/docs/servicos.md
   cp labs/2.1/formularios/guia-servicos.md guia/servicos.md
   ```

   - `modelo/docs/servicos.md` é o mapa da Farol: escreva o dono de **hoje**; o que você quer mudar vai em "Falta arrumar". Feche, dentro de `modelo`, com `npm run arrumar`, `npm run verificar` e commit.
   - `guia/servicos.md` são as suas regras e, no fim, os serviços do seu projeto. Sem nome de pessoa: use o papel ("a dona", "quem cuida do banco").

## Conferir

```
node ../codebase/oficina-kit/kit.mjs conferir 2.1
```
