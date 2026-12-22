import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Safety from './pages/Safety'
import Login from './pages/Login'
import Signup from './pages/Signup'
import CreateProfile from './pages/CreateProfile'
import Discover from './pages/Discover'
import Messages from './pages/Messages'
import Moderation from './pages/Moderation'

function Guard({ children, profile = true, mod = false }) {
  const { user, profile: p, profileError, loading, refreshProfile, signOut } = useAuth()
  if (loading) return <div className="grid h-[60vh] place-items-center text-charcoal-soft">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (profileError) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-3xl border border-charcoal/10 bg-white p-6">
          <h1 className="text-2xl font-semibold">We couldn't load your profile</h1>
          <p className="mt-3 break-words rounded-xl bg-burgundy-100 p-3 text-sm text-burgundy-700">{profileError}</p>
          <p className="mt-3 text-sm text-charcoal-soft">This usually means the database setup is incomplete. In Supabase, open SQL Editor and run the whole of <code>supabase/schema.sql</code>, then try again.</p>
          <div className="mt-5 flex gap-2"><button className="btn-primary flex-1" onClick={refreshProfile}>Try again</button><button className="btn-ghost flex-1" onClick={signOut}>Sign out</button></div>
        </div>
      </main>
    )
  }
  if (profile && !p) return <Navigate to="/create-profile" replace state={{ notice: true }} />
  if (mod && p?.role !== 'moderator') return <Navigate to="/discover" replace />
  return children
}

export default function App() {
  const { user, profile } = useAuth()
  const { pathname, search } = useLocation()
  const chatOpen = pathname === '/messages' && search.includes('with=')
  const hasTabBar = user && profile && !chatOpen
  return (
    <div className={hasTabBar ? 'pb-[calc(4rem_+_env(safe-area-inset-bottom))] md:pb-0' : ''}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/create-profile" element={<Guard profile={false}><CreateProfile /></Guard>} />
        <Route path="/discover" element={<Guard><Discover /></Guard>} />
        <Route path="/messages" element={<Guard><Messages /></Guard>} />
        <Route path="/moderation" element={<Guard mod><Moderation /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </div>
  )
}
