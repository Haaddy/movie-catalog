import { createRng, pick, randomInt, seedFaker } from './rng.js'
import { getLocale } from './locale.js'

const MIN_ACTORS = 2
const MAX_ACTORS = 4
const MIN_YEAR = 1950
const MAX_YEAR = 2026

export function generateTitle(seed, region, index) {
    const locale = getLocale(region)
    const rng = createRng(seed, region, index, 'title')
    const template = pick(rng, locale.titleTemplates)
    const adjective = pick(rng, locale.titleAdjectives)
    const noun = pick(rng, locale.titleNouns)
    return template
        .replace('{adjective}', adjective)
        .replace('{noun}', noun)
}

export function generateActors(seed, region, index) {
    const countRng = createRng(seed, region, index, 'actors-count')
    const count = randomInt(countRng, MIN_ACTORS, MAX_ACTORS)
    const actors = []
    for (let i = 0; i < count; i += 1) {
        const faker = seedFaker(seed, region, index, 'actor', i)
        actors.push(faker.person.fullName())
    }
    return actors
}

export function generateYear(seed, region, index) {
    const rng = createRng(seed, region, index, 'year')
    return randomInt(rng, MIN_YEAR, MAX_YEAR)
}

export function generateGenre(seed, region, index) {
    const locale = getLocale(region)
    const rng = createRng(seed, region, index, 'genre')
    return pick(rng, locale.genres)
}

export function generateMovie({ seed, region, index }) {
    return {
        sequenceIndex: index,
        title: generateTitle(seed, region, index),
        actors: generateActors(seed, region, index),
        year: generateYear(seed, region, index),
        genre: generateGenre(seed, region, index)
    }
}
