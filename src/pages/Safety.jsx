import Footer from '../components/Footer'

const items = [
  ['Student verification', 'Members upload a student ID card, mark sheet or fee payment slip from Shankara University. These documents are stored privately, reviewed only by moderators, and never appear on any profile.'],
  ['Private by default', 'New profiles are hidden. You decide when to appear in Discover, and you can switch back any time.'],
  ['No precise locations', 'We store and show a hometown only. We never ask for GPS, addresses or coordinates.'],
  ['Age eligibility', 'SHANKARA is for members 18 and over. Your date of birth is checked at sign-up, enforced in the database, and never shown. Only your age appears on your card.'],
  ['Report and block', 'Report any profile or conversation. Blocking removes you from each other\'s Discover and ends messaging immediately.'],
  ['Moderation', 'Moderators review reports and can suspend accounts that break the rules.'],
  ['Friendship only', 'SHANKARA has no dating features. Romantic or sexual solicitation is grounds for removal.'],
]

export default function Safety() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-16">
        <h1 className="text-3xl font-semibold text-burgundy sm:text-4xl">Safety and privacy</h1>
        <p className="mt-3 text-charcoal-soft">How we keep SHANKARA comfortable for everyone.</p>
        <div className="mt-10 space-y-6">
          {items.map(([t, d]) => (
            <section key={t} className="rounded-3xl border border-charcoal/10 bg-white p-6">
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">{d}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
