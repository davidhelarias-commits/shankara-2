import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="SHANKARA home">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#6B1B34" />
        <path d="M26 13.5c-1.6-2-4.2-2.8-6.4-2.2-2.5.7-3.9 2.6-3.6 4.7.3 2.4 2.5 3.3 4.6 3.9 2.2.6 4.3 1.4 4.5 3.7.2 2.3-1.9 4-4.6 4.1-2.2.1-4.2-.8-5.5-2.4" stroke="#FBF6EE" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="29" cy="28" r="2" fill="#E9DCC6" />
      </svg>
      <span className={`font-serif text-base font-semibold sm:text-xl tracking-[.1em] sm:tracking-[.16em] ${light ? 'text-cream' : 'text-burgundy'}`}>SHANKARA</span>
    </Link>
  )
}
