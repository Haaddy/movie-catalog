import { generateMovieBatch } from '../generators/index.js'
import { normalizeSeed } from '../generators/seed.js'
import { getLocale } from '../generators/locale.js'
import { validateAverage } from '../generators/rng.js'

const DEFAULT_REGION = 'en-US'
const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 10
const DEFAULT_AVERAGE = 0

function parseInteger(value, name, defaultValue) {
    if (value === undefined) {
        return defaultValue
    }
    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`${name} must be a positive integer`)
    }
    const number = Number(value)
    if (!Number.isInteger(number) || number < 1) {
        throw new Error(`${name} must be a positive integer`)
    }
    return number
}

function parseAverage(value, name, defaultValue) {
    if (value === undefined) {
        return defaultValue
    }
    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`${name} must be a number between 0 and 10`)
    }
    return validateAverage(Number(value))
}

export function getMovies(query) {
    const seed = normalizeSeed(query.seed)
    const region = query.region ?? DEFAULT_REGION
    getLocale(region)
    const page = parseInteger(query.page, 'page', DEFAULT_PAGE)
    const pageSize = parseInteger(query.pageSize, 'pageSize', DEFAULT_PAGE_SIZE)
    const likesAverage = parseAverage(query.likesAverage, 'likesAverage', DEFAULT_AVERAGE)
    const reviewsAverage = parseAverage(query.reviewsAverage, 'reviewsAverage', DEFAULT_AVERAGE)
    return generateMovieBatch({ seed, region, page, pageSize, likesAverage, reviewsAverage })
}
