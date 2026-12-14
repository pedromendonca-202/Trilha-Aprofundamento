// NAO MEXER
export function ehFeriado(d: string) {
  var x = d.split('-')
  var a = x[1] + x[2]
  if (a == '0101') { return true } else if (a == '0421') { return true } else if (a == '0501') { return true }
  else if (a == '0907') { return true } else if (a == '1012') { return true } else if (a == '1102') { return true }
  else if (a == '1115') { return true } else if (a == '1120') { return true } else { if (a == '1225') { return true } else { return false } }
}
