import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// No env vars → offline demo mode backed by localStorage.
export const isDemo = !url || !key
export const supabase = isDemo ? null : createClient(url, key)
