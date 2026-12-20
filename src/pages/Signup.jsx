import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'
import { isEligible } from '../lib/age'
import { MIN_AGE } from '../lib/constants'

export default function Signup() {
  const { signUp, isDemo } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ first_name: '', email: '', password: '', birth_date: '', agree: false })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!isEligible(f.birth_date)) return setErr(`SHANKARA is for members aged ${MIN_AGE} and over.`)
    if (f.password.length < 8) return setErr('Use at least 8 characters for your password.')
    setBusy(true)
    try {
      const r = await signUp(f)
      r.confirm ? setSent(true) : nav('/create-profile')
    } catch (e2) { setErr(e2.message) }
    setBusy(false)
  }

  if (sent) return <AuthShell title="Check your email" subtitle={`We sent a confirmation link to ${f.email}. Open it, then log in to finish your profile.`} footer={<Link className="font-semibold text-burgundy" to="/login">Go to log in</Link>} />

  return (
    <AuthShell title="Create your account" subtitle={isDemo ? 'Demo mode: nothing leaves this browser.' : 'It takes a minute. You choose what others see.'}
      footer={<>Already a member? <Link className="font-semibold text-burgundy" to="/login">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="fn">First name</label><input id="fn" className="input" required maxLength={40} value={f.first_name} onChange={set('first_name')} /></div>
        <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" className="input" required value={f.email} onChange={set('email')} /></div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" required minLength={8} value={f.password} onChange={set('password')} /></div>
        <div>
          <label className="label" htmlFor="dob">Date of birth</label>
          <input id="dob" type="date" className="input" required max={new Date().toISOString().slice(0, 10)} value={f.birth_date} onChange={set('birth_date')} />
          <p className="mt-1 text-xs text-charcoal-soft">Never shown to others. We display your age only.</p>
        </div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" required className="mt-1 accent-burgundy" checked={f.agree} onChange={set('agree')} />
          <span>I'm {MIN_AGE} or over and agree to the <Link to="/safety" className="font-semibold text-burgundy">community guidelines</Link>.</span></label>
        {err && <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-2.5 text-sm text-burgundy-700">{err}</p>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthShell>
  )
}
