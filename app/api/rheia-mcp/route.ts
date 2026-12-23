import { head, issueSignedToken, presignUrl } from '@vercel/blob'
import { readMetadata, writeMetadata } from '@/lib/rheia'

export const dynamic = 'force-dynamic'

const TOOLS = [
  {
    name: 'get_upload_url',
    description:
      'Get a presigned URL to upload an assembled episode MP3 directly to storage with an HTTP PUT. Filename format: YYYY-MM-DD-slug.mp3. URL expires in 1 hour. After the PUT succeeds, call publish_episode.',
    inputSchema: {
      type: 'object',
      properties: {
        filename: { type: 'string', description: 'e.g. 2026-12-23-the-big-bounce.mp3' }
      },
      required: ['filename']
    }
  },
  {
    name: 'publish_episode',
    description:
      'Publish an already-uploaded episode MP3 to the Rheia\'s Morning Show feed. The file must already be in storage via get_upload_url.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        filename: { type: 'string' },
        duration_seconds: { type: 'number' },
        pub_date: {
          type: 'string',
          description: 'Optional ISO date. Defaults to now.'
        }
      },
      required: ['title', 'description', 'filename', 'duration_seconds']
    }
  },
  {
    name: 'list_episodes',
    description: 'List episodes in the feed, newest first, plus intro and cover URLs.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'unpublish_episode',
    description: 'Remove an episode from the feed. The MP3 file stays in storage.',
    inputSchema: {
      type: 'object',
      properties: { filename: { type: 'string' } },
      required: ['filename']
    }
  }
]

function authorized(req: Request): boolean {
  const key = process.env.RHEIA_MCP_API_KEY?.trim()
  if (!key) return false
  const header = req.headers.get('authorization') ?? ''
  const alt = req.headers.get('x-rheia-key') ?? ''
  return header.trim() === `Bearer ${key}` || alt.trim() === key
}

function rpc(id: unknown, result: unknown) {
  return Response.json({ jsonrpc: '2.0', id, result })
}

function rpcError(id: unknown, code: number, message: string) {
  return Response.json({ jsonrpc: '2.0', id, error: { code, message } })
}

function toolText(id: unknown, text: string, isError = false) {
  return rpc(id, { content: [{ type: 'text', text }], isError })
}

const FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.mp3$/

async function callTool(id: unknown, name: string, args: Record<string, unknown>) {
  try {
    if (name === 'get_upload_url') {
      const filename = String(args.filename ?? '')
      if (!FILENAME_RE.test(filename)) {
        return toolText(id, 'Bad filename. Use YYYY-MM-DD-slug.mp3', true)
      }
      const pathname = `episodes/${filename}`
      const validUntil = Date.now() + 60 * 60 * 1000
      const signed = await issueSignedToken({
        pathname,
        operations: ['put'],
        validUntil,
        allowedContentTypes: ['audio/mpeg'],
        maximumSizeInBytes: 100 * 1024 * 1024
      })
      const { presignedUrl } = await presignUrl(signed, {
        operation: 'put',
        pathname,
        access: 'public',
        validUntil,
        allowedContentTypes: ['audio/mpeg'],
        maximumSizeInBytes: 100 * 1024 * 1024,
        allowOverwrite: true,
        cacheControlMaxAge: 31536000
      })
      return toolText(
        id,
        JSON.stringify(
          {
            upload_url: presignedUrl,
            method: 'PUT',
            headers: { 'Content-Type': 'audio/mpeg' },
            filename,
            expires_at: new Date(validUntil).toISOString(),
            next_step: 'PUT the MP3 bytes to upload_url, then call publish_episode.'
          },
          null,
          2
        )
      )
    }

    if (name === 'publish_episode') {
      const filename = String(args.filename ?? '')
      if (!FILENAME_RE.test(filename)) {
        return toolText(id, 'Bad filename. Use YYYY-MM-DD-slug.mp3', true)
      }
      const blob = await head(`episodes/${filename}`)
      const data = await readMetadata()
      const episode = {
        title: String(args.title ?? ''),
        description: String(args.description ?? ''),
        filename,
        url: blob.url,
        length: blob.size,
        durationSeconds: Number(args.duration_seconds),
        pubDate: args.pub_date
          ? new Date(String(args.pub_date)).toISOString()
          : new Date().toISOString(),
        guid: blob.url,
        published: true
      }
      const existing = data.episodes.findIndex((e) => e.filename === filename)
      if (existing >= 0) {
        episode.guid = data.episodes[existing].guid
        episode.pubDate = args.pub_date
          ? episode.pubDate
          : data.episodes[existing].pubDate
        data.episodes[existing] = episode
      } else {
        data.episodes.push(episode)
      }
      await writeMetadata(data)
      return toolText(
        id,
        `Published "${episode.title}" to https://tariel.me/podcasts/rheia.xml\nEnclosure: ${episode.url} (${episode.length} bytes)`
      )
    }

    if (name === 'list_episodes') {
      const data = await readMetadata()
      const episodes = data.episodes
        .filter((e) => e.published)
        .sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))
        .map((e) => ({
          title: e.title,
          filename: e.filename,
          url: e.url,
          length: e.length,
          duration_seconds: e.durationSeconds,
          pub_date: e.pubDate
        }))
      return toolText(
        id,
        JSON.stringify(
          { feed: 'https://tariel.me/podcasts/rheia.xml', intro_url: data.introUrl, cover_url: data.coverUrl, episodes },
          null,
          2
        )
      )
    }

    if (name === 'unpublish_episode') {
      const filename = String(args.filename ?? '')
      const data = await readMetadata()
      const ep = data.episodes.find((e) => e.filename === filename)
      if (!ep) return toolText(id, `No episode named ${filename}`, true)
      ep.published = false
      await writeMetadata(data)
      return toolText(id, `Unpublished "${ep.title}". File kept in storage.`)
    }

    return rpcError(id, -32602, `Unknown tool: ${name}`)
  } catch (err) {
    return toolText(id, `Error: ${err instanceof Error ? err.message : String(err)}`, true)
  }
}

export async function POST(req: Request) {
  if (!authorized(req)) {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Unauthorized' } },
      { status: 401 }
    )
  }

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return rpcError(null, -32700, 'Parse error')
  }

  const { id, method, params } = body as {
    id?: unknown
    method?: string
    params?: Record<string, unknown>
  }

  if (method === 'initialize') {
    return rpc(id, {
      protocolVersion: '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'rheia-morning-show', version: '1.0.0' }
    })
  }
  if (method === 'notifications/initialized') {
    return new Response(null, { status: 202 })
  }
  if (method === 'ping') return rpc(id, {})
  if (method === 'tools/list') return rpc(id, { tools: TOOLS })
  if (method === 'tools/call') {
    return callTool(
      id,
      String(params?.name ?? ''),
      (params?.arguments as Record<string, unknown>) ?? {}
    )
  }
  return rpcError(id, -32601, `Method not found: ${method}`)
}

export async function GET() {
  return Response.json(
    {
      name: 'rheia-morning-show MCP',
      transport: 'streamable-http',
      methods: 'POST JSON-RPC with Bearer key',
      key_configured: Boolean(process.env.RHEIA_MCP_API_KEY),
      key_length: process.env.RHEIA_MCP_API_KEY?.trim().length ?? 0
    },
    { status: 405 }
  )
}
