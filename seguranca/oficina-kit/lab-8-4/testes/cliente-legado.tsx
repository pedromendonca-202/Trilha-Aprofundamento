"use client"

import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

export function Painel() {
  const [linhas, setLinhas] = useState<unknown[]>([])
  useEffect(() => {
    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!)
    admin.from('clientes').select('*').then(({ data }) => setLinhas(data ?? []))
  }, [])
  return <p>{linhas.length} clientes</p>
}
