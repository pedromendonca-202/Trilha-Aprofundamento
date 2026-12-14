"use client";

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY!)

export function ListaDeHorarios() {
  return <button onClick={() => supabase.from('horarios').select('*')}>Atualizar</button>
}
