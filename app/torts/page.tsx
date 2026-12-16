import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Tort Law Review — Subscribe',
  description:
    'Alfred teaches Kiki tort law. Exam review on the intentional torts: trespass to the person, defences, vicarious and strict liability, and damages.',
  openGraph: {
    title: 'Tort Law Review',
    description:
      'Exam review podcast on tort law. Tap to follow in your podcast app.',
    images: ['https://tariel.me/podcasts/torts/cover.png']
  }
}

const FEED_URL = 'https://tariel.me/podcasts/torts.xml'

const episodes: string[] = [
  'Episode 1 — Foundations and Assault',
  'Episode 2 — Battery, Mental Suffering, False Imprisonment',
  'Episode 3 — Land and Chattels',
  'Episode 4 — Consent',
  'Episode 5 — Self-Defence, Authority, Necessity',
  'Episode 6 — Damages',
  'Episode 7 — Purposes and Full Run',
  'Episode 8 — Bonus: Nuisance, Vicarious, Defamation, Privacy'
]

const buttonStyle: React.CSSProperties = {
  display: 'block',
  textAlign: 'center',
  padding: '14px 20px',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '16px',
  textDecoration: 'none'
}

export default function TortsPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        fontFamily: 'sans-serif'
      }}
    >
      <div style={{ maxWidth: '420px', width: '100%' }}>
        <div style={{ textAlign: 'center' }}>
          <Image
            src="/podcasts/torts/cover.png"
            alt="Tort Law Review cover art"
            width={220}
            height={220}
            style={{ borderRadius: '24px', margin: '0 auto' }}
            priority
          />
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '20px 0 8px' }}>
            Tort Law Review
          </h1>
          <p style={{ opacity: 0.75, lineHeight: 1.55, margin: 0 }}>
            Alfred teaches Kiki tort law. Exam review on the intentional torts:
            trespass to the person, defences, vicarious and strict liability,
            and damages.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '10px', margin: '28px 0 8px' }}>
          <a
            href="podcast://tariel.me/podcasts/torts.xml"
            style={{
              ...buttonStyle,
              background: 'hsl(var(--foreground))',
              color: 'hsl(var(--background))'
            }}
          >
            Open in Apple Podcasts
          </a>
          <a
            href={`overcast://x-callback-url/add?url=${encodeURIComponent(FEED_URL)}`}
            style={{
              ...buttonStyle,
              border: '1px solid hsl(var(--border))',
              color: 'hsl(var(--foreground))'
            }}
          >
            Open in Overcast
          </a>
          <a
            href="pktc://subscribe/tariel.me/podcasts/torts.xml"
            style={{
              ...buttonStyle,
              border: '1px solid hsl(var(--border))',
              color: 'hsl(var(--foreground))'
            }}
          >
            Open in Pocket Casts
          </a>
        </div>

        <p style={{ fontSize: '13px', opacity: 0.65, textAlign: 'center', lineHeight: 1.5 }}>
          Any other podcast app: paste the feed address into “Add by URL” —
          <br />
          <a href={FEED_URL} style={{ color: 'inherit', wordBreak: 'break-all' }}>
            tariel.me/podcasts/torts.xml
          </a>
        </p>

        <div style={{ marginTop: '28px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, margin: '0 0 10px' }}>Episodes</h2>
          {episodes.length > 0 ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px' }}>
              {episodes.map((title) => (
                <li
                  key={title}
                  style={{
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    fontSize: '14px'
                  }}
                >
                  {title}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ fontSize: '14px', opacity: 0.65, margin: 0 }}>
              First episode on the way — subscribe now and it will land on its own.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
