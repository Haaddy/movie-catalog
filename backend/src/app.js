import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import moviesRouter from './routes/movies.js'
import seedRouter from './routes/seed.js'
import localesRouter from './routes/locales.js'

const PORT = process.env.PORT || 3000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FRONTEND_DIST = path.resolve(__dirname, '../../frontend/dist')
const INDEX_HTML = path.join(FRONTEND_DIST, 'index.html')
const app = express()

app.use('/api/movies', moviesRouter)
app.use('/api/seed', seedRouter)
app.use('/api/locales', localesRouter)
app.use(express.static(FRONTEND_DIST))

app.use((req, res) => {
    const isApi = req.path === '/api' || req.path.startsWith('/api/')
    const isPageRequest = req.method === 'GET' && !isApi && path.extname(req.path) === ''
    if (isPageRequest && existsSync(INDEX_HTML)) {
        res.sendFile(INDEX_HTML)
        return
    }
    res.status(404).json({ error: 'Not found' })
})

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`)
})
