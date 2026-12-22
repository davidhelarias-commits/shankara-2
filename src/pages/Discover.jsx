import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { HOBBIES, PREFERENCES } from '../lib/constants'
import ProfileCard from '../components/ProfileCard'
import ReportModal from '../components/ReportModal'

export default function Discover() {
  const { user, profile } = useAuth()
  const [people, setPeople] = useState(null)
  const [sel, setSel] = useState([])
  const [pref, setPref] = useState('Any')
  const [q, setQ] = useState('')
  const [toast, setToast] = useState('')
  const [reporting, setReporting] = useState(null)
  const [err, setErr] = useState('')
  const mine = profile.hobbies || []

  useEffect(() => { api.listDiscover(user.id).then(setPeople).catch((e) => setErr(e.message)) }, [user.id])
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 3000) }
  const toggle = (h) => setSel((s) => (s.includes(h) ? s.filter((x) => x !== h) : [...s, h]))

  const shown = useMemo(() => {
    if (!people) return []
    const t = q.trim().toLowerCase()
    return people
      .filter((p) => (pref === 'Any' || p.preference === pref) && (!sel.length || sel.some((h) => p.hobbies.includes(h))) && (!t || p.hometown.toLowerCase().includes(t) || p.first_name.toLowerCase().includes(t)))
      .map((p) => ({ p, score: p.hobbies.filter((h) => mine.includes(h)).length }))
      .sort((a, b) => b.score - a.score).map((x) => x.p)
  }, [people, sel, pref, q, mine])

  const like = async (p) => {
    try {
      const { matched } = await api.likeUser(user.id, p.id)
      setPeople((ps) => ps.map((x) => (x.id === p.id ? { ...x, liked: true, matched } : x)))
      flash(matched ? `You and ${p.first_name} are connected. Say hello!` : `Request sent to ${p.first_name}.`)
    } catch (e) { flash(e.message) }
  }
  const block = async (p) => {
    if (!window.confirm(`Block ${p.first_name}? You won't see each other again.`)) return
    await api.blockUser(user.id, p.id)
    setPeople((ps) => ps.filter((x) => x.id !== p.id))
    flash(`${p.first_name} is blocked.`)
  }
  const report = async (reason, details) => {
    await api.reportUser(user.id, reporting.id, reason, details)
    setReporting(null)
    flash('Report sent. Thank you.')
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <h1 className="text-3xl font-semibold text-burgundy sm:text-4xl">Discover</h1>
      <p className="mt-2 text-charcoal-soft">People who share your interests come first.</p>

      {profile.is_private && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-burgundy-100 px-5 py-3 text-sm text-burgundy-700">
          <span>Your profile is private, so nobody can find you yet.</span>
          <Link to="/create-profile" className="font-semibold underline">Show me in Discover</Link>
        </div>
      )}

      {profile.verification_status !== 'approved' && (
        <div className="mt-5 rounded-2xl bg-cream-100 px-5 py-3 text-sm">
          {profile.verification_status === 'rejected'
            ? <>Your verification was not approved{profile.verification_note ? `: ${profile.verification_note}` : '.'} <Link to="/create-profile" className="font-semibold text-burgundy underline">Upload a new document</Link></>
            : 'Your Shankara University proof is being reviewed. You can browse and connect as soon as you are approved.'}
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input className="input" placeholder="Search by name or hometown" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="Connection preference" value={pref} onChange={(e) => setPref(e.target.value)}>
          <option>Any</option>{PREFERENCES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {HOBBIES.map((h) => <button key={h} aria-pressed={sel.includes(h)} onClick={() => toggle(h)} className={`chip ${sel.includes(h) ? 'chip-on' : ''}`}>{h}</button>)}
        {sel.length > 0 && <button onClick={() => setSel([])} className="shrink-0 px-2 text-sm font-semibold text-burgundy">Clear</button>}
      </div>

      {err && <p className="mt-8 rounded-xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-700">{err}</p>}
      {!people && !err && <p className="mt-10 text-charcoal-soft">Loading people…</p>}
      {people && shown.length === 0 && profile.verification_status === 'approved' && (
        <div className="mt-10 rounded-3xl border border-dashed border-charcoal/20 p-10 text-center">
          <p className="font-serif text-xl">No one matches those filters yet.</p>
          <button className="btn-ghost mt-4" onClick={() => { setSel([]); setPref('Any'); setQ('') }}>Reset filters</button>
        </div>
      )}
      <div className="mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => (
          <ProfileCard key={p.id} p={p} mine={mine} onLike={like} onReport={setReporting} onBlock={block} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }} />
        ))}
      </div>

      {toast && <div role="status" className="fixed bottom-[calc(5rem_+_env(safe-area-inset-bottom))] left-1/2 w-max max-w-[90vw] text-center md:bottom-6 z-50 -translate-x-1/2 animate-pop rounded-full bg-charcoal px-6 py-3 text-sm text-cream shadow-xl">{toast}</div>}
      {reporting && <ReportModal name={reporting.first_name} onSubmit={report} onClose={() => setReporting(null)} />}
    </main>
  )
}
