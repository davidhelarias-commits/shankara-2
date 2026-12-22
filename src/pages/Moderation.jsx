import { useEffect, useState } from 'react'
import * as api from '../lib/api'

export default function Moderation() {
  const [tab, setTab] = useState('verification')
  const [reports, setReports] = useState(null)
  const [vers, setVers] = useState(null)
  const [filter, setFilter] = useState('open')
  const [vFilter, setVFilter] = useState('pending')
  const [err, setErr] = useState('')

  const load = () => {
    api.listReports().then(setReports).catch((e) => setErr(e.message))
    api.listVerifications().then(setVers).catch((e) => setErr(e.message))
  }
  useEffect(() => { load() }, [])

  const act = async (r, status, suspend = false) => {
    try { await api.resolveReport(r.id, status, suspend ? r.reported_id : null); load() } catch (e) { setErr(e.message) }
  }
  const review = async (v, approve) => {
    let note = ''
    if (!approve) { note = window.prompt('Reason for rejecting (shown to the member):', 'The document was unclear or did not show Shankara University.'); if (note === null) return }
    try { await api.reviewVerification(v.user_id, approve, note); load() } catch (e) { setErr(e.message) }
  }

  const shownR = (reports || []).filter((r) => filter === 'all' || r.status === filter)
  const shownV = (vers || []).filter((v) => vFilter === 'all' || v.status === vFilter)
  const pendingCount = (vers || []).filter((v) => v.status === 'pending').length

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <h1 className="text-3xl font-semibold text-burgundy sm:text-4xl">Moderation</h1>
      <p className="mt-2 text-charcoal-soft">Verify members and keep the community safe.</p>
      <div className="mt-6 flex gap-2">
        <button onClick={() => setTab('verification')} className={`chip ${tab === 'verification' ? 'chip-on' : ''}`}>Verification{pendingCount ? ` (${pendingCount})` : ''}</button>
        <button onClick={() => setTab('reports')} className={`chip ${tab === 'reports' ? 'chip-on' : ''}`}>Reports</button>
      </div>
      {err && <p className="mt-6 rounded-xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-700">{err}</p>}

      {tab === 'verification' ? (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((s) => <button key={s} onClick={() => setVFilter(s)} className={`chip capitalize ${vFilter === s ? 'chip-on' : ''}`}>{s}</button>)}
          </div>
          <p className="mt-4 text-xs text-charcoal-soft">These documents are private. Check the document shows Shankara University and matches the member, then approve or reject. Do not share or download them.</p>
          <div className="mt-4 space-y-4">
            {vers && shownV.length === 0 && <p className="rounded-3xl border border-dashed border-charcoal/20 p-8 text-center text-charcoal-soft">Nothing to review here.</p>}
            {shownV.map((v) => (
              <article key={v.id} className="rounded-3xl border border-charcoal/10 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold">{v.first_name} <span className="text-sm font-normal text-charcoal-soft">from {v.hometown}</span></h2>
                  <span className="text-xs text-charcoal-soft">{new Date(v.created_at).toLocaleString()}</span>
                </div>
                <p className="mt-1 text-sm font-medium text-burgundy">{v.doc_type}</p>
                <div className="mt-3">
                  {v.url && !v.isPdf && <a href={v.url} target="_blank" rel="noreferrer"><img src={v.url} alt={`${v.doc_type} from ${v.first_name}`} className="max-h-72 w-full rounded-2xl border border-charcoal/10 object-contain bg-cream" /></a>}
                  {v.url && v.isPdf && <a href={v.url} target="_blank" rel="noreferrer" className="btn-ghost">Open PDF</a>}
                  {!v.url && <p className="text-sm text-charcoal-soft">Demo upload: {v.file_name}</p>}
                </div>
                {v.status === 'pending'
                  ? <div className="mt-4 flex gap-2"><button className="btn-primary" onClick={() => review(v, true)}>Approve</button><button className="btn-ghost" onClick={() => review(v, false)}>Reject</button></div>
                  : <p className="mt-3 text-xs font-semibold capitalize text-charcoal-soft">{v.status}</p>}
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mt-5 flex gap-2">
            {['open', 'resolved', 'dismissed', 'all'].map((s) => <button key={s} onClick={() => setFilter(s)} className={`chip capitalize ${filter === s ? 'chip-on' : ''}`}>{s}</button>)}
          </div>
          <div className="mt-6 space-y-4">
            {reports && shownR.length === 0 && <p className="rounded-3xl border border-dashed border-charcoal/20 p-8 text-center text-charcoal-soft">Nothing to review here.</p>}
            {shownR.map((r) => (
              <article key={r.id} className="rounded-3xl border border-charcoal/10 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold">{r.reported_name} <span className="text-sm font-normal text-charcoal-soft">reported by {r.reporter_name}</span></h2>
                  <span className="text-xs text-charcoal-soft">{new Date(r.created_at).toLocaleString()}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-burgundy">{r.reason}</p>
                {r.details && <p className="mt-1 text-sm text-charcoal-soft">{r.details}</p>}
                {r.status === 'open' ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="btn-ghost" onClick={() => act(r, 'dismissed')}>Dismiss</button>
                    <button className="btn-ghost" onClick={() => act(r, 'resolved')}>Mark resolved</button>
                    <button className="btn-primary" onClick={() => window.confirm(`Suspend ${r.reported_name}?`) && act(r, 'resolved', true)}>Suspend member</button>
                  </div>
                ) : <p className="mt-3 text-xs font-semibold capitalize text-charcoal-soft">{r.status}</p>}
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
