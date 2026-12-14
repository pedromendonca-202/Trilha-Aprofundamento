// O que a equipe vê de fora. Os testes olham nomes de pessoas e números, e não os rótulos da tela.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const raiz = path.join(import.meta.dirname, '..')
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-painel-'))
const dados = path.join(pasta, 'farol.json')
process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }))

function rodar(...argumentos: string[]): string {
  const r = spawnSync(process.execPath, argumentos, {
    cwd: raiz,
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, FAROL_DADOS: dados, NODE_NO_WARNINGS: '1' },
  })
  return r.stdout + r.stderr
}

test.beforeEach(() => fs.copyFileSync(path.join(raiz, 'dados', 'farol.json'), dados))

test('boletim: quem concluiu e quem falta', () => {
  const tela = rodar('src/painel.ts', 'boletim', 'T1', '2026-11-03')
  assert.match(tela, /Marina Lopes\n.*4 de 4\n.*: 0\n.*Concluiu/)
  assert.match(tela, /Ágata Prado\n.*1 de 4\n.*: 1\n.*Em andamento/)
})

test('certificado só para quem concluiu', () => {
  assert.match(rodar('src/painel.ts', 'certificado', 'a1', 'T1'), /certifica que Marina Lopes concluiu/)
  assert.match(rodar('src/painel.ts', 'certificado', 'a3', 'T1'), /Ágata Prado concluiu 1 de 4/)
})

test('avisa quem parou, com o que falta', () => {
  assert.match(rodar('src/painel.ts', 'avisos', 'T1', '2026-11-20'), /agata@exemplo\.test\nÁgata Prado, .*"Três pontos de luz"\..*: 3\./)
})

test('evento atrasado do motor não apaga o que o aluno já viu', () => {
  const arquivo = path.join(pasta, 'eventos.json')
  const evento = { user_id: 'a3', class_id: 'T1', lesson_id: 'l2', percent: 90, sent_at: '2026-11-02T18:00:00Z' }
  fs.writeFileSync(arquivo, JSON.stringify([evento, { ...evento, percent: 40, sent_at: '2026-11-01T09:00:00Z' }]))
  assert.match(rodar('src/painel.ts', 'registrar', arquivo), /^2 /)
  assert.match(rodar('src/painel.ts', 'boletim', 'T1', '2026-11-03'), /Ágata Prado\n.*2 de 4/)
})
