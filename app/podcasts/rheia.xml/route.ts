import { buildFeed, readMetadata } from '@/lib/rheia'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await readMetadata()
  return new Response(buildFeed(data), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=60'
    }
  })
}
