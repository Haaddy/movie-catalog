import { readFileSync } from 'node:fs'

const REGION_PATTERN = /^[a-z]{2}-[A-Z]{2}$/
const localeCache = new Map()

export function getLocale(region) {
    if (typeof region !== 'string' || !REGION_PATTERN.test(region)) {
        throw new Error(`Invalid region: ${region}`)
    }
    if (!localeCache.has(region)) {
        const path = new URL(`../data/locales/${region}.json`, import.meta.url)
        try {
            localeCache.set(region, JSON.parse(readFileSync(path, 'utf8')))
        } catch {
            throw new Error(`Unsupported region: ${region}`)
        }
    }
    return localeCache.get(region)
}
