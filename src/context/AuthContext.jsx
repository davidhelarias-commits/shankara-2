import { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../lib/api'
import { isDemo } from '../lib/supabase'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState(null)

  // A real error (like a missing table) is shown to the member instead of silently looking like "no profile".
  const loadProfile = async (u) => {
    try { setProfileError(null); setProfile(u ? await api.getMyProfile(u.id) : null) } catch (e) { setProfile(null); setProfileError(e.message || 'Unknown error') }
  }

  useEffect(() => {
    let off = false
    ;(async () => {
      const u = await api.auth.getUser()
      if (off) return
      setUser(u)
      await loadProfile(u)
      setLoading(false)
    })()
    // setTimeout avoids calling Supabase inside its own auth callback (known deadlock).
    const unsub = api.auth.onChange((u) => { setUser(u); setTimeout(() => loadProfile(u), 0) })
    return () => { off = true; unsub() }
  }, [])

  const value = {
    user, profile, profileError, loading, isDemo,
    sendOtp: (phone, meta) => api.auth.sendOtp(phone, meta),
    verifyOtp: async (phone, token, meta) => { const u = await api.auth.verifyOtp(phone, token, meta); setUser(u); await loadProfile(u) },
    signUp: async (d) => { const r = await api.auth.signUp(d); if (r.user) { setUser(r.user); await loadProfile(r.user) } return r },
    signIn: async (d) => { const u = await api.auth.signIn(d); setUser(u); await loadProfile(u) },
    signOut: async () => { await api.auth.signOut(); setUser(null); setProfile(null) },
    refreshProfile: () => loadProfile(user),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
