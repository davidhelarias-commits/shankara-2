import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, profile, signOut, isDemo } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const links = user
    ? [['/discover', 'Discover'], ['/messages', 'Messages'], ['/safety', 'Safety'], ...(profile?.role === 'moderator' ? [['/moderation', 'Moderation']] : []), ['/create-profile', 'My profile']]
    : [['/safety', 'Safety']]
  const cls = ({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-burgundy-100 text-burgundy' : 'hover:text-burgundy'}`
  const out = async () => { await signOut(); nav('/') }

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-cream/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {!user && <a href="/#how" className="px-3.5 py-2 text-sm font-medium hover:text-burgundy">How it works</a>}
          {links.map(([to, l]) => <NavLink key={to} to={to} className={cls}>{l}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {isDemo && <span className="rounded-full bg-charcoal px-2.5 py-1 text-xs font-semibold text-cream">Demo mode</span>}
          {user ? <button className="btn-ghost" onClick={out}>Sign out</button> : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/signup" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
        <button className="rounded-full p-2 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
        </button>
      </div>
      {open && (
        <div className="animate-pop space-y-1 border-t border-charcoal/10 bg-cream px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {!user && <a href="/#how" className="block rounded-xl px-3 py-2.5 text-sm font-medium">How it works</a>}
          {links.map(([to, l]) => <NavLink key={to} to={to} className="block rounded-xl px-3 py-2.5 text-sm font-medium">{l}</NavLink>)}
          <div className="flex gap-2 pt-2">
            {user ? <button className="btn-ghost flex-1" onClick={out}>Sign out</button> : (
              <>
                <Link to="/login" className="btn-ghost flex-1">Log in</Link>
                <Link to="/signup" className="btn-primary flex-1">Get started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
