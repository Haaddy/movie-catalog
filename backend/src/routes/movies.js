import { Router } from 'express'
import { getMovies } from '../services/moviesService.js'

const router = Router()

router.get('/', (req, res) => {
    try {
        res.json(getMovies(req.query))
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
})

export default router
