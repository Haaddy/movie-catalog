import assert from 'node:assert/strict'
import { generateMovieBatch, generateMovieRecord } from './src/generators/index.js'
import { generateLikeCount } from './src/generators/likes.js'
import { generateReviews } from './src/generators/reviews.js'

const SEED = '17a8f38d732f'
const OTHER_SEED = '3ceed3e9693f'
const REGION = 'en-US'
const OTHER_REGION = 'de-DE'
const SAMPLE_SIZE = 10000
const REVIEW_SAMPLE_SIZE = 2000

function summarizeRecord(record) {
    return {
        sequenceIndex: record.sequenceIndex,
        title: record.title,
        actors: record.actors,
        year: record.year,
        genre: record.genre,
        likes: record.likes,
        reviewsCount: record.reviews.length,
        firstReview: record.reviews[0] ?? null
    }
}

function compareRecords(first, second) {
    return {
        title: first.title !== second.title,
        actors: JSON.stringify(first.actors) !== JSON.stringify(second.actors),
        year: first.year !== second.year,
        genre: first.genre !== second.genre,
        likes: first.likes !== second.likes,
        reviews: JSON.stringify(first.reviews) !== JSON.stringify(second.reviews)
    }
}

const baseOptions = { seed: SEED, region: REGION, index: 1, likesAverage: 3.7, reviewsAverage: 3.7 }

console.log('=== 1. Same seed, region and index ===')
const baseRecord = generateMovieRecord(baseOptions)
const sameRecord = generateMovieRecord(baseOptions)
const sameEqual = JSON.stringify(baseRecord) === JSON.stringify(sameRecord)
console.log('Record A:', summarizeRecord(baseRecord))
console.log('Record B:', summarizeRecord(sameRecord))
console.log('Equal:', sameEqual)
assert.ok(sameEqual)

console.log('')
console.log('=== 2. Change seed ===')
const seedRecord = generateMovieRecord({ ...baseOptions, seed: OTHER_SEED })
const seedChanges = compareRecords(baseRecord, seedRecord)
console.log('Original seed:', SEED)
console.log('Changed seed:', OTHER_SEED)
console.log('Original:', summarizeRecord(baseRecord))
console.log('Changed:', summarizeRecord(seedRecord))
console.log('Fields changed:', seedChanges)
assert.ok(Object.values(seedChanges).every(Boolean))

console.log('')
console.log('=== 3. Change region ===')
const regionOptions = { seed: SEED, region: REGION, index: 5, likesAverage: 3.7, reviewsAverage: 3.7 }
const enRecord = generateMovieRecord(regionOptions)
const deRecord = generateMovieRecord({ ...regionOptions, region: OTHER_REGION })
const regionChanges = compareRecords(enRecord, deRecord)
console.log('Region:', REGION)
console.log('Record:', summarizeRecord(enRecord))
console.log('Region:', OTHER_REGION)
console.log('Record:', summarizeRecord(deRecord))
console.log('Fields changed:', regionChanges)
assert.ok(Object.values(regionChanges).every(Boolean))

console.log('')
console.log('=== 4. Change likesAverage only ===')
const likesOptions = { seed: SEED, region: REGION, index: 1, likesAverage: 2, reviewsAverage: 3.7 }
const lowLikesRecord = generateMovieRecord(likesOptions)
const highLikesRecord = generateMovieRecord({ ...likesOptions, likesAverage: 7 })
const likesChanges = compareRecords(lowLikesRecord, highLikesRecord)
console.log('likesAverage 2:', summarizeRecord(lowLikesRecord))
console.log('likesAverage 7:', summarizeRecord(highLikesRecord))
console.log('likes:', lowLikesRecord.likes, '->', highLikesRecord.likes)
console.log('Fields changed:', likesChanges)
assert.equal(likesChanges.title, false)
assert.equal(likesChanges.actors, false)
assert.equal(likesChanges.year, false)
assert.equal(likesChanges.genre, false)
assert.equal(likesChanges.likes, true)
assert.equal(likesChanges.reviews, false)

