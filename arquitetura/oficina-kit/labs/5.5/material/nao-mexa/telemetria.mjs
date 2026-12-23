// NÃO MEXA. Liga o OpenTelemetry neste processo. Os spans vão para telemetria/spans.jsonl, uma linha por span; em produção,
// a única troca seria o destino: um exportador OTLP para o Jaeger, o Grafana Tempo ou um serviço pago.
import fs from 'node:fs'
import path from 'node:path'
import { trace, SpanStatusCode } from '@opentelemetry/api'
import { NodeTracerProvider, SimpleSpanProcessor } from '@opentelemetry/sdk-trace-node'

export const ARQUIVO = path.join(import.meta.dirname, '..', 'telemetria', 'spans.jsonl')
const ms = ([s, ns]) => s * 1000 + ns / 1e6

export function iniciarTelemetria(servico) {
  fs.mkdirSync(path.dirname(ARQUIVO), { recursive: true })
  const exportador = {
    export(spans, pronto) {
      for (const s of spans) {
        fs.appendFileSync(ARQUIVO, JSON.stringify({
          servico, nome: s.name, trace: s.spanContext().traceId, span: s.spanContext().spanId, pai: s.parentSpanContext?.spanId,
          inicio: ms(s.startTime), fim: ms(s.endTime), erro: s.status.code === SpanStatusCode.ERROR, atributos: s.attributes,
        }) + '\n')
      }
      pronto({ code: 0 })
    },
    shutdown: async () => {},
  }
  new NodeTracerProvider({ spanProcessors: [new SimpleSpanProcessor(exportador)] }).register()
}

// Mede `fazer` num span com esse nome. O que rodar dentro dele, inclusive o send do pg-boss, vira filho.
export function emSpan(nome, atributos, fazer) {
  return trace.getTracer('agende').startActiveSpan(nome, { attributes: atributos }, async (span) => {
    try { return await fazer(span) } catch (e) {
      span.recordException(e)
      span.setStatus({ code: SpanStatusCode.ERROR, message: e.message })
      throw e
    } finally { span.end() }
  })
}
export const traceAtual = () => trace.getActiveSpan()?.spanContext().traceId
