import { useState } from 'react'

const REASONS = ['Harassment or bullying', 'Fake profile or impersonation', 'Inappropriate or sexual content', 'Spam or scam', 'Underage user', 'Sharing private information', 'Something else']

export default function ReportModal({ name, onSubmit, onClose }) {
  const [reason, setReason] = useState(REASONS[0])
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-charcoal/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-md animate-pop rounded-3xl bg-white p-6 shadow-2xl">
        <h3 className="text-2xl font-semibold">Report {name}</h3>
        <p className="mt-1 text-sm text-charcoal-soft">Moderators review every report. {name} won't be told who reported them.</p>
        <label className="label mt-5" htmlFor="reason">Reason</label>
        <select id="reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <label className="label mt-4" htmlFor="details">Details (optional)</label>
        <textarea id="details" className="input" rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy} onClick={async () => { setBusy(true); await onSubmit(reason, details) }}>Send report</button>
        </div>
      </div>
    </div>
  )
}
