import { NavLink, Link, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'

// Slim top bar. On phones, signed-in navigation lives in the bottom tab bar (BottomNav).
export default function Navbar() {
  const { user, profile, signOut, isDemo } = useAuth()
  const nav = useNavigate()
  const links = user
    ? [['/discover', 'Discover'], ['/messages', 'Messages'], ['/safety', 'Safety'], ...(profile?.role === 'moderator' ? [['/moderation', 'Moderation']] : []), ['/create-profile', 'My profile']]
    : [['/safety', 'Safety']]
  const cls = ({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-burgundy-100 text-burgundy' : 'hover:text-burgundy'}`
  const out = async () => { await signOut(); nav('/') }

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-cream/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {!user && <a href="/#how" className="px-3.5 py-2 text-sm font-medium hover:text-burgundy">How it works</a>}
          {links.map(([to, l]) => <NavLink key={to} to={to} className={cls}>{l}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          {isDemo && <span className="hidden rounded-full bg-charcoal px-2.5 py-1 text-xs font-semibold text-cream sm:inline">Demo mode</span>}
          {user ? <button className="btn-ghost !px-4" onClick={out}>Sign out</button> : (
            <>
              <Link to="/login" className="btn-ghost !px-4">Log in</Link>
              <Link to="/signup" className="btn-primary !px-4"><span className="sm:hidden">Join</span><span className="hidden sm:inline">Get started</span></Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
