'use client'

import { createClient } from '@supabase/supabase-js'

// Chave falsa. O conferidor sorteia uma, com o tamanho de uma de verdade, na cópia em ~/oficina/testes-8-4.
const chave = 'sb_secret_EXEMPLO_FALSO'
const supabase = createClient('http://localhost:54321', chave)

export const Exportar = () => <button onClick={() => supabase.from('pedidos').select('*')}>Exportar</button>
