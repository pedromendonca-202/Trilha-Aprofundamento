exports.hexParaRgb = (hex) => hex.replace('#', '').match(/../g).map((p) => parseInt(p, 16))
exports.rgbParaHex = (r, g, b) => '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')
