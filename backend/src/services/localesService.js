import { readdirSync } from 'node:fs'

const LOCALES_URL = new URL('../data/locales/', import.meta.url)

export function getLocales() {
    return readdirSync(LOCALES_URL)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -5))
        .sort()
}
