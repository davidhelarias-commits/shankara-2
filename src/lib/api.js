// Data layer. Every function works against Supabase, or against localStorage in demo mode.
import { supabase, isDemo } from './supabase'
import { MOCK_PROFILES, art } from './mockData'
import { ageFrom } from './age'
import { compressImage, blobToDataUrl, isImageFile } from './images'

const KEY = 'shankara_demo_v1'
const fresh = () => ({
  user: null, profile: null, likes: [], blocks: [], messages: [],
  verifications: [{ id: 'seed-v', user_id: 'seed-v', first_name: 'Priya', hometown: 'Nagpur', doc_type: 'Student ID card', url: art('#d9b99b', '#6b1b34', '#fbf6ee'), status: 'pending', created_at: new Date().toISOString() }],
  reports: [{ id: 'r1', reporter_name: 'A member', reported_id: 'seed', reported_name: 'Spam Account', reason: 'Spam or scam', details: 'Sent links in the first message.', status: 'open', created_at: new Date().toISOString() }],
})
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || fresh() } catch { return fresh() } }
const save = (s) => localStorage.setItem(KEY, JSON.stringify(s))
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))
const norm = (m) => ({ id: m.id, from: m.sender_id, to: m.recipient_id, body: m.body, at: m.created_at })
const byLast = (a, b) => (b.last?.at || '').localeCompare(a.last?.at || '')
const orIds = (uid) => `from_id.eq.${uid},to_id.eq.${uid}`

/* ---------- auth ---------- */
export const auth = {
  async getUser() {
    if (isDemo) return load().user
    const { data } = await supabase.auth.getSession()
    return data.session?.user ?? null
  },
  onChange(cb) {
    if (isDemo) return () => {}
    const { data } = supabase.auth.onAuthStateChange((_e, s) => cb(s?.user ?? null))
    return () => data.subscription.unsubscribe()
  },
  async signUp({ email, password, first_name, birth_date }) {
    if (isDemo) {
      const s = { ...fresh(), user: { id: 'demo-user', email, user_metadata: { first_name, birth_date } } }
      save(s)
      return { user: s.user, confirm: false }
    }
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { first_name, birth_date } } })
    if (error) throw error
    return { user: data.session?.user ?? null, confirm: !data.session }
  },
  async signIn({ email, password }) {
    if (isDemo) {
      let s = load()
      if (!s.user || s.user.email !== email) s = { ...fresh(), user: { id: 'demo-user', email, user_metadata: { first_name: email.split('@')[0] } } }
      save(s)
      return s.user
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data.user
  },
  async sendOtp(phone, meta = {}) {
    if (isDemo) return
    const { error } = await supabase.auth.signInWithOtp({ phone, options: { data: meta } })
    if (error) throw error
  },
  async verifyOtp(phone, token, meta = {}) {
    if (isDemo) {
      if (token !== '123456') throw new Error('Wrong code. In demo mode the code is 123456.')
      let s = load()
      if (!s.user || s.user.phone !== phone) s = { ...fresh(), user: { id: 'demo-user', phone, user_metadata: meta } }
      save(s)
      return s.user
    }
    const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' })
    if (error) throw error
    return data.user
  },
  async signOut() {
    if (isDemo) { const s = load(); s.user = null; save(s) } else await supabase.auth.signOut()
  },
}

/* ---------- profiles ---------- */
export async function getMyProfile(uid) {
  let data
  if (isDemo) data = load().profile
  else {
    const r = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    if (r.error) throw r.error
    data = r.data
  }
  return data ? (await withUrls([data]))[0] : null
}

export async function saveProfile(uid, p, isNew) {
  if (isDemo) {
    const s = load()
    const dob = p.birth_date || s.profile?.birth_date || s.user?.user_metadata?.birth_date
    s.profile = { ...s.profile, ...p, id: uid, birth_date: dob, age: ageFrom(dob), role: 'moderator', verification_status: s.profile?.verification_status || 'pending' }
    save(s)
    return s.profile
  }
  const q = isNew ? supabase.from('profiles').insert({ id: uid, ...p }) : supabase.from('profiles').update(p).eq('id', uid)
  const { error } = await q
  if (error) throw error
  return getMyProfile(uid)
}

/* ---------- discovery & connections ---------- */
export async function listDiscover(uid) {
  if (isDemo) {
    const s = load()
    if (s.profile?.verification_status !== 'approved') return []
    return withUrls(MOCK_PROFILES.filter((p) => !s.blocks.includes(p.id)).map((p) => ({ ...p, liked: s.likes.includes(p.id), matched: s.likes.includes(p.id) })))
  }
  const [{ data: cards, error }, { data: likes }] = await Promise.all([
    supabase.from('member_cards').select('*'),
    supabase.from('likes').select('from_id,to_id').or(orIds(uid)),
  ])
  if (error) throw error
  const mine = new Set(likes.filter((l) => l.from_id === uid).map((l) => l.to_id))
  const theirs = new Set(likes.filter((l) => l.to_id === uid).map((l) => l.from_id))
  return withUrls(cards.map((c) => ({ ...c, liked: mine.has(c.id), matched: mine.has(c.id) && theirs.has(c.id) })))
}

