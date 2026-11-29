/**
 * Next.js catch-all API proxy route.
 * Forwards every /api/* request from the browser to the Express backend,
 * so the frontend never calls a cross-origin backend URL directly.
 *
 * Backend URL is configured via BACKEND_API_URL (server-only env var).
 * Falls back to NEXT_PUBLIC_API_BASE_URL for local dev compatibility.
 */

import { type NextRequest, NextResponse } from 'next/server'

const BACKEND = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5000'
).replace(/\/$/, '')

const TIMEOUT_MS = 29_000 // just under Vercel's 30s function timeout

async function proxy(req: NextRequest, params: { path: string[] }) {
  const tail = params.path.join('/')
  const search = req.nextUrl.search ?? ''
  const target = `${BACKEND}/api/${tail}${search}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  // Forward original headers, strip host so backend sees its own
  const headers = new Headers(req.headers)
  headers.delete('host')

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
      signal: controller.signal,
      // @ts-expect-error – Node 18+ fetch supports duplex for streaming bodies
      duplex: 'half',
    })

    const resHeaders = new Headers(upstream.headers)
    // Expose audit header to browser
    resHeaders.set(
      'Access-Control-Expose-Headers',
      'X-MedShield-Audit-Read-Degraded',
    )

    return new NextResponse(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: resHeaders,
    })
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Backend request timed out'
        : 'Cannot connect to server'
    return NextResponse.json({ error: message }, { status: 502 })
  } finally {
    clearTimeout(timer)
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxy(req, await params)
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxy(req, await params)
}
export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxy(req, await params)
}
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxy(req, await params)
}
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxy(req, await params)
}
