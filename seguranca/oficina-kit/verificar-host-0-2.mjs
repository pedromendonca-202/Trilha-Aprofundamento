#!/usr/bin/env node
// O que só dá para conferir do lado do seu computador na 0.2: node oficina-kit/verificar-host-0-2.mjs
import { spawnSync } from 'node:child_process'

let falhas = 0
const item = (ok, texto, dica) => { console.log(`${ok ? 'OK     ' : 'FALHOU '} ${texto}`); if (!ok) { falhas++; if (dica) console.log(`        -> ${dica}`) } }
function mp(...a) {
  const r = spawnSync('multipass', [...a, '--format', 'json'], { encoding: 'utf8' })
  if (r.error) { console.error('Não encontrei o multipass. Se a sua caixa é a do Docker Desktop, esta conferência não se aplica: a sua é o verificar-0-2.sh, dentro da caixa.'); process.exit(1) }
  try { return JSON.parse(r.stdout).info ?? {} } catch { return {} }
}
const vm = mp('info', 'oficina').oficina
item(vm, 'a instância "oficina" existe', 'bloco 1 do roteiro')
if (vm) {
  const m = Object.keys(vm.mounts ?? {})
  item(m.length === 0, 'nenhuma pasta do computador montada na VM (Mounts: --)', `montado: ${m.join(', ')}. Desfaça: multipass umount oficina`)
  item('limpa' in (mp('list', '--snapshots').oficina ?? {}), 'snapshot "limpa" existe', 'bloco 10: multipass stop oficina && multipass snapshot oficina --name limpa')
}
const primaria = mp('info', 'primary').primary
if (primaria && Object.keys(primaria.mounts ?? {}).length) console.log('AVISO   existe a instância "primary", que monta a sua pasta pessoal. Não use para a trilha (multipass delete --purge primary).')
console.log(falhas ? `\nno computador: não passa (${falhas})` : '\nno computador: passa')
process.exit(falhas ? 1 : 0)