export async function likeUser(uid, target) {
  if (isDemo) {
    const s = load()
    if (!s.likes.includes(target)) {
      s.likes.push(target)
      const p = MOCK_PROFILES.find((x) => x.id === target)
      s.messages.push({ id: uuid(), from: target, to: uid, body: `Hey! Great to connect. What's your favourite thing about ${p.hobbies[0].toLowerCase()}?`, at: new Date().toISOString() })
      save(s)
    }
    return { matched: true }
  }
  const { error } = await supabase.from('likes').insert({ from_id: uid, to_id: target })
  if (error && error.code !== '23505') throw error
  const { data } = await supabase.from('likes').select('from_id').eq('from_id', target).eq('to_id', uid)
  return { matched: (data?.length || 0) > 0 }
}

/* ---------- messaging ---------- */
async function rawConversations(uid) {
  if (isDemo) {
    const s = load()
    return s.likes.filter((id) => !s.blocks.includes(id)).map((id) => {
      const msgs = s.messages.filter((m) => m.from === id || m.to === id)
      return { person: MOCK_PROFILES.find((p) => p.id === id), last: msgs[msgs.length - 1] || null }
    }).sort(byLast)
  }
  const { data: likes } = await supabase.from('likes').select('from_id,to_id').or(orIds(uid))
  const mine = new Set(likes.filter((l) => l.from_id === uid).map((l) => l.to_id))
  const ids = likes.filter((l) => l.to_id === uid && mine.has(l.from_id)).map((l) => l.from_id)
  if (!ids.length) return []
  const [{ data: people }, { data: msgs }] = await Promise.all([
    supabase.from('member_cards').select('*').in('id', ids),
    supabase.from('messages').select('*').or(`sender_id.eq.${uid},recipient_id.eq.${uid}`).order('created_at'),
  ])
  return (people || []).map((p) => {
    const m = (msgs || []).filter((x) => x.sender_id === p.id || x.recipient_id === p.id)
    return { person: p, last: m.length ? norm(m[m.length - 1]) : null }
  }).sort(byLast)
}

export async function listMessages(uid, other) {
  if (isDemo) return load().messages.filter((m) => (m.from === other && m.to === uid) || (m.from === uid && m.to === other))
  const { data, error } = await supabase.from('messages').select('*')
    .or(`and(sender_id.eq.${uid},recipient_id.eq.${other}),and(sender_id.eq.${other},recipient_id.eq.${uid})`).order('created_at')
  if (error) throw error
  return data.map(norm)
}

export async function sendMessage(uid, other, body) {
  if (isDemo) {
    const s = load()
    s.messages.push({ id: uuid(), from: uid, to: other, body, at: new Date().toISOString() })
    save(s)
    const replies = ['Ha, love that! Tell me more.', 'Same here. We should plan something.', 'That sounds fun. How long have you been into it?', 'Nice! Any recommendations for a beginner?']
    setTimeout(() => {
      const t = load()
      t.messages.push({ id: uuid(), from: other, to: uid, body: replies[Math.floor(Math.random() * replies.length)], at: new Date().toISOString() })
      save(t)
    }, 1800)
    return
  }
  const { error } = await supabase.from('messages').insert({ sender_id: uid, recipient_id: other, body })
  if (error) throw error
}

/* ---------- safety & moderation ---------- */
export async function blockUser(uid, target) {
  if (isDemo) { const s = load(); if (!s.blocks.includes(target)) s.blocks.push(target); save(s); return }
  const { error } = await supabase.from('blocks').insert({ blocker_id: uid, blocked_id: target })
  if (error && error.code !== '23505') throw error
}

export async function reportUser(uid, target, reason, details) {
  if (isDemo) {
    const s = load()
    const p = MOCK_PROFILES.find((x) => x.id === target)
    s.reports.unshift({ id: uuid(), reporter_name: 'You', reported_id: target, reported_name: p?.first_name || 'Member', reason, details, status: 'open', created_at: new Date().toISOString() })
    save(s)
    return
  }
  const { error } = await supabase.from('reports').insert({ reporter_id: uid, reported_id: target, reason, details })
  if (error) throw error
}

