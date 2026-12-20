import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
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
  const { user, profile: p, loading } = useAuth()
  if (loading) return <div className="grid h-[60vh] place-items-center text-charcoal-soft">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (profile && !p) return <Navigate to="/create-profile" replace />
  if (mod && p?.role !== 'moderator') return <Navigate to="/discover" replace />
  return children
}

export default function App() {
  return (
    <>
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
    </>
  )
}
