import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Icon = ({ children }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const icons = {
  discover: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  messages: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  safety: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  moderation: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
}

// Phone-style tab bar. Hidden on desktop, and while a chat is open so the message box sits at the bottom.
export default function BottomNav() {
  const { user, profile } = useAuth()
  const { pathname, search } = useLocation()
  if (!user || !profile) return null
  if (pathname === '/messages' && search.includes('with=')) return null
  const items = [
    ['/discover', 'Discover', 'discover'],
    ['/messages', 'Messages', 'messages'],
    ['/create-profile', 'Profile', 'profile'],
    ...(profile.role === 'moderator' ? [['/moderation', 'Moderate', 'moderation']] : []),
    ['/safety', 'Safety', 'safety'],
  ]
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-charcoal/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
      <ul className="flex">
        {items.map(([to, label, ic]) => (
          <li key={to} className="flex-1">
            <NavLink to={to} className={({ isActive }) => `flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${isActive ? 'text-burgundy' : 'text-charcoal-soft'}`}>
              <Icon>{icons[ic]}</Icon>{label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
