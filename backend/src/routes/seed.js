import { Router } from 'express'
import { getRandomSeed } from '../services/seedService.js'

const router = Router()

router.get('/', (req, res) => {
    res.json(getRandomSeed())
})

export default router
