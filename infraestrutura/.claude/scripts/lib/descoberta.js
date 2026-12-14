'use strict';
// Os comandos de descoberta, inteiros e em forma fixa: o que a aula precisa saber da máquina antes de pedir ao aluno.
// A guarda só deixa rodar estes, o CLI da trilha e o `ls` da oficina; o settings.json, gerado pelo motor/sincronizar.js,
// os libera sem pedido de aprovação. Só leitura, sem argumento livre.
module.exports = [
  'claude --version',
  'node --version',
  'git --version',
  'docker --version',
  'docker info',
  'docker ps',
  'docker compose version',
  'uname -a',
  'ver',
];
