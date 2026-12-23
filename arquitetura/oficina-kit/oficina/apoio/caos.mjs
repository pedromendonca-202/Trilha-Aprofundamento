// Uma rede ruim de propósito, entre dois programas seus. Fica no meio do caminho e repassa os bytes (HTTP ou Postgres).
//
//   const rede = await iniciarCaos({ porta: 4511, para: 4512 })
//   rede.atraso = 300            cada trecho da resposta espera 300 ms
//   rede.fora = true             recusa conexão nova e derruba as abertas
//   rede.mudo = true             aceita o pedido, entrega ao destino e nunca devolve a resposta (executou ou não?)
//   await rede.parar()
import net from 'node:net'

export async function iniciarCaos({ porta, para }) {
  const abertos = new Set()
  const rede = {
    porta, para, atraso: 0, mudo: false, conexoes: 0,
    get fora() { return fora },
    set fora(v) { fora = v; if (v) for (const s of abertos) s.destroy() },
    parar: () => new Promise((ok) => { for (const s of abertos) s.destroy(); servidor.close(ok) }),
  }
  let fora = false
  const servidor = net.createServer({ allowHalfOpen: true }, (entrada) => {
    if (fora) return entrada.destroy()
    rede.conexoes++
    const saida = net.connect({ port: para, host: '127.0.0.1', allowHalfOpen: true })
    for (const [s, outro] of [[entrada, saida], [saida, entrada]]) {
      abertos.add(s)
      s.setNoDelay(true)
      s.on('error', () => outro.destroy())
      s.on('close', () => { abertos.delete(s); if (!s.readableEnded) outro.destroy() })
    }
    entrada.on('data', (d) => saida.write(d))
    entrada.on('end', () => saida.end())
    // O atraso vale também para o fim da resposta, senão a conexão fecharia antes de o último trecho sair.
    const depois = (f) => (rede.atraso ? setTimeout(() => entrada.writable && f(), rede.atraso) : f())
    saida.on('data', (d) => { if (!rede.mudo) depois(() => entrada.write(d)) })
    saida.on('end', () => { if (!rede.mudo) depois(() => entrada.end()) })
  })
  await new Promise((ok, erro) => servidor.once('error', erro).listen(porta, '127.0.0.1', ok))
  return rede
}
