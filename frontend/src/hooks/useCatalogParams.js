import { useMemo, useState } from 'react'
import seedAPI from '../api/seed.js'

const DEFAULT_REGION = 'en-US'
const DEFAULT_SEED = '17a8f38d732f'
const DEFAULT_AVERAGE = '3.7'
const DEFAULT_VIEW_MODE = 'table'
const SEED_PATTERN = /^[0-9a-f]{12}$/
const MAX_AVERAGE = 10

function sanitizeSeed(value) {
    return value.toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 12)
}

function parseAverage(value) {
    if (value.trim() === '') return null
    const number = Number(value)
    if (!Number.isFinite(number) || number < 0 || number > MAX_AVERAGE) return null
    return number
}

export function useCatalogParams() {
    const [region, setRegion] = useState(DEFAULT_REGION)
    const [seed, setSeedState] = useState(DEFAULT_SEED)
    const [likesAverage, setLikesAverage] = useState(DEFAULT_AVERAGE)
    const [reviewsAverage, setReviewsAverage] = useState(DEFAULT_AVERAGE)
    const [viewMode, setViewMode] = useState(DEFAULT_VIEW_MODE)
    const [isGeneratingSeed, setIsGeneratingSeed] = useState(false)
    const [seedError, setSeedError] = useState(null)

    function setSeed(value) {
        setSeedState(sanitizeSeed(value))
    }

    async function randomizeSeed() {
        if (isGeneratingSeed) return
        setIsGeneratingSeed(true)
        setSeedError(null)
        try {
            const data = await seedAPI.getRandom()
            setSeedState(sanitizeSeed(data.seed))
        } catch (error) {
            setSeedError(error.message)
        } finally {
            setIsGeneratingSeed(false)
        }
    }

    const seedValid = SEED_PATTERN.test(seed)
    const likesNumber = parseAverage(likesAverage)
    const reviewsNumber = parseAverage(reviewsAverage)
    const errors = {
        seed: seedValid ? null : 'Seed must be 12 hex characters',
        likesAverage: likesNumber === null ? 'Avg. likes must be between 0 and 10' : null,
        reviewsAverage: reviewsNumber === null ? 'Avg. reviews must be between 0 and 10' : null,
    }
    const validationMessage = errors.seed ?? errors.likesAverage ?? errors.reviewsAverage
    const errorMessage = validationMessage ?? seedError
    const isValid = validationMessage === null
    const query = useMemo(() => {
        if (!isValid) return null
        return {
            seed,
            region,
            likesAverage: likesNumber,
            reviewsAverage: reviewsNumber,
        }
    }, [isValid, seed, region, likesNumber, reviewsNumber])

    return {
        region,
        seed,
        likesAverage,
        reviewsAverage,
        viewMode,
        setRegion,
        setSeed,
        setLikesAverage,
        setReviewsAverage,
        setViewMode,
        randomizeSeed,
        isGeneratingSeed,
        query,
        errors,
        errorMessage,
        isValid,
    }
}
