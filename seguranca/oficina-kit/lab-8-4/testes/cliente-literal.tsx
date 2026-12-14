'use client'

import { createClient } from '@supabase/supabase-js'

// Chave falsa, inventada para este teste.
const chave = 'sb_secret_EXEMPLO_FALSO'
const supabase = createClient('http://localhost:54321', chave)

export const Exportar = () => <button onClick={() => supabase.from('pedidos').select('*')}>Exportar</button>
