import { put } from '@vercel/blob'

export interface RheiaEpisode {
  title: string
  description: string
  filename: string
  url: string
  length: number
  durationSeconds: number
  pubDate: string
  guid: string
  published: boolean
}

export interface RheiaMetadata {
  coverUrl: string
  introUrl: string
  episodes: RheiaEpisode[]
}

const METADATA_PATH = 'episodes.json'
const METADATA_URL =
  'https://enbz7r2e6dha1x76.public.blob.vercel-storage.com/episodes.json'

export async function readMetadata(): Promise<RheiaMetadata> {
  const res = await fetch(`${METADATA_URL}?t=${Date.now()}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`episodes.json fetch failed: ${res.status}`)
  return (await res.json()) as RheiaMetadata
}

export async function writeMetadata(data: RheiaMetadata): Promise<void> {
  await put(METADATA_PATH, JSON.stringify(data, null, 2), {
    access: 'public',
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60
  })
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function duration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = Math.round(totalSeconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function buildFeed(data: RheiaMetadata): string {
  const items = data.episodes
    .filter((e) => e.published)
    .sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))
    .map(
      (e) => `    <item>
      <title>${esc(e.title)}</title>
      <description>${esc(e.description)}</description>
      <pubDate>${new Date(e.pubDate).toUTCString()}</pubDate>
      <guid isPermaLink="false">${esc(e.guid)}</guid>
      <enclosure url="${esc(e.url)}" length="${e.length}" type="audio/mpeg" />
      <itunes:duration>${duration(e.durationSeconds)}</itunes:duration>
      <itunes:explicit>false</itunes:explicit>
      <itunes:image href="${esc(data.coverUrl)}" />
    </item>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
     xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rheia's Morning Show</title>
    <link>https://tariel.me/podcasts/rheia.xml</link>
    <atom:link href="https://tariel.me/podcasts/rheia.xml" rel="self" type="application/rss+xml" />
    <description>A short morning story show for Rheia, with Tank, Cupcake, Bella and friends.</description>
    <language>en</language>
    <itunes:author>Tariel Davidashvili</itunes:author>
    <itunes:owner>
      <itunes:name>Tariel Davidashvili</itunes:name>
    </itunes:owner>
    <itunes:explicit>false</itunes:explicit>
    <itunes:image href="${esc(data.coverUrl)}" />
    <image>
      <url>${esc(data.coverUrl)}</url>
      <title>Rheia's Morning Show</title>
      <link>https://tariel.me/podcasts/rheia.xml</link>
    </image>
    <itunes:category text="Kids &amp; Family" />
${items}
  </channel>
</rss>
`
}
