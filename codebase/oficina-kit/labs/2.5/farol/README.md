# Farol, plataforma

Alunos, matrículas e notas da Farol.

- `npm run verificar` roda os testes.
- `node ferramentas/migrar.mjs ../producao.db` aplica em um banco as migrations que faltam.
- `node ferramentas/ver.mjs ../producao.db` mostra as versões aplicadas, as tabelas e os alunos.
- `node src/farol.ts ../producao.db alunos` lista os alunos.
- `node src/farol.ts ../producao.db cadastrar "Nome" email@exemplo.test` cadastra um.

Migration nova: olhe o maior número da pasta `migrations/` e use o próximo.
