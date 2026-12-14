// O log de cada pedido. Do jeito que está, grava tudo que chegou. Consertar isto é o passo 3 da 13.1.
export function anotarPedido({ req, corpo, status, requisicao }) {
  console.log(JSON.stringify({ quando: new Date().toISOString(), requisicao, metodo: req.method, url: req.url, cabecalhos: req.headers, corpo, status }))
}
