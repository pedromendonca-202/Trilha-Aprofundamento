// ./oficina aplicar 7.5: troca o fluxo inseguro pelo corrigido, com um segredo sorteado na hora.
// O segredo entra como credencial do n8n e aparece uma vez no terminal. Não fica em arquivo nenhum.
import { randomBytes } from 'node:crypto'
import { Aviso, docker } from '../ferramentas/comum.mjs'

const CABECALHO = 'x-lead-segredo'
const dentro = (comando, entrada) => docker(['exec', '-i', 'n8n', 'sh', '-c', comando], { capturar: true, entrada })

export async function aplicar() {
  if (docker(['inspect', '-f', '{{.State.Running}}', 'n8n'], { capturar: true, tolera: true }).saida !== 'true') throw new Aviso('O n8n não está de pé. Suba antes: ./oficina subir automacao')
  const segredo = randomBytes(32).toString('hex')
  console.log('Trocando o fluxo lead-para-vendedor pelo corrigido...')
  dentro('umask 077; cat > /tmp/cred.json; n8n import:credentials --input=/tmp/cred.json; r=$?; rm -f /tmp/cred.json; exit $r',
    JSON.stringify([{ id: 'webhookDoSite001', name: 'Webhook do site', type: 'httpHeaderAuth', data: { name: CABECALHO, value: segredo } }]))
  dentro('n8n import:workflow --input=/fluxos/lead-para-vendedor-corrigido.json && n8n publish:workflow --id=leadParaVendedor')
  // O n8n de pé continua com a versão antiga na memória até reiniciar.
  docker(['restart', 'n8n'], { capturar: true })
  for (let i = 0; ; i++) {
    if (await fetch('http://127.0.0.1:5678/healthz/readiness').then((r) => r.ok, () => false)) break
    if (i >= 120) throw new Aviso('O n8n não voltou em dois minutos. Veja: ./oficina logs n8n')
    await new Promise((ok) => setTimeout(ok, 1000))
  }
  console.log(`Pronto. O que mudou: cabeçalho exigido no webhook, modelo sem ferramentas, credencial que só cria lead e email com destino fixo.
Abra o fluxo no n8n e ache as quatro mudanças. Para conferir, neste terminal:

  export LEAD_CABECALHO=${CABECALHO} LEAD_SEGREDO=${segredo}
  ./oficina conferir 7.5`)
}
