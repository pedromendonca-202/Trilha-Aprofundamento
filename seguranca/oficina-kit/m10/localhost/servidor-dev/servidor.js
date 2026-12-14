// Servidor de desenvolvimento da aula 10.3. Do jeito que está, qualquer página aberta no navegador consegue
// chamar o POST /admin/reset. Corrigir isso é o bloco 7 do roteiro.
const express = require('express')
const app = express()

let resets = 0

app.get('/estado', (_req, res) => res.json({ resets }))

app.post('/admin/reset', (_req, res) => {
  resets += 1
  res.json({ resets })
})

app.listen(4000, () => console.log('servidor de desenvolvimento na porta 4000'))
