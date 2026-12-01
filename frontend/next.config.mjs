import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendRoot = fileURLToPath(new URL('.', import.meta.url))
const frontendNodeModules = path.resolve(frontendRoot, 'node_modules')

// Optional external backend URL. When unset, Next.js serves the Express API
// directly via pages/api/[...path].ts on the same Vercel project.
const BACKEND = (process.env.BACKEND_API_URL || '').trim().replace(/\/$/, '')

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
  // NOTE: 'standalone' is for Docker only — Vercel manages its own output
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
    externalDir: true,
  },
  turbopack: {
    root: frontendRoot,
  },
  webpack(config) {
    config.resolve.modules = [
      ...(config.resolve.modules || ['node_modules']),
      frontendNodeModules,
    ]
    return config
  },
  async rewrites() {
    if (!BACKEND) return []
    return [
      {
        // Proxy every /api/* call to an external backend when BACKEND_API_URL is set.
        source: '/api/:path*',
        destination: `${BACKEND}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
