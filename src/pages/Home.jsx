import { Link } from 'react-router-dom'
import ProfileCard from '../components/ProfileCard'
import Footer from '../components/Footer'
import { MOCK_PROFILES } from '../lib/mockData'

const steps = [
  ['Build your profile', 'Add photos with captions, your hometown, your interests and three prompts. Prove you are from Shankara University once, privately.'],
  ['Find shared interests', 'Filter by what you love and see who loves it too.'],
  ['Connect, then chat', 'Send a connection request. Messaging opens once you both say yes.'],
]
const features = [
  ['Interest-first discovery', 'Filters and shared-interest sorting put what you have in common up front.'],
  ['Private by default', 'Your profile stays hidden until you opt in, and only signed-in members ever see it.'],
  ['City, never coordinates', 'We show your city only. Precise locations are never collected.'],
  ['Report and block', 'Two taps to report or block. Real moderators review every report.'],
  ['Verified members', 'Everyone proves they belong to Shankara University. Documents are private and only moderators can see them.'],
  ['Friendship only', 'No swiping games and no dating features. Messaging opens only after you both connect.'],
]

export default function Home() {
  return (
    <>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-8 sm:py-14 lg:grid-cols-2 lg:py-24">
          <div className="animate-rise">
            <h1 className="text-4xl font-semibold leading-[1.08] text-burgundy sm:text-6xl">Meet People Who Get You.</h1>
            <p className="mt-5 max-w-md text-lg text-charcoal-soft">Discover genuine friendships through shared interests.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup" className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">Get Started</Link>
              <a href="#how" className="btn-ghost w-full px-7 py-3.5 text-base sm:w-auto">See how it works</a>
            </div>
            <p className="mt-6 text-sm text-charcoal-soft">Free to join. Members must be 18 or over.</p>
          </div>
          <div className="relative mx-auto hidden h-[600px] w-full max-w-md sm:block">
            {MOCK_PROFILES.slice(0, 3).map((p, i) => (
              <ProfileCard key={p.id} p={p} compact className="absolute w-72 animate-float"
                style={{ top: i * 130, left: i % 2 ? '36%' : 0, zIndex: i, animationDelay: `${i * 1.3}s` }} />
            ))}
          </div>
          <div className="sm:hidden"><ProfileCard p={MOCK_PROFILES[0]} compact /></div>
        </section>

        <section id="how" className="scroll-mt-20 bg-white py-12 sm:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-semibold sm:text-4xl">How it works</h2>
            <ol className="mt-8 grid gap-4 sm:mt-10 sm:gap-6 md:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t} className="rounded-3xl bg-cream p-7">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-burgundy font-serif text-white">{i + 1}</span>
                  <h3 className="mt-4 text-xl font-semibold">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:py-20">
          <h2 className="max-w-lg text-3xl font-semibold sm:text-4xl">Built for real friendships</h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="border-t-2 border-burgundy pt-4">
                <h3 className="text-lg font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-soft">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4 pb-12 sm:pb-20">
          <div className="mx-auto max-w-6xl rounded-[2rem] bg-burgundy px-6 py-12 sm:rounded-[2.5rem] sm:py-14 text-center text-cream">
            <h2 className="text-3xl font-semibold sm:text-4xl">Your people are already here.</h2>
            <Link to="/signup" className="btn mt-7 bg-cream px-7 py-3.5 text-base text-burgundy hover:bg-white">Create your profile</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
