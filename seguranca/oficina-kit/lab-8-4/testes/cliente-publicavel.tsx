"use client"

import { createClient } from '@supabase/supabase-js'

// A chave publicável é pública por desenho: quem protege o dado é o RLS.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
)
