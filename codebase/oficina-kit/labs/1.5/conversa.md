# Conversa do time, 12 de março

Copiada do chat. É o único lugar em que esta decisão está escrita.

**Ana:** o painel mostrou 7 aulas pro Aluno 2 e o motor diz 4. de novo.

**Bia:** é o `progresso.json`. a gente soma 1 cada vez que chega evento, e o motor manda o mesmo evento duas vezes quando a internet cai.

**Caio:** e se guardar no banco? uma tabela de progresso, com o número pronto. fica rápido.

**Bia:** o número pronto é o problema. quando a soma erra, não tem como saber onde errou. e a regra de "concluída" já mudou duas vezes, aí o que está guardado fica velho.

**Téo:** então guarda só o evento, que é o que aconteceu de verdade, e conta na hora de mostrar.

**Caio:** vai ler o arquivo inteiro toda vez que abrir a página.

**Téo:** hoje são umas 25 linhas por turma. com a turma grande dá uns 5 mil. testei aqui, nem pisca.

**Ana:** e se um dia ficar lento?

**Bia:** aí a gente volta a conversar. se a página passar de 1 segundo, por exemplo. mas aí o número guardado tem que poder ser refeito a partir dos eventos, não somado.

**Caio:** ok. continuo achando o banco mais profissional, mas por mim pode ser. e quem apaga evento velho?

**Ana:** ninguém apaga nada por enquanto. fechado então? evento guardado, progresso contado.

**Bia:** fechado. tiro o `progresso.json` hoje.
