import { Router } from 'express'
import { getLocales } from '../services/localesService.js'

const router = Router()

router.get('/', (req, res) => {
    res.json(getLocales())
})

export default router
