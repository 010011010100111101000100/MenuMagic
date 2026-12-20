import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const configured = Boolean(url && key)
export const supabase = createClient(url || 'http://localhost', key || 'missing')
export const money = (n: number, cur = 'NZD') => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: cur }).format(n)
