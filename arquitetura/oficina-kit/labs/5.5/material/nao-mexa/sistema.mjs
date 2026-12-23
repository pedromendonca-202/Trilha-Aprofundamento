// NÃO MEXA. O banco (4559) e os dois serviços de fora: o LLM de mentira (4551) e o WhatsApp de mentira (4552).
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { iniciarPostgres } from '../../../apoio/postgres.mjs'
import { iniciarLlmFalso } from '../../../apoio/llm-falso.mjs'
import { ARQUIVO } from './telemetria.mjs'

// Este número não tem WhatsApp. O provedor aceita o envio e só avisa depois, pelo webhook.
export const NUMERO_RUIM = '+55 11 90000-0003'

export async function subirDeFora() {
  fs.rmSync(ARQUIVO, { force: true })
  const banco = await iniciarPostgres({ pasta: path.join(import.meta.dirname, '..', '.dados', 'pg'), porta: 4559, zerar: true })
  await banco.sql(`
    create table mensagens (id text primary key, clinica_id text not null, telefone text not null, texto text not null, resposta text);
    create table mensagem_estados (id bigint generated always as identity primary key, mensagem_id text not null references mensagens,
      estado text not null, em timestamptz not null default clock_timestamp(), trace_id text, id_provedor text, detalhe text);
    create index on mensagem_estados (mensagem_id);
    create index on mensagem_estados (id_provedor)`)
  const llm = await iniciarLlmFalso({ porta: 4551, latenciaMs: 700, responder: () => 'Temos horário amanhã às 10h. Posso confirmar?' })
  let n = 0
  const aceitos = []
  const whatsapp = http.createServer(async (req, res) => {
    let corpo = ''
    for await (const d of req) corpo += d
    const { para } = JSON.parse(corpo)
    const id = `wamid.${String(++n).padStart(4, '0')}`
    aceitos.push(id)
    setTimeout(() => res.end(JSON.stringify({ id })), 150)
    avisar(para === NUMERO_RUIM ? { id, status: 'failed', motivo: 'número sem WhatsApp' } : { id, status: 'delivered' })
  })
  // O aviso de entrega. Se a nossa rota não responder 2xx, tenta de novo, como os provedores fazem.
  async function avisar(aviso) {
    for (const espera of [400, 500, 1000, 2000]) {
      await new Promise((ok) => setTimeout(ok, espera))
      const r = await fetch('http://127.0.0.1:4550/webhooks/whatsapp', { method: 'POST', body: JSON.stringify(aviso) }).catch(() => null)
      if (r?.ok) return
    }
  }
  await new Promise((ok, erro) => whatsapp.once('error', erro).listen(4552, '127.0.0.1', ok))
  return {
    banco, aceitos,
    async parar() { whatsapp.closeAllConnections(); whatsapp.close(); await llm.parar(); await banco.parar() },
  }
}