export async function listReports() {
  if (isDemo) return load().reports
  const { data, error } = await supabase.from('reports')
    .select('id,reason,details,status,created_at,reported_id,reporter:profiles!reporter_id(first_name),reported:profiles!reported_id(first_name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((r) => ({ ...r, reporter_name: r.reporter?.first_name || 'Member', reported_name: r.reported?.first_name || 'Member' }))
}

export async function resolveReport(id, status, suspendId) {
  if (isDemo) {
    const s = load()
    s.reports = s.reports.map((r) => (r.id === id ? { ...r, status } : r))
    save(s)
    return
  }
  const { error } = await supabase.from('reports').update({ status }).eq('id', id)
  if (error) throw error
  if (suspendId) {
    const { error: e2 } = await supabase.rpc('moderate_user', { target: suspendId, do_suspend: true })
    if (e2) throw e2
  }
}

export async function listConversations(uid) {
  const rows = await rawConversations(uid)
  const people = await withUrls(rows.map((r) => r.person))
  return rows.map((r, i) => ({ ...r, person: people[i] }))
}

/* ---------- photos & verification ---------- */
const cache = new Map() // path -> { url, exp } so polling doesn't re-sign every few seconds

async function signed(bucket, paths) {
  const now = Date.now()
  const need = [...new Set(paths.filter(Boolean))].filter((p) => !(cache.get(bucket + p)?.exp > now + 60000))
  if (need.length) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrls(need, 3600)
    if (error) console.warn('Could not create photo links:', error.message)
    for (const d of data || []) {
      if (d.signedUrl) cache.set(bucket + d.path, { url: d.signedUrl, exp: now + 3600000 })
      else console.warn('Photo link failed:', d.path, d.error)
    }
  }
  return (p) => cache.get(bucket + p)?.url
}

// Adds avatar_url and photos[].url. In demo mode a "path" is already a displayable URL.
async function withUrls(list) {
  const url = isDemo ? (x) => x : await signed('profile-photos', list.flatMap((p) => [p.avatar_path, ...(p.photos || []).map((x) => x.path)]))
  return list.map((p) => ({ ...p, avatar_url: url(p.avatar_path), photos: (p.photos || []).map((x) => ({ ...x, url: url(x.path) })) }))
}

export async function uploadPhoto(uid, file) {
  const blob = await compressImage(file)
  if (isDemo) return blobToDataUrl(blob)
  const path = `${uid}/${uuid()}.jpg`
  const { error } = await supabase.storage.from('profile-photos').upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

// Step 1: store the file privately. Step 2 (after the profile exists): register it for review.
export async function uploadVerificationFile(uid, file) {
  if (isDemo) return file.name
  const isImg = isImageFile(file)
  const ext = isImg ? 'jpg' : (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '')
  const body = isImg ? await compressImage(file, 1800, 0.85) : file
  const path = `${uid}/${uuid()}.${ext}`
  const { error } = await supabase.storage.from('verification-docs').upload(path, body, { contentType: isImg ? 'image/jpeg' : (file.type || 'application/pdf') })
  if (error) throw error
  return path
}

export async function submitVerification(docType, path) {
  if (isDemo) {
    // Demo only: auto-approve so you can explore. Real mode waits for a moderator.
    const s = load()
    s.verifications.unshift({ id: uuid(), user_id: s.user.id, first_name: s.profile.first_name, hometown: s.profile.hometown, doc_type: docType, file_name: path, status: 'approved', created_at: new Date().toISOString() })
    s.profile.verification_status = 'approved'
    save(s)
    return
  }
  const { error } = await supabase.rpc('submit_verification', { doc_type: docType, file_path: path })
  if (error) throw error
}

export async function listVerifications() {
  if (isDemo) return load().verifications
  const { data, error } = await supabase.from('verifications')
    .select('id,user_id,doc_type,file_path,created_at,profile:profiles!user_id(first_name,hometown,verification_status)')
    .order('created_at', { ascending: false })
  if (error) throw error
  const latest = []
  const seen = new Set()
  for (const v of data) if (!seen.has(v.user_id)) { seen.add(v.user_id); latest.push(v) }
  const url = await signed('verification-docs', latest.map((v) => v.file_path))
  return latest.map((v) => ({ id: v.id, user_id: v.user_id, first_name: v.profile?.first_name, hometown: v.profile?.hometown, doc_type: v.doc_type, status: v.profile?.verification_status, created_at: v.created_at, url: url(v.file_path), isPdf: v.file_path.endsWith('.pdf') }))
}

export async function reviewVerification(userId, approve, note = '') {
  if (isDemo) {
    const s = load()
    s.verifications = s.verifications.map((v) => (v.user_id === userId ? { ...v, status: approve ? 'approved' : 'rejected' } : v))
    if (s.user?.id === userId) { s.profile.verification_status = approve ? 'approved' : 'rejected'; s.profile.verification_note = note }
    save(s)
    return
  }
  const { error } = await supabase.rpc('review_verification', { target: userId, approve, note })
  if (error) throw error
}
