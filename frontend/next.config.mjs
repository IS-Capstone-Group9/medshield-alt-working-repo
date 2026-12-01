import { fileURLToPath } from 'node:url'

const frontendRoot = fileURLToPath(new URL('.', import.meta.url))

const connectOrigins = [process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000', process.env.NEXT_PUBLIC_SUPABASE_URL]
  .flatMap(value => {
    try {
      const url = new URL(value)
      return ['http:', 'https:'].includes(url.protocol) ? [url.origin] : []
    } catch {
      return []
    }
  })

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  outputFileTracingRoot: frontendRoot,
  async headers() {
    if (process.env.NODE_ENV !== 'production') return []
    const policy = [
      "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:", "font-src 'self'", "object-src 'none'",
      "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
      ["connect-src 'self'", ...new Set(connectOrigins)].join(' '),
    ].join('; ')
    return [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy-Report-Only', value: policy }] }]
  },
  experimental: {
    agentUpgrade: 'security',
  },
  turbopack: {
    root: frontendRoot,
  },
}

export default nextConfig
