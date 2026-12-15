import { createServer } from 'node:http'
import { createDatabase } from './database/index.js'

const database = await createDatabase()
const port = Number(process.env.PORT ?? 8080)
// Liveness only. No business or user data is served in the UI prototype.
const server = createServer((req, res) => {
  const health = req.method === 'GET' && req.url === '/healthz'
  res.writeHead(health ? 200 : 404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(health ? { status: 'ok' } : { error: 'Not found' }))
})
server.listen(port, () => console.log('Mozaik API: ' + port))
function shutdown() {
  server.close(() => {
    void database.close()
  })
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
