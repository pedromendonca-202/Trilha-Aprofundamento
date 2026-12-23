# Prontinho

Sistema de agenda, lembretes e resumo de consulta com IA para clínicas.

## Arquitetura

- As telas falam só com a nossa API, e a API fala com o banco.
- Todas as tabelas têm RLS, então uma clínica nunca vê dado de outra.
- Backup automático toda semana, na pasta `backups/`.
- A IA responde na hora.

## Pastas

- `app.mjs`: as rotas
- `src/`: a regra de cada assunto
- `painel/`: a tela
- `banco/`: as migrations, em ordem

## Rodar

`npm start`, com `BANCO_URL`, `SEGREDO_LOGIN`, `SEGREDO_WEBHOOK` e `LLM_URL` no ambiente.
