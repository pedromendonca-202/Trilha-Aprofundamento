// O que a equipe vê de fora: cada comando, com um arquivo de dados fixo, mostra sempre a mesma coisa.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const aqui = import.meta.dirname
const painel = path.join(aqui, '..', 'src', 'painel.ts')
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-painel-'))
const dados = path.join(pasta, 'farol.json')
process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }))

function rodar(...argumentos: string[]): string {
  const r = spawnSync(process.execPath, [painel, ...argumentos], {
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, FAROL_DADOS: dados, NODE_NO_WARNINGS: '1' },
  })
  return r.stdout + r.stderr
}

function esperado(nome: string): string {
  return fs.readFileSync(path.join(aqui, 'esperado', nome), 'utf8')
}

test.beforeEach(() => fs.copyFileSync(path.join(aqui, 'farol-de-teste.json'), dados))

test('tela da turma', () => assert.equal(rodar('tela', 'T1'), esperado('tela.html')))
test('turma sem ninguém', () => assert.match(rodar('tela', 'T2'), /Ninguém matriculado ainda/))
test('planilha da turma', () => assert.equal(rodar('csv', 'T1'), esperado('turma.csv')))
test('certificado de quem foi aprovado', () => assert.equal(rodar('certificado', 'a1', 'T1'), esperado('certificado.txt')))
test('certificado negado para quem não foi', () => assert.match(rodar('certificado', 'a2', 'T1'), /ainda não pode receber o certificado/))

test('avisa quem parou, e só uma vez na semana', () => {
  assert.equal(rodar('avisos', 'T1', '2026-09-21'), esperado('avisos.txt'))
  assert.equal(rodar('avisos', 'T1', '2026-09-22'), 'Ninguém para avisar.\n')
})

test('evento repetido do motor não conta duas vezes', () => {
  const arquivo = path.join(pasta, 'eventos.json')
  const evento = { tipo: 'aula_vista', aluno: 'a3', turma: 'T1', aula: 'l3', quando: '2026-09-20T14:03:00Z' }
  fs.writeFileSync(arquivo, JSON.stringify([evento, evento, { ...evento, turma: 'T9' }]))
  assert.equal(rodar('registrar', arquivo), '1 novos, 1 repetidos, 1 ignorados\n')
  assert.match(rodar('tela', 'T1'), /Ágata Prado<\/td><td class="nota">[^<]+<\/td><td class="presenca">75%/)
})
