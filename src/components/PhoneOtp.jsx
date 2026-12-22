import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const CODES = ['+91', '+1', '+44', '+61', '+65', '+971']

// Phone sign-in with a 6-digit SMS code. Works for both sign-up and login.
export default function PhoneOtp({ meta = {}, validate, onDone, hint }) {
  const { sendOtp, verifyOtp, isDemo } = useAuth()
  const [code, setCode] = useState('+91')
  const [num, setNum] = useState('')
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [wait, setWait] = useState(0)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const digits = num.replace(/\D/g, '').replace(/^0+/, '')
  const phone = `${code}${digits}`

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const send = async (e) => {
    e?.preventDefault()
    setErr('')
    const v = validate?.()
    if (v) return setErr(v)
    if (digits.length < 7) return setErr('Enter a valid phone number.')
    setBusy(true)
    try { await sendOtp(phone, meta); setSent(true); setOtp(''); setWait(30) } catch (e2) { setErr(e2.message) }
    setBusy(false)
  }
  const verify = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try { await verifyOtp(phone, otp.trim(), meta); onDone() } catch (e2) { setErr(e2.message); setBusy(false) }
  }
  const Err = () => err ? <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-2.5 text-sm text-burgundy-700">{err}</p> : null

  if (!sent) return (
    <form onSubmit={send} className="space-y-4">
      <div>
        <label className="label" htmlFor="ph">Phone number</label>
        <div className="flex gap-2">
          <select aria-label="Country code" className="input !w-24 shrink-0 !px-3" value={code} onChange={(e) => setCode(e.target.value)}>{CODES.map((c) => <option key={c}>{c}</option>)}</select>
          <input id="ph" type="tel" inputMode="numeric" autoComplete="tel-national" className="input" placeholder="98765 43210" value={num} onChange={(e) => setNum(e.target.value)} />
        </div>
        <p className="mt-1 text-xs text-charcoal-soft">{hint || "We'll text you a 6-digit code."}</p>
        {isDemo && <p className="mt-1 text-xs font-semibold text-burgundy">Demo mode: no SMS is sent. Use code 123456.</p>}
      </div>
      <Err />
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
    </form>
  )

  return (
    <form onSubmit={verify} className="space-y-4">
      <div>
        <label className="label" htmlFor="otp">Enter the 6-digit code sent to {phone}</label>
        <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="input text-center text-2xl tracking-[.4em]" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus />
        {isDemo && <p className="mt-1 text-xs font-semibold text-burgundy">Demo mode: the code is 123456.</p>}
      </div>
      <Err />
      <button className="btn-primary w-full" disabled={busy || otp.length < 6}>{busy ? 'Checking…' : 'Verify and continue'}</button>
      <div className="flex justify-between text-sm">
        <button type="button" className="min-h-[44px] font-semibold text-burgundy" onClick={() => { setSent(false); setErr('') }}>Change number</button>
        <button type="button" className="min-h-[44px] font-semibold text-burgundy disabled:opacity-50" disabled={wait > 0 || busy} onClick={send}>{wait > 0 ? `Resend in ${wait}s` : 'Resend code'}</button>
      </div>
    </form>
  )
}
