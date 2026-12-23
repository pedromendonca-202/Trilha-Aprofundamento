// Fuso de São Paulo, sem horário de verão desde 2019.
var D = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export function f(d) { var x = new Date(new Date(d).getTime() - 3 * 36e5); return x.toISOString().slice(0, 10) }
export function h(d) { var x = new Date(new Date(d).getTime() - 3 * 36e5); var a = x.getUTCHours(), b = x.getUTCMinutes(); return b ? a + 'h' + (b < 10 ? '0' + b : b) : a + 'h' }
export function s(d) { var x = new Date(new Date(d).getTime() - 3 * 36e5); return D[x.getUTCDay()] }
