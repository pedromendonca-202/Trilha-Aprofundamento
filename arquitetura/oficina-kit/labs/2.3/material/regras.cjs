// É ESTE QUE VOCÊ MUDA. As fronteiras do Agendê, escritas para uma ferramenta conferir (dependency-cruiser).
// Rode com:  npm run arch
//
// Uma regra diz quem não pode importar quem. `from` é o arquivo que importa, `to` é o importado, e os `path` são
// expressões regulares sobre o caminho. Exemplo de uma regra que NÃO serve ao Agendê, só para ver a forma:
//
//   {
//     name: 'agenda-nao-conhece-rotas',
//     comment: 'o motivo, em uma frase: é o que aparece para quem quebrar a regra',
//     severity: 'error',                       // 'warn' avisa, e deixa passar
//     from: { path: '^src/modulos/agenda/' },
//     to: { path: '^src/rotas/' },
//   },
//
// Todas as opções: https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md
module.exports = {
  forbidden: [
    // 1. nenhuma volta de imports (procure `circular` na página acima)

    // 2. `cobranca` não importa nada de `ia`

    // 3. ninguém importa a pasta `interno/` de um módulo, a não ser o próprio módulo. Tem de valer também para o módulo
    //    que ainda não existe: em vez de listar os nomes, capture o nome em `from` com ( ) e use $1 em `to.pathNot`

  ],
  options: {
    // Sem esta linha, um `import type` não aparece para a ferramenta. Pode deixar.
    tsPreCompilationDeps: true,
  },
}
