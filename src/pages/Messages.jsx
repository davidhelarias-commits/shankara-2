import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import ReportModal from '../components/ReportModal'

const fmt = (iso) => {
  const d = new Date(iso)
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return d.toDateString() === new Date().toDateString() ? t : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${t}`
}

export default function Messages() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [convos, setConvos] = useState([])
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [reporting, setReporting] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const endRef = useRef(null)
  const activeId = params.get('with')
  const active = convos.find((c) => c.person.id === activeId)?.person

  const refresh = useCallback(async () => {
    setConvos(await api.listConversations(user.id))
    setLoaded(true)
    if (activeId) setMsgs(await api.listMessages(user.id, activeId))
  }, [user.id, activeId])

  useEffect(() => { setMsgs([]) }, [activeId])
  useEffect(() => {
    refresh().catch(() => {})
    const t = setInterval(() => refresh().catch(() => {}), 3000) // simple polling; swap for Supabase Realtime if preferred
    return () => clearInterval(t)
  }, [refresh])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length, activeId])

  const send = async (e) => {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setText('')
    await api.sendMessage(user.id, activeId, body)
    refresh()
  }
  const block = async () => {
    if (!window.confirm(`Block ${active.first_name}? You won't be able to message each other.`)) return
    await api.blockUser(user.id, active.id)
    setParams({})
    refresh()
  }
  const report = async (reason, details) => { await api.reportUser(user.id, active.id, reason, details); setReporting(false) }

  return (
    <main className={`mx-auto max-w-6xl md:h-[calc(100dvh_-_4rem)] md:p-4 ${activeId ? 'h-[calc(100dvh_-_4rem)]' : 'h-[calc(100dvh_-_8rem_-_env(safe-area-inset-bottom))]'}`}>
      <div className="grid h-full overflow-hidden bg-white md:grid-cols-[320px_1fr] md:rounded-[2rem] md:border md:border-charcoal/10 md:shadow-xl">
        <aside className={`${activeId ? 'hidden md:flex' : 'flex'} min-h-0 flex-col overflow-y-auto border-r border-charcoal/10`}>
          <h1 className="px-5 py-4 text-2xl font-semibold">Messages</h1>
          {loaded && convos.length === 0 && (
            <p className="px-5 text-sm text-charcoal-soft">No connections yet. <Link to="/discover" className="font-semibold text-burgundy">Find people</Link> who share your interests.</p>
          )}
          {convos.map(({ person, last }) => (
            <button key={person.id} onClick={() => setParams({ with: person.id })} className={`flex items-center gap-3 px-5 py-4 text-left transition hover:bg-cream ${person.id === activeId ? 'bg-burgundy-100' : ''}`}>
              <Avatar name={person.first_name} size={46} src={person.avatar_url} />
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2"><span className="font-semibold">{person.first_name}</span>{last && <span className="text-xs text-charcoal-soft">{fmt(last.at)}</span>}</span>
                <span className="block truncate text-sm text-charcoal-soft">{last ? last.body : 'Say hello'}</span>
              </span>
            </button>
          ))}
        </aside>

        <section className={`${activeId ? 'flex' : 'hidden md:flex'} min-h-0 flex-col`}>
          {!active ? (
            <div className="grid flex-1 place-items-center p-6 text-center text-charcoal-soft"><p className="font-serif text-xl">Pick a conversation to start chatting.</p></div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-charcoal/10 px-4 py-3">
                <button className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-xl md:hidden" aria-label="Back" onClick={() => setParams({})}>←</button>
                <Avatar name={active.first_name} size={40} src={active.avatar_url} />
                <div className="flex-1"><p className="font-semibold leading-tight">{active.first_name}</p><p className="text-xs text-charcoal-soft">{active.hometown}</p></div>
                <button className="min-h-[44px] px-2 text-xs text-charcoal-soft hover:text-burgundy" onClick={() => setReporting(true)}>Report</button>
                <button className="min-h-[44px] px-2 text-xs text-charcoal-soft hover:text-burgundy" onClick={block}>Block</button>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto bg-cream/60 p-4">
                {msgs.length === 0 && <p className="pt-6 text-center text-sm text-charcoal-soft">You're connected. Start with something you both enjoy.</p>}
                {msgs.map((m) => {
                  const me = m.from === user.id
                  return (
                    <div key={m.id} className={`flex flex-col ${me ? 'items-end' : 'items-start'}`}>
                      <p className={`max-w-[80%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 text-sm ${me ? 'rounded-br-md bg-burgundy text-white' : 'rounded-bl-md bg-white shadow-sm'}`}>{m.body}</p>
                      <span className="mt-1 px-2 text-[11px] text-charcoal-soft">{fmt(m.at)}</span>
                    </div>
                  )
                })}
                <div ref={endRef} />
              </div>
              <form onSubmit={send} className="flex gap-2 border-t border-charcoal/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <input className="input" placeholder={`Message ${active.first_name}`} aria-label="Message" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
                <button className="btn-primary" disabled={!text.trim()}>Send</button>
              </form>
            </>
          )}
        </section>
      </div>
      {reporting && <ReportModal name={active.first_name} onSubmit={report} onClose={() => setReporting(false)} />}
    </main>
  )
}
