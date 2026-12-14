# Painel da Farol

Onde a equipe da Farol acompanha as turmas. Roda no terminal e lê `dados/farol.json`.

```
node src/painel.ts tela T1
node src/painel.ts csv T1
node src/painel.ts certificado a1 T1
node src/painel.ts avisos T1 2026-09-21
node src/painel.ts registrar eventos.json
```

Testes: `node --test testes/painel.test.ts`. Eles comparam o que cada comando mostra com o que está guardado em `testes/esperado/`.

O comando de avisos e o de registrar gravam no arquivo de dados. Para experimentar sem sujar o de verdade, aponte a variável `FAROL_DADOS` para uma cópia.
