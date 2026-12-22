// Roda a suíte inteira. Sai diferente de zero se qualquer teste falhar.
const { spawnSync } = require('child_process');
const path = require('path');

const testes = [
  'testa-limpeza.js', 'testa-textos.js', 'testa-mapa.js', 'testa-sincronizar.js', 'testa-guarda.js', 'testa-hooks.js', 'testa-atualizacao.js',
  'testa-fluencia.js', 'testa-regras.js', 'testa-estado-remoto.js', 'testa-conector.js', 'testa-acesso.js', 'testa-hub.js', 'testa-fora-da-sala.js', 'testa-turnos.js', 'testa-envio.js',
  'testa-fila.js', 'testa-quiz.js', 'testa-anotacoes.js', 'testa-resumo-obrigatorio.js', 'testa-sugestao.js', 'testa-rascunho.js', 'testa-envio-travado.js', 'testa-ensaio.js',
];
const falharam = [];

for (const t of testes) {
  console.log(`\n=== ${t}`);
  const r = spawnSync(process.execPath, [path.join(__dirname, t), ...process.argv.slice(2)], { stdio: 'inherit' });
  if (r.status !== 0) falharam.push(t);
}

console.log(falharam.length ? `\nsuíte com falha: ${falharam.join(', ')}` : '\nsuíte inteira passou');
process.exit(falharam.length ? 1 : 0);
