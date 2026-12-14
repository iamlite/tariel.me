import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Constitutional Law Review — Subscribe',
  description:
    'Alfred teaches Zeke constitutional law. Exam review on the Constitution Act, 1867: division of powers, characterization, classification, POGG, and the doctrines that decide cases.',
  openGraph: {
    title: 'Constitutional Law Review',
    description:
      'Exam review podcast on the Constitution Act, 1867. Tap to follow in your podcast app.',
    images: ['https://tariel.me/podcasts/consti/cover.png']
  }
}

const FEED_URL = 'https://tariel.me/podcasts/consti.xml'

const episodes = [
  'Episode 1 — Foundations and Roadmap',
  'Episode 2 — Characterization',
  'Episode 3 — Heads of Power',
  'Episode 4 — Ancillary Powers and Immunity',
  'Episode 5 — Paramountcy and Full Run'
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

export default function ConstiPage() {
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
            src="/podcasts/consti/cover.png"
            alt="Constitutional Law Review cover art"
            width={220}
            height={220}
            style={{ borderRadius: '24px', margin: '0 auto' }}
            priority
          />
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '20px 0 8px' }}>
            Constitutional Law Review
          </h1>
          <p style={{ opacity: 0.75, lineHeight: 1.55, margin: 0 }}>
            Alfred teaches Zeke constitutional law. Exam review on the Constitution
            Act, 1867: division of powers, characterization, classification, POGG,
            and the doctrines that decide cases.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '10px', margin: '28px 0 8px' }}>
          <a
            href="podcast://tariel.me/podcasts/consti.xml"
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
            href="pktc://subscribe/tariel.me/podcasts/consti.xml"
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
            tariel.me/podcasts/consti.xml
          </a>
        </p>

        <div style={{ marginTop: '28px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, margin: '0 0 10px' }}>Episodes</h2>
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
        </div>
      </div>
    </main>
  )
}
