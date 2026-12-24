import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import SafeImg from './SafeImg'

const Pin = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export default function ProfileCard({ p, mine = [], onLike, onReport, onBlock, compact = false, style, className = '' }) {
  const shared = p.hobbies.filter((h) => mine.includes(h))
  return (
    <article style={style} className={`flex flex-col overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white shadow-[0_10px_40px_-18px_rgba(107,27,52,.35)] transition duration-300 hover:shadow-[0_18px_50px_-18px_rgba(107,27,52,.45)] ${className}`}>
      <div className="flex items-center gap-4 bg-gradient-to-br from-burgundy-100 to-cream-100 p-5">
        <Avatar name={p.first_name} size={compact ? 56 : 72} src={p.avatar_url} />
        <div className="min-w-0">
          <h3 className="text-2xl font-semibold leading-tight">{p.first_name}, {p.age}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-charcoal-soft"><Pin />From {p.hometown}</p>
          <span className="mt-1.5 inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-burgundy">✓ Verified student</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        {!compact && p.photos?.length > 0 && (
          <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" role="list" aria-label={`${p.first_name}'s photos`}>
            {p.photos.map((ph, i) => (
              <figure role="listitem" key={i} className="relative aspect-[4/5] w-[85%] shrink-0 sm:w-[78%] snap-center overflow-hidden rounded-3xl bg-cream-100">
                <SafeImg src={ph.url} alt={ph.caption} className="h-full w-full object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/80 to-transparent p-4 pt-14 font-serif text-[15px] leading-snug text-white">{ph.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}
        <p className="text-sm leading-relaxed">{p.bio}</p>
        <div className="flex flex-wrap gap-1.5">
          {p.hobbies.map((h) => (
            <span key={h} className={`rounded-full px-3 py-1 text-xs font-medium ${shared.includes(h) ? 'bg-burgundy text-white' : 'bg-cream-100'}`}>{h}</span>
          ))}
        </div>
        {!compact && (
          <div className="space-y-2">
            {p.prompts.map((x, i) => (
              <div key={i} className="rounded-2xl bg-cream p-3.5">
                <p className="text-xs font-semibold text-burgundy">{x.q}</p>
                <p className="mt-1 font-serif text-[15px] leading-snug">{x.a}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-charcoal-soft">
          Open to <span className="font-medium text-charcoal">{p.preference.toLowerCase()}</span>
          {shared.length > 0 && <>, {shared.length} shared {shared.length === 1 ? 'interest' : 'interests'}</>}
        </p>
        <div className="mt-auto flex">
          {compact ? (
            <Link to="/signup" className="btn-primary flex-1">Connect</Link>
          ) : p.matched ? (
            <Link to={`/messages?with=${p.id}`} className="btn-primary flex-1">Message</Link>
          ) : (
            <button onClick={() => onLike?.(p)} disabled={p.liked} className={`${p.liked ? 'btn-ghost' : 'btn-primary'} flex-1`}>
              {p.liked ? 'Request sent' : 'Connect'}
            </button>
          )}
        </div>
        {onReport && (
          <div className="flex justify-between text-xs text-charcoal-soft">
            <button onClick={() => onReport(p)} className="-ml-2 min-h-[44px] px-2 hover:text-burgundy">Report</button>
            <button onClick={() => onBlock(p)} className="-mr-2 min-h-[44px] px-2 hover:text-burgundy">Block</button>
          </div>
        )}
      </div>
    </article>
  )
}
