import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import MethodTabs from '../components/MethodTabs'
import PhoneOtp from '../components/PhoneOtp'
import { useAuth } from '../context/AuthContext'
import { isEligible } from '../lib/age'
import { MIN_AGE } from '../lib/constants'

export default function Signup() {
  const { signUp, isDemo } = useAuth()
  const nav = useNavigate()
  const [method, setMethod] = useState('email')
  const [f, setF] = useState({ first_name: '', email: '', password: '', birth_date: '', agree: false })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const checkCommon = () => {
    if (!f.first_name.trim()) return 'Enter your first name.'
    if (!isEligible(f.birth_date)) return `SHANKARA is for members aged ${MIN_AGE} and over.`
    if (!f.agree) return 'Please accept the community guidelines to continue.'
    return null
  }
  const submitEmail = async (e) => {
    e.preventDefault()
    setErr('')
    const v = checkCommon()
    if (v) return setErr(v)
    if (f.password.length < 8) return setErr('Use at least 8 characters for your password.')
    setBusy(true)
    try {
      const r = await signUp({ ...f, first_name: f.first_name.trim() })
      r.confirm ? setSent(true) : nav('/create-profile')
    } catch (e2) { setErr(e2.message) }
    setBusy(false)
  }

  if (sent) return <AuthShell title="Check your email" subtitle={`We sent a confirmation link to ${f.email}. Open it, then log in to finish your profile.`} footer={<Link className="font-semibold text-burgundy" to="/login">Go to log in</Link>} />

  return (
    <AuthShell title="Create your account" subtitle={isDemo ? 'Demo mode: nothing leaves this browser.' : 'Join with your email or your phone number.'}
      footer={<>Already a member? <Link className="font-semibold text-burgundy" to="/login">Log in</Link></>}>
      <MethodTabs value={method} onChange={(m) => { setMethod(m); setErr('') }} />
      <div className="space-y-4">
        <div><label className="label" htmlFor="fn">First name</label><input id="fn" className="input" autoComplete="given-name" maxLength={40} value={f.first_name} onChange={set('first_name')} /></div>
        <div>
          <label className="label" htmlFor="dob">Date of birth</label>
          <input id="dob" type="date" className="input" max={new Date().toISOString().slice(0, 10)} value={f.birth_date} onChange={set('birth_date')} />
          <p className="mt-1 text-xs text-charcoal-soft">Never shown to others. We display your age only.</p>
        </div>
        <label className="flex items-start gap-3 py-1 text-sm"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-burgundy" checked={f.agree} onChange={set('agree')} />
          <span>I'm {MIN_AGE} or over and agree to the <Link to="/safety" className="font-semibold text-burgundy">community guidelines</Link>.</span></label>

        {method === 'email' ? (
          <form onSubmit={submitEmail} className="space-y-4">
            <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" inputMode="email" autoComplete="email" className="input" required value={f.email} onChange={set('email')} /></div>
            <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="new-password" className="input" required minLength={8} value={f.password} onChange={set('password')} /></div>
            {err && <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-2.5 text-sm text-burgundy-700">{err}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          </form>
        ) : (
          <PhoneOtp meta={{ first_name: f.first_name.trim(), birth_date: f.birth_date }} validate={checkCommon} onDone={() => nav('/create-profile')} />
        )}
      </div>
    </AuthShell>
  )
}
