import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import * as api from '../lib/api'
import { HOBBIES, PREFERENCES, PROMPT_QUESTIONS, MIN_AGE, DOC_TYPES, CAPTION_IDEAS, MIN_PHOTOS, MAX_PHOTOS, UNIVERSITY } from '../lib/constants'
import { isEligible } from '../lib/age'
import Avatar from '../components/Avatar'
import SafeImg from '../components/SafeImg'
import { compressImage } from '../lib/images'

const MAX_DOC_MB = 8

function Section({ title, hint, children }) {
  return (
    <section className="space-y-3"><div><h2 className="text-xl font-semibold">{title}</h2>{hint && <p className="mt-0.5 text-xs text-charcoal-soft">{hint}</p>}</div>{children}</section>
  )
}

export default function CreateProfile() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const nav = useNavigate()
  const notice = useLocation().state?.notice
  const isNew = !profile
  const status = profile?.verification_status
  const needsDoc = isNew || status === 'rejected'
  const metaDob = user.user_metadata?.birth_date

  const [f, setF] = useState({
    first_name: profile?.first_name || user.user_metadata?.first_name || '',
    hometown: profile?.hometown || '',
    bio: profile?.bio || '',
    hobbies: profile?.hobbies || [],
    answers: PROMPT_QUESTIONS.map((q, i) => profile?.prompts?.[i]?.a || ''),
    preference: profile?.preference || PREFERENCES[0],
    visible: profile ? !profile.is_private : false,
  })
  const [avatar, setAvatar] = useState(profile?.avatar_url ? { url: profile.avatar_url, path: profile.avatar_path } : null)
  const [photos, setPhotos] = useState((profile?.photos || []).map((p, i) => ({ key: `e${i}`, url: p.url, path: p.path, caption: p.caption })))
  const [dob, setDob] = useState(metaDob || '')
  const [docType, setDocType] = useState(DOC_TYPES[0])
  const [doc, setDoc] = useState(null)
  const [consent, setConsent] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [prep, setPrep] = useState(false)

  const toggle = (h) => setF((s) => ({ ...s, hobbies: s.hobbies.includes(h) ? s.hobbies.filter((x) => x !== h) : [...s.hobbies, h] }))
  // Photos are read and shrunk the moment they are picked, so an unreadable photo is reported straight away.
  const BAD_PHOTO = 'That photo could not be read. Please pick a JPG or PNG photo saved on your phone.'
  const pickAvatar = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setErr('')
    setPrep(true)
    try { const blob = await compressImage(file); setAvatar({ url: URL.createObjectURL(blob), file: blob }) } catch (e2) { setErr(e2.message || BAD_PHOTO) }
    setPrep(false)
  }
  const addPhotos = async (e) => {
    const files = [...e.target.files].slice(0, MAX_PHOTOS - photos.length)
    e.target.value = ''
    setErr('')
    const added = []
    setPrep(true)
    for (const [i, file] of files.entries()) {
      try { const blob = await compressImage(file); added.push({ key: `n${Date.now()}${i}`, url: URL.createObjectURL(blob), file: blob, caption: '' }) } catch (e2) { setErr(e2.message || BAD_PHOTO) }
    }
    setPhotos((ps) => [...ps, ...added])
    setPrep(false)
  }
  const setCaption = (key, caption) => setPhotos((ps) => ps.map((p) => (p.key === key ? { ...p, caption } : p)))
  const removePhoto = (key) => setPhotos((ps) => ps.filter((p) => p.key !== key))
  const suggest = (key) => setCaption(key, CAPTION_IDEAS[Math.floor(Math.random() * CAPTION_IDEAS.length)])

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (isNew && !isEligible(dob)) return setErr(`SHANKARA is for members aged ${MIN_AGE} and over.`)
    if (!avatar) return setErr('Add a profile photo.')
    if (photos.length < MIN_PHOTOS) return setErr(`Add at least ${MIN_PHOTOS} photos to your profile.`)
    if (photos.some((p) => !p.caption.trim())) return setErr('Give every photo a caption.')
    if (f.hobbies.length < 3) return setErr('Pick at least three interests.')
    if (f.answers.some((a) => !a.trim())) return setErr('Answer all three prompts.')
    if (needsDoc && !doc) return setErr(`Upload a proof that you belong to ${UNIVERSITY}.`)
    if (doc && doc.size > MAX_DOC_MB * 1024 * 1024) return setErr(`The document must be under ${MAX_DOC_MB} MB.`)
    if (doc && !consent) return setErr('Please tick the box to allow us to review your document.')
    setBusy(true)
    try {
      const avatar_path = avatar.file ? await api.uploadPhoto(user.id, avatar.file) : avatar.path
      const items = []
      for (const p of photos) items.push({ path: p.file ? await api.uploadPhoto(user.id, p.file) : p.path, caption: p.caption.trim() })
      const docPath = doc ? await api.uploadVerificationFile(user.id, doc) : null
      await api.saveProfile(user.id, {
        first_name: f.first_name.trim(), hometown: f.hometown.trim(), bio: f.bio.trim(), hobbies: f.hobbies,
        prompts: PROMPT_QUESTIONS.map((q, i) => ({ q, a: f.answers[i].trim() })),
        preference: f.preference, is_private: !f.visible, avatar_path, photos: items,
        ...(isNew ? { birth_date: dob } : {}),
      }, isNew)
      if (docPath) await api.submitVerification(docType, docPath)
      await refreshProfile()
      nav('/discover')
    } catch (e2) { setErr(e2.message); setBusy(false) }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-12">
      {notice && isNew && <p className="mb-5 rounded-2xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-700">Finish your profile to open Discover and Messages.</p>}
      <h1 className="text-3xl font-semibold text-burgundy sm:text-4xl">{isNew ? 'Create your profile' : 'Your profile'}</h1>
      <p className="mt-2 text-charcoal-soft">Show people who you are. You control who sees it.</p>
      <form onSubmit={submit} className="mt-8 space-y-8 rounded-[2rem] border border-charcoal/10 bg-white p-5 sm:space-y-9 sm:p-8">

        <Section title="Profile photo" hint="A clear photo of you. It appears next to your name.">
          <div className="flex items-center gap-4">
            <Avatar name={f.first_name || '?'} size={88} src={avatar?.url} />
            <label className="btn-ghost cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-burgundy">
              {avatar ? 'Change photo' : 'Choose photo'}
              <input type="file" accept="image/*,.heic,.heif" className="sr-only" onChange={pickAvatar} />
            </label>
          </div>
        </Section>

        <Section title="Your photos" hint={`Add ${MIN_PHOTOS} to ${MAX_PHOTOS} photos, each with a caption people will remember.`}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {photos.map((p) => (
              <div key={p.key} className="space-y-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-cream-100">
                  <SafeImg src={p.url} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => removePhoto(p.key)} aria-label="Remove photo" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-charcoal/70 text-white hover:bg-charcoal">×</button>
                </div>
                <input className="input" placeholder="Write a caption" aria-label="Photo caption" maxLength={80} value={p.caption} onChange={(e) => setCaption(p.key, e.target.value)} />
                <button type="button" onClick={() => suggest(p.key)} className="text-xs font-semibold text-burgundy">Need an idea? Suggest a caption</button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="grid aspect-[4/5] cursor-pointer place-items-center rounded-3xl border-2 border-dashed border-charcoal/20 text-center text-sm text-charcoal-soft transition hover:border-burgundy hover:text-burgundy focus-within:outline focus-within:outline-2 focus-within:outline-burgundy">
                <span><span className="block text-3xl leading-none">+</span>Add photos<span className="block text-xs">{photos.length}/{MAX_PHOTOS}</span></span>
                <input type="file" accept="image/*,.heic,.heif" multiple className="sr-only" onChange={addPhotos} />
              </label>
            )}
          </div>
        </Section>

        <Section title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="fn">First name</label><input id="fn" className="input" required maxLength={40} value={f.first_name} onChange={(e) => setF({ ...f, first_name: e.target.value })} /></div>
            <div><label className="label" htmlFor="ht">Hometown</label><input id="ht" className="input" required maxLength={80} placeholder="e.g. Raipur, Chhattisgarh" value={f.hometown} onChange={(e) => setF({ ...f, hometown: e.target.value })} /></div>
          </div>
          <p className="text-xs text-charcoal-soft">Only your hometown is shown. Never your exact address or location.</p>
          {isNew && !metaDob && (
            <div><label className="label" htmlFor="dob">Date of birth</label><input id="dob" type="date" className="input" required value={dob} onChange={(e) => setDob(e.target.value)} /></div>
          )}
          <div>
            <label className="label" htmlFor="bio">Short bio</label>
            <textarea id="bio" className="input" rows={3} maxLength={200} required value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
            <p className="mt-1 text-right text-xs text-charcoal-soft">{f.bio.length}/200</p>
          </div>
        </Section>

        <Section title="Interests" hint="Pick at least 3.">
          <div className="flex flex-wrap gap-2">
            {HOBBIES.map((h) => <button type="button" key={h} aria-pressed={f.hobbies.includes(h)} onClick={() => toggle(h)} className={`chip ${f.hobbies.includes(h) ? 'chip-on' : ''}`}>{h}</button>)}
          </div>
        </Section>

        <Section title="Prompts">
          {PROMPT_QUESTIONS.map((q, i) => (
            <div key={q}>
              <label className="label" htmlFor={`p${i}`}>{q}</label>
              <input id={`p${i}`} className="input" maxLength={120} value={f.answers[i]} onChange={(e) => setF({ ...f, answers: f.answers.map((a, j) => (j === i ? e.target.value : a)) })} />
            </div>
          ))}
          <div>
            <label className="label" htmlFor="pref">Connection preference</label>
            <select id="pref" className="input" value={f.preference} onChange={(e) => setF({ ...f, preference: e.target.value })}>{PREFERENCES.map((p) => <option key={p}>{p}</option>)}</select>
          </div>
        </Section>

        <Section title={`Verify you're from ${UNIVERSITY}`} hint="Private. Only our verification team sees this. It is never shown on your profile.">
          {status === 'approved' && <p className="rounded-2xl bg-cream p-4 text-sm font-medium text-burgundy">✓ You are verified.</p>}
          {status === 'pending' && <p className="rounded-2xl bg-cream p-4 text-sm">Your document is being reviewed. You will appear in Discover once approved.</p>}
          {status === 'rejected' && <p className="rounded-2xl bg-burgundy-100 p-4 text-sm text-burgundy-700">Your last document was not approved{profile.verification_note ? `: ${profile.verification_note}` : '.'} Please upload a new one.</p>}
          {status !== 'approved' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="dt">Document type</label>
                  <select id="dt" className="input" value={docType} onChange={(e) => setDocType(e.target.value)}>{DOC_TYPES.map((d) => <option key={d}>{d}</option>)}</select></div>
                <div><label className="label" htmlFor="df">File (photo or PDF)</label>
                  <input id="df" type="file" accept="image/*,.heic,.heif,application/pdf" className="input file:mr-3 file:rounded-full file:border-0 file:bg-burgundy-100 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-burgundy" onChange={(e) => setDoc(e.target.files[0] || null)} /></div>
              </div>
              <p className="text-xs text-charcoal-soft">Tip: cover anything unrelated, such as bank account numbers on a payment slip, before uploading.</p>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-burgundy" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>I agree that SHANKARA may review this document to verify my membership.</span></label>
            </>
          )}
        </Section>

        <label className="flex items-start gap-3 rounded-2xl bg-cream p-4 text-sm">
          <input type="checkbox" className="mt-1 accent-burgundy" checked={f.visible} onChange={(e) => setF({ ...f, visible: e.target.checked })} />
          <span><span className="font-semibold">Show me in Discover.</span> Off by default. When off, nobody can find your profile. Only verified members can ever see it.</span>
        </label>

        {err && <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-2.5 text-sm text-burgundy-700">{err}</p>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
        <button type="button" onClick={async () => { await signOut(); nav('/') }} className="min-h-[44px] w-full text-sm font-semibold text-charcoal-soft hover:text-burgundy">Sign out</button>
      </form>
      {prep && <div role="status" className="fixed bottom-[calc(5rem_+_env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-charcoal px-6 py-3 text-center text-sm text-cream shadow-xl md:bottom-6">Preparing your photo… HEIC photos can take a few seconds.</div>}
    </main>
  )
}
