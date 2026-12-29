import { createHash, randomBytes } from 'node:crypto'

const SEED_PATTERN = /^[0-9a-f]{12}$/i

export function isValidSeed(value) {
    return typeof value === 'string' && SEED_PATTERN.test(value)
}

export function normalizeSeed(value) {
    if (!isValidSeed(value)) {
        throw new Error('Seed must be a 12-character hex string')
    }
    return value.toLowerCase()
}

export function generateSeed() {
    return randomBytes(6).toString('hex')
}

export function deriveSeed(seed, region, index, field, subIndex = 0) {
    const normalizedSeed = normalizeSeed(seed)
    return createHash('sha256')
        .update(`${normalizedSeed}|${region}|${index}|${field}|${subIndex}`)
        .digest('hex')
}
