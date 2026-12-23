import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: "Rheia's Morning Show — Subscribe",
  description:
    "A short morning story show for Rheia, with Tank, Cupcake, Bella and friends. A new story every morning.",
  openGraph: {
    title: "Rheia's Morning Show",
    description: 'A new story every morning. Tap to follow in your podcast app.',
    images: ['https://tariel.me/podcasts/rheia/cover.png']
  }
}

export const dynamic = 'force-dynamic'

const FEED_URL = 'https://tariel.me/podcasts/rheia.xml'

async function episodeTitles(): Promise<string[]> {
  try {
    const xml = await readFile(
      path.join(process.cwd(), 'public', 'podcasts', 'rheia.xml'),
      'utf8'
    )
    const items = xml.split('<item>').slice(1)
    return items
      .map((item) => item.match(/<title>([^<]+)<\/title>/)?.[1] ?? '')
      .filter(Boolean)
  } catch {
    return []
  }
}

const buttonStyle: React.CSSProperties = {
  display: 'block',
  textAlign: 'center',
  padding: '14px 20px',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '16px',
  textDecoration: 'none'
}

export default async function RheiaPage() {
  const episodes = await episodeTitles()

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
            src="/podcasts/rheia/cover.png"
            alt="Rheia's Morning Show cover art"
            width={220}
            height={220}
            style={{ borderRadius: '24px', margin: '0 auto' }}
            priority
          />
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '20px 0 8px' }}>
            Rheia&apos;s Morning Show
          </h1>
          <p style={{ opacity: 0.75, lineHeight: 1.55, margin: 0 }}>
            A short morning story for Rheia, with Tank, Cupcake, Bella and
            friends. A new story every morning.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '10px', margin: '28px 0 8px' }}>
          <a
            href="podcast://tariel.me/podcasts/rheia.xml"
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
            href="pktc://subscribe/tariel.me/podcasts/rheia.xml"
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
            tariel.me/podcasts/rheia.xml
          </a>
        </p>

        {episodes.length > 0 && (
          <div style={{ marginTop: '28px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, margin: '0 0 10px' }}>
              Episodes
            </h2>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'grid',
                gap: '8px'
              }}
            >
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
        )}
      </div>
    </main>
  )
}
