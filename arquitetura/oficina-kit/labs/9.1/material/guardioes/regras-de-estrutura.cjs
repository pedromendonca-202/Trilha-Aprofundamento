// É este que você muda.
// Protege: ___
module.exports = {
  forbidden: [
    {
      name: 'sem-ciclo',
      severity: 'error',
      comment: 'Dois módulos que se importam em círculo viram um só. Passe o que falta como parâmetro.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'cobranca-sem-ia',
      severity: 'warn',
      comment: 'A cobrança recebe um número de tokens e não conhece a IA. Quem junta os dois é o atendimento.',
      from: { path: '^src/cobranca/' },
      to: { path: '^src/ia/' },
    },
  ],
  options: { tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.json' } },
}
