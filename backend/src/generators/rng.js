import seedrandom from 'seedrandom'
import { allFakers } from '@faker-js/faker'
import { deriveSeed } from './seed.js'

const MIN_AVERAGE = 0
const MAX_AVERAGE = 10

export function createRng(seed, region, index, field, subIndex = 0) {
    return seedrandom(deriveSeed(seed, region, index, field, subIndex))
}

export function seedFaker(seed, region, index, field, subIndex = 0) {
    const exactKey = region.replace('-', '_')
    const languageKey = region.split('-')[0]
    const faker = allFakers[exactKey] ?? allFakers[languageKey]
    if (!faker) {
        throw new Error(`Unsupported region: ${region}`)
    }
    const derived = deriveSeed(seed, region, index, field, subIndex)
    faker.seed(Number.parseInt(derived.slice(0, 8), 16))
    return faker
}

export function randomInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1))
}

export function pick(rng, items) {
    return items[randomInt(rng, 0, items.length - 1)]
}

export function validateAverage(value) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < MIN_AVERAGE || value > MAX_AVERAGE) {
        throw new Error('Average must be a number between 0 and 10')
    }
    return value
}

export function rollAverage(rng, average) {
    validateAverage(average)
    const base = Math.floor(average)
    const fraction = average - base
    if (fraction === 0) {
        return base
    }
    return base + (rng() < fraction ? 1 : 0)
}
