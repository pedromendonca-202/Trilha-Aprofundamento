# painel

O painel da Farol: a equipe vê, por turma, quantas aulas cada aluno concluiu e qual é a situação dele.

```
npm start -- turma-a
npm test
```

## Regras

- Evento `aula_concluida` conta uma aula. `aula_aberta` e `aula_pausada` não contam.
- Vale a última nota lançada. Aluno com nota 7 ou mais está aprovado.
- Nota vai de 0 a 10.
- Aluno que ainda não tem nota aparece como `sem nota`.
