import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { listShots, saveShot } from './src/shotStore'

const shotsDir = fileURLToPath(new URL('./shots', import.meta.url))

// GET /api/shots lists every shot; POST /api/shots/<name> writes shots/<name>.json.
const shotsApi: Plugin = {
  name: 'shots-api',
  configureServer(server) {
    server.middlewares.use('/api/shots', (req, res) => {
      if (req.method === 'GET') {
        res.setHeader('content-type', 'application/json')
        return res.end(JSON.stringify(listShots(shotsDir)))
      }
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', () => {
        try {
          saveShot(shotsDir, decodeURIComponent(req.url!.slice(1)), JSON.parse(body))
          res.end('{}')
        } catch (e) {
          res.statusCode = 400
          res.end(String(e))
        }
      })
    })
  },
}

export default defineConfig({ plugins: [react(), shotsApi] })
