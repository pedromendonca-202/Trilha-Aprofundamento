# Desenho do painel

Responde a uma pergunta: onde mora cada coisa, e o que fala com o quê?

```
motor (no computador do aluno)
   │  envia eventos de progresso
   ▼
dados/eventos.jsonl ──► painel ──► navegador da equipe
```

Cada seta é leitura ou envio, no sentido em que o dado anda.

- `src/servidor.mjs`: recebe o pedido e escolhe a página.
- `src/config.mjs`: a única porta de entrada da configuração.
- `src/eventos/`: lê os eventos e conta o progresso.
- `src/relatorios/`: monta o PDF da semana.
- `src/paginas/`: o HTML. Não lê arquivo nem conta nada.

O que o painel não faz: não escreve em `dados/`. Quem escreve é o motor.
