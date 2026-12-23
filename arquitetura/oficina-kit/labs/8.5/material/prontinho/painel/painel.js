const API_DE_DADOS = 'http://127.0.0.1:4851'
const CHAVE_PUBLICA = 'publica-do-prontinho'

let sessao = null

async function dados(caminho, opcoes = {}) {
  const r = await fetch(`${API_DE_DADOS}/rest/v1/${caminho}`, {
    ...opcoes,
    headers: { apikey: CHAVE_PUBLICA, authorization: `Bearer ${sessao.token}`, 'content-type': 'application/json' },
  })
  return r.json()
}

async function mostrarPacientes() {
  const todos = await dados('pacientes')
  const meus = todos.filter((p) => p.clinica_id === sessao.clinica_id)
  document.querySelector('#lista').replaceChildren(...meus.map((p) => {
    const item = document.createElement('li')
    item.textContent = `${p.nome}: ${p.observacao ?? 'sem observação'}`
    item.onclick = () => editarObservacao(p)
    return item
  }))
}

async function editarObservacao(paciente) {
  const observacao = prompt('Observação', paciente.observacao ?? '')
  if (observacao === null) return
  await dados(`pacientes?id=eq.${paciente.id}`, { method: 'PATCH', body: JSON.stringify({ observacao }) })
  await mostrarPacientes()
}

document.querySelector('#entrar').onclick = async () => {
  const r = await fetch(`${API_DE_DADOS}/auth/v1/token`, { method: 'POST', body: JSON.stringify({ email: document.querySelector('#email').value }) })
  sessao = await r.json()
  await mostrarPacientes()
}
