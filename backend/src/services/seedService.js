import { generateSeed } from '../generators/seed.js'

export function getRandomSeed() {
    return { seed: generateSeed() }
}
