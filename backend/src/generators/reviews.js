import { createRng, pick, randomInt, rollAverage, seedFaker } from './rng.js'
import { getLocale } from './locale.js'
import { generateMovie } from './movie.js'

const REVIEWS_MAX = 10
const MIN_RATING = 1
const MAX_RATING = 10
const REVIEW_DATE_FROM = new Date('2020-01-01T00:00:00.000Z')
const REVIEW_DATE_TO = new Date('2026-01-01T00:00:00.000Z')

export function generateReviewAuthor(seed, region, index, slot) {
    const faker = seedFaker(seed, region, index, 'review-author', slot)
    return faker.person.fullName()
}

export function generateReviewRating(seed, region, index, slot) {
    const rng = createRng(seed, region, index, 'review-rating', slot)
    return randomInt(rng, MIN_RATING, MAX_RATING)
}

export function generateReviewDate(seed, region, index, slot) {
    const faker = seedFaker(seed, region, index, 'review-date', slot)
    const date = faker.date.between({ from: REVIEW_DATE_FROM, to: REVIEW_DATE_TO })
    return date.toISOString().slice(0, 10)
}

export function generateReviewText(seed, region, index, slot, context = {}) {
    const locale = getLocale(region)
    const rng = createRng(seed, region, index, 'review-text', slot)
    const template = pick(rng, locale.reviewTemplates)
    return template
        .replace('{title}', context.title ?? '')
        .replace('{genre}', context.genre ?? '')
        .replace('{actor}', context.actors?.[0] ?? '')
}

export function generateReviewSlot(seed, region, index, slot, context = {}) {
    return {
        author: generateReviewAuthor(seed, region, index, slot),
        rating: generateReviewRating(seed, region, index, slot),
        date: generateReviewDate(seed, region, index, slot),
        text: generateReviewText(seed, region, index, slot, context)
    }
}

export function generateReviews({ seed, region, index, reviewsAverage, movie }) {
    const rng = createRng(seed, region, index, 'reviews-count')
    const count = rollAverage(rng, reviewsAverage)
    const context = movie ?? generateMovie({ seed, region, index })
    const reviews = []
    for (let slot = 0; slot < REVIEWS_MAX; slot += 1) {
        reviews.push(generateReviewSlot(seed, region, index, slot, context))
    }
    return reviews.slice(0, count)
}
