import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import MethodTabs from '../components/MethodTabs'
import PhoneOtp from '../components/PhoneOtp'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn, isDemo } = useAuth()
  const nav = useNavigate()
  const [method, setMethod] = useState('email')
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try { await signIn(f); nav('/discover') } catch (e2) { setErr(e2.message) }
    setBusy(false)
  }
  return (
    <AuthShell title="Welcome back" subtitle={isDemo ? 'Demo mode: any email and password works. Phone code is 123456.' : 'Log in with your email or your phone number.'}
      footer={<>New here? <Link className="font-semibold text-burgundy" to="/signup">Create an account</Link></>}>
      <MethodTabs value={method} onChange={(m) => { setMethod(m); setErr('') }} />
      {method === 'email' ? (
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" inputMode="email" autoComplete="email" className="input" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" className="input" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          {err && <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-2.5 text-sm text-burgundy-700">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
      ) : (
        <PhoneOtp onDone={() => nav('/discover')} hint="New number? We'll create your account and ask for your details next." />
      )}
    </AuthShell>
  )
}
