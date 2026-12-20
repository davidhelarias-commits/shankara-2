import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-cream/70">A calmer place to meet people who share what you love. For friendship, never for dating.</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Explore</p>
          <Link className="block text-cream/70 hover:text-white" to="/signup">Get started</Link>
          <a className="block text-cream/70 hover:text-white" href="/#how">How it works</a>
          <Link className="block text-cream/70 hover:text-white" to="/safety">Safety and privacy</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Community</p>
          <p className="text-cream/70">Members must be 18 or over.</p>
          <p className="text-cream/70">Report anything, any time.</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-cream/50">© {new Date().getFullYear()} SHANKARA. All rights reserved.</p>
    </footer>
  )
}