console.log('')
console.log('=== 5. Change reviewsAverage only ===')
const reviewsOptions = { seed: SEED, region: REGION, index: 1, likesAverage: 2, reviewsAverage: 2 }
const fewReviewsRecord = generateMovieRecord(reviewsOptions)
const manyReviewsRecord = generateMovieRecord({ ...reviewsOptions, reviewsAverage: 6 })
const reviewsChanges = compareRecords(fewReviewsRecord, manyReviewsRecord)
const prefixPreserved = JSON.stringify(manyReviewsRecord.reviews.slice(0, fewReviewsRecord.reviews.length)) === JSON.stringify(fewReviewsRecord.reviews)
console.log('reviewsAverage 2:', summarizeRecord(fewReviewsRecord))
console.log('reviewsAverage 6:', summarizeRecord(manyReviewsRecord))
console.log('Reviews count:', fewReviewsRecord.reviews.length, '->', manyReviewsRecord.reviews.length)
console.log('Fields changed:', reviewsChanges)
console.log('First reviews preserved:', prefixPreserved)
console.log('First review:', fewReviewsRecord.reviews[0])
assert.equal(reviewsChanges.title, false)
assert.equal(reviewsChanges.actors, false)
assert.equal(reviewsChanges.year, false)
assert.equal(reviewsChanges.genre, false)
assert.equal(reviewsChanges.likes, false)
assert.equal(reviewsChanges.reviews, true)
assert.equal(fewReviewsRecord.reviews.length, 2)
assert.equal(manyReviewsRecord.reviews.length, 6)
assert.ok(prefixPreserved)

console.log('')
console.log('=== 6. Average on large sample ===')
let likesSum = 0
for (let i = 1; i <= SAMPLE_SIZE; i += 1) {
    likesSum += generateLikeCount({ seed: SEED, region: REGION, index: i, likesAverage: 3.7 })
}
const likesAverageActual = likesSum / SAMPLE_SIZE
let reviewsSum = 0
for (let i = 1; i <= REVIEW_SAMPLE_SIZE; i += 1) {
    reviewsSum += generateReviews({ seed: SEED, region: REGION, index: i, reviewsAverage: 3.7 }).length
}
const reviewsAverageActual = reviewsSum / REVIEW_SAMPLE_SIZE
console.log('Requested likes average:', 3.7)
console.log('Actual likes average:', likesAverageActual)
console.log('Requested reviews average:', 3.7)
console.log('Actual reviews average:', reviewsAverageActual)
assert.ok(Math.abs(likesAverageActual - 3.7) < 0.05)
assert.ok(Math.abs(reviewsAverageActual - 3.7) < 0.05)

console.log('')
console.log('=== 7. Page 2 independence ===')
const page2Direct = generateMovieBatch({ seed: SEED, region: REGION, page: 2, pageSize: 10, likesAverage: 3.7, reviewsAverage: 3.7 })
const page1 = generateMovieBatch({ seed: SEED, region: REGION, page: 1, pageSize: 10, likesAverage: 3.7, reviewsAverage: 3.7 })
const page2AfterPage1 = generateMovieBatch({ seed: SEED, region: REGION, page: 2, pageSize: 10, likesAverage: 3.7, reviewsAverage: 3.7 })
const singleRecord11 = generateMovieRecord({ seed: SEED, region: REGION, index: 11, likesAverage: 3.7, reviewsAverage: 3.7 })
const page2Stable = JSON.stringify(page2Direct) === JSON.stringify(page2AfterPage1)
const record11Equal = JSON.stringify(page2Direct[0]) === JSON.stringify(singleRecord11)
console.log('Page 1 indices:', page1.map((item) => item.sequenceIndex))
console.log('Page 2 direct indices:', page2Direct.map((item) => item.sequenceIndex))
console.log('Page 2 after page 1 indices:', page2AfterPage1.map((item) => item.sequenceIndex))
console.log('Page 2 stable:', page2Stable)
console.log('Record 11 equal:', record11Equal)
assert.ok(page2Stable)
assert.ok(record11Equal)
console.log('')
console.log('All scenarios passed')
