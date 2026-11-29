import { fileURLToPath } from 'node:url'

const frontendRoot = fileURLToPath(new URL('.', import.meta.url))

// Optional external backend URL. When unset, Next.js serves the Express API
// directly via pages/api/[...path].ts on the same Vercel project.
const BACKEND = (process.env.BACKEND_API_URL || '').trim().replace(/\/$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // NOTE: 'standalone' is for Docker only — Vercel manages its own output
  experimental: {
    agentUpgrade: 'security',
    externalDir: true,
  },
  turbopack: {
    root: frontendRoot,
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
