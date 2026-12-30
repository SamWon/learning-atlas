// Zero-dependency local static preview server with guaranteed ES module MIME types (.mjs -> text/javascript).
// Solves Windows `python -m http.server` serving `.mjs` as `text/plain` (which browsers block for ES modules).
// Usage:
//   node scripts/serve.mjs                  -> serves .site on http://127.0.0.1:8200
//   node scripts/serve.mjs apps/reasoning-lab 8100

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'

const rootDir = resolve(process.cwd(), process.argv[2] || '.site')
const port = Number(process.argv[3] || 8200)
const host = '127.0.0.1'

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
}

const server = createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${host}:${port}`)
    const decoded = decodeURIComponent(reqUrl.pathname)
    let filePath = resolve(rootDir, '.' + decoded)

    // Guard against path traversal outside rootDir
    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }

    let info = await stat(filePath).catch(() => null)
    if (info?.isDirectory()) {
      if (!decoded.endsWith('/')) {
        res.writeHead(301, { Location: decoded + '/' + reqUrl.search })
        res.end()
        return
      }
      filePath = join(filePath, 'index.html')
      info = await stat(filePath).catch(() => null)
    }

    if (!info || !info.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not Found')
      return
    }

    const ext = extname(filePath).toLowerCase()
    const mime = MIME_TYPES[ext] || 'application/octet-stream'
    const body = await readFile(filePath)
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': 'no-cache'
    })
    res.end(body)
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(err instanceof Error ? err.message : 'Internal Server Error')
  }
})

server.listen(port, host, () => {
  console.log(`Serving ${rootDir} at http://${host}:${port}/`)
})
