import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Lugar certo da chave secreta: arquivo que o navegador nunca recebe.
export const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!)
