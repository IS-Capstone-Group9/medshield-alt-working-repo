import { fileURLToPath } from 'node:url'

const frontendRoot = fileURLToPath(new URL('.', import.meta.url))

// Backend URL for server-side proxy. Never exposed to the browser.
const BACKEND = (process.env.BACKEND_API_URL || 'http://localhost:5000').replace(/\/$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // NOTE: 'standalone' is for Docker only — Vercel manages its own output
  experimental: {
    agentUpgrade: 'security',
  },
  turbopack: {
    root: frontendRoot,
  },
  async rewrites() {
    return [
      {
        // Proxy every /api/* call to the backend server-side.
        // The browser always calls the same Vercel origin — no CORS, no localhost.
        source: '/api/:path*',
        destination: `${BACKEND}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
