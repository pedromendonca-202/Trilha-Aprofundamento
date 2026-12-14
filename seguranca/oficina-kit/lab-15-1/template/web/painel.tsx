'use client'

import { createClient } from '@supabase/supabase-js'

// A publicável pode estar aqui: quem protege o dado é o RLS.
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
