import { createRng, rollAverage } from './rng.js'

export function generateLikeCount({ seed, region, index, likesAverage }) {
    const rng = createRng(seed, region, index, 'likes')
    return rollAverage(rng, likesAverage)
}
