import { createClient } from '@supabase/supabase-js'

// Pasted keys sometimes carry spaces, line breaks, quotes or hidden characters.
// Browsers refuse to send those ("Failed to execute 'fetch'... Invalid value"), so strip them here.
const clean = (v) => (v || '').replace(/[^\x21-\x7E]/g, '').replace(/^["']+|["']+$/g, '')
const url = clean(import.meta.env.VITE_SUPABASE_URL)
const key = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)

// No env vars → offline demo mode backed by localStorage.
export const isDemo = !url || !key
export const supabase = isDemo ? null : createClient(url, key)
