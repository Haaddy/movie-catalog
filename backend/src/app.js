import express from 'express'
import moviesRouter from './routes/movies.js'
import seedRouter from './routes/seed.js'
import localesRouter from './routes/locales.js'

const PORT = process.env.PORT || 3000
const app = express()

app.use('/api/movies', moviesRouter)
app.use('/api/seed', seedRouter)
app.use('/api/locales', localesRouter)

app.use((req, res) => {
    res.status(404).json({ error: 'Not found' })
})

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`)
})
