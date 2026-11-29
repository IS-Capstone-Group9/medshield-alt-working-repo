import type { NextApiRequest, NextApiResponse } from 'next'
import app from '../../../backend/src/server'

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.url) {
    const [pathname, search = ''] = req.url.split('?')
    if (search) {
      const params = new URLSearchParams(search)
      params.delete('path')
      const qs = params.toString()
      req.url = qs ? `${pathname}?${qs}` : pathname
    }
  }
  if (req.query && 'path' in req.query) {
    delete req.query.path
  }
  return app(req, res)
}
