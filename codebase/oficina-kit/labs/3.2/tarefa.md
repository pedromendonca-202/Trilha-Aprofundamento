# Mostrar a duração de uma aula em horas e minutos

**Por quê.** A duração de uma aula é guardada em minutos, e a tela mostra `90`. Quem estuda quer ler `1 h 30 min`.

**O que fazer.** Uma função `duracaoEmTexto(minutos)`, exportada de algum arquivo em `src/`, que devolve o texto.

| Minutos | Texto |
|---|---|
| 45 | `45 min` |
| 60 | `1 h` |
| 90 | `1 h 30 min` |
| 125 | `2 h 5 min` |
| 0 | `0 min` |

**Está pronta quando:**

- os cinco casos acima têm teste;
- `npm run verificar` passa;
- o código está onde este projeto manda pôr, com os nomes que ele usa;
- há um ramo `estreia/duracao-em-texto` enviado, e o texto do PR responde ao modelo de PR do projeto.

Em que pasta, com que nome de arquivo e como se envia não está escrito aqui de propósito. Deve dar para descobrir no repositório.
