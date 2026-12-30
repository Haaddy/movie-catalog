import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { CLIP_LIBRARY, getClipById } from './src/generators/clips.js'
import { generateMovieBatch, generateMovieRecord } from './src/generators/index.js'
import { generateLikeCount } from './src/generators/likes.js'
import { generateReviews } from './src/generators/reviews.js'

const SEED = '17a8f38d732f'
const OTHER_SEED = '3ceed3e9693f'
const REGION = 'en-US'
const OTHER_REGION = 'de-DE'
const SAMPLE_SIZE = 10000
const REVIEW_SAMPLE_SIZE = 2000
const TRAILER_SAMPLE_SIZE = 120

function summarizeRecord(record) {
    return {
        sequenceIndex: record.sequenceIndex,
        title: record.title,
        actors: record.actors,
        year: record.year,
        genre: record.genre,
        likes: record.likes,
        reviewsCount: record.reviews.length,
        firstReview: record.reviews[0] ?? null,
        trailerScenes: record.trailer.scenes.map((scene) => `${scene.type}:${scene.variant}`).join(' > '),
        trailerDuration: record.trailer.durationInFrames
    }
}

function compareRecords(first, second) {
    return {
        title: first.title !== second.title,
        actors: JSON.stringify(first.actors) !== JSON.stringify(second.actors),
        year: first.year !== second.year,
        genre: first.genre !== second.genre,
        likes: first.likes !== second.likes,
        reviews: JSON.stringify(first.reviews) !== JSON.stringify(second.reviews),
        trailer: JSON.stringify(first.trailer) !== JSON.stringify(second.trailer)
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
assert.equal(likesChanges.trailer, false)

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
assert.equal(reviewsChanges.trailer, false)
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
console.log('=== 8. Trailer descriptor invariants ===')
const trailerSceneTypes = ['clip', 'caption', 'title', 'credit']
const audioLayerTypes = ['drone', 'pulse', 'riser', 'impact', 'whoosh', 'melody']
const tintBlends = ['soft-light', 'overlay', 'color']
for (const clip of CLIP_LIBRARY) {
    assert.ok(existsSync(new URL(`../frontend/public/trailer-clips/${clip.file}`, import.meta.url)))
}
let trailerChecked = 0
for (const region of [REGION, OTHER_REGION]) {
    for (let index = 1; index <= TRAILER_SAMPLE_SIZE; index += 1) {
        const record = generateMovieRecord({ seed: SEED, region, index, likesAverage: 3.7, reviewsAverage: 3.7 })
        const trailer = record.trailer
        assert.equal(trailer.version, 1)
        assert.equal(trailer.width, 1280)
        assert.equal(trailer.height, 720)
        assert.equal(trailer.fps, 30)
        assert.ok(trailer.durationInFrames >= 150)
        assert.ok(trailer.durationInFrames <= 300)
        assert.deepEqual(trailer.scenes.map((scene) => scene.type), trailerSceneTypes)
        assert.equal(trailer.transitions.length, trailer.scenes.length - 1)
        let expectedStart = 0
        const usedClipIds = new Set()
        trailer.scenes.forEach((scene, sceneIndex) => {
            assert.equal(scene.id, `scene-${sceneIndex + 1}`)
            if (sceneIndex > 0) {
                expectedStart += trailer.scenes[sceneIndex - 1].durationInFrames - trailer.transitions[sceneIndex - 1].durationInFrames
            }
            assert.equal(scene.startFrame, expectedStart)
            assert.ok(scene.durationInFrames > 0)
            const libraryClip = getClipById(scene.clip.id)
            assert.ok(libraryClip)
            assert.equal(scene.clip.src, libraryClip.src)
            assert.equal(scene.clip.sourceDurationInFrames, libraryClip.durationInFrames)
            assert.equal(usedClipIds.has(scene.clip.id), false)
            usedClipIds.add(scene.clip.id)
            assert.ok(Number.isInteger(scene.clip.startFrom) && scene.clip.startFrom >= 0)
            assert.ok(scene.clip.playbackRate >= 0.85 && scene.clip.playbackRate <= 1.15)
            assert.ok(scene.clip.startFrom + Math.ceil(scene.durationInFrames * scene.clip.playbackRate) <= scene.clip.sourceDurationInFrames)
            assert.ok(scene.grade.contrast >= 0.9 && scene.grade.contrast <= 1.4)
            assert.ok(scene.grade.saturation >= 0.5 && scene.grade.saturation <= 1.3)
            assert.ok(scene.grade.brightness >= 0.5 && scene.grade.brightness <= 1.1)
            assert.match(scene.grade.tintColor, /^#[0-9a-f]{6}$/)
            assert.ok(scene.grade.tintOpacity >= 0.05 && scene.grade.tintOpacity <= 0.4)
            assert.ok(tintBlends.includes(scene.grade.tintBlend))
            assert.ok(scene.grade.scrimOpacity >= 0 && scene.grade.scrimOpacity <= 0.7)
            if (scene.type === 'clip') {
                assert.equal(scene.variant, 'footage')
                assert.equal(scene.grade.scrimOpacity, 0)
            } else {
                assert.ok(scene.grade.scrimOpacity > 0)
            }
            assert.ok(scene.camera.zoomFrom >= 1 && scene.camera.zoomFrom <= 1.4)
            assert.ok(scene.camera.zoomTo >= 1 && scene.camera.zoomTo <= 1.4)
            assert.ok(Math.abs(scene.camera.panXFrom) <= 3 && Math.abs(scene.camera.panXTo) <= 3)
            assert.ok(Math.abs(scene.camera.panYFrom) <= 2 && Math.abs(scene.camera.panYTo) <= 2)
            assert.ok(Math.abs(scene.camera.rotateFrom) <= 1 && Math.abs(scene.camera.rotateTo) <= 1)
        })
        assert.equal(usedClipIds.size, trailer.scenes.length)
        const lastScene = trailer.scenes.at(-1)
        assert.equal(trailer.durationInFrames, lastScene.startFrame + lastScene.durationInFrames)
        trailer.transitions.forEach((transition, transitionIndex) => {
            const previousScene = trailer.scenes[transitionIndex]
            const nextScene = trailer.scenes[transitionIndex + 1]
            assert.equal(transition.afterSceneId, previousScene.id)
            assert.equal(transition.beforeSceneId, nextScene.id)
            assert.ok(transition.durationInFrames > 0)
            assert.ok(transition.durationInFrames < previousScene.durationInFrames)
            assert.ok(transition.durationInFrames < nextScene.durationInFrames)
        })
        const firstScene = trailer.scenes[0]
        assert.ok(trailer.coverFrame >= firstScene.startFrame)
        assert.ok(trailer.coverFrame < firstScene.startFrame + firstScene.durationInFrames - trailer.transitions[0].durationInFrames)
        const titleIndex = trailer.scenes.findIndex((scene) => scene.type === 'title')
        const titleScene = trailer.scenes[titleIndex]
        const outgoingTransition = trailer.transitions[titleIndex]
        assert.equal(titleScene.text, record.title)
        assert.equal(titleScene.meta.genre, record.genre)
        assert.equal(titleScene.meta.year, record.year)
        assert.ok(trailer.posterFrame >= titleScene.startFrame)
        assert.ok(trailer.posterFrame < titleScene.startFrame + titleScene.durationInFrames - outgoingTransition.durationInFrames)
        for (const key of ['background', 'foreground', 'accent', 'secondary', 'shadow']) {
            assert.match(trailer.palette[key], /^#[0-9a-f]{6}$/)
        }
        assert.ok(trailer.look.grain >= 0 && trailer.look.grain <= 1)
        assert.ok(trailer.look.letterbox >= 0 && trailer.look.letterbox <= 1)
        assert.equal('vignette' in trailer.look, false)
        const captionScene = trailer.scenes.find((scene) => scene.type === 'caption')
        const creditScene = trailer.scenes.find((scene) => scene.type === 'credit')
        assert.ok(captionScene.text.length > 0)
        assert.ok(creditScene.text.length > 0)
        assert.equal(captionScene.text.includes('{'), false)
        assert.equal(creditScene.text.includes('{'), false)
        assert.ok(trailer.audio.layers.length >= audioLayerTypes.length)
        assert.deepEqual([...new Set(trailer.audio.layers.map((layer) => layer.type))].sort(), [...audioLayerTypes].sort())
        const layerIds = new Set()
        for (const layer of trailer.audio.layers) {
            assert.equal(layerIds.has(layer.id), false)
            layerIds.add(layer.id)
            assert.ok(layer.startFrame >= 0)
            assert.ok(layer.durationInFrames > 0)
            assert.ok(layer.startFrame + layer.durationInFrames <= trailer.durationInFrames)
            assert.ok(layer.notes.length > 0)
            assert.ok(layer.notes.every((note) => Number.isInteger(note) && note >= 0 && note <= 127))
            assert.ok(layer.params.gain > 0 && layer.params.gain <= 1)
        }
        trailerChecked += 1
    }
}
const sampleTrailer = baseRecord.trailer
console.log('Descriptors checked:', trailerChecked)
console.log('Regions:', REGION, OTHER_REGION)
console.log('Duration (frames):', sampleTrailer.durationInFrames)
console.log('Cover frame:', sampleTrailer.coverFrame)
console.log('Poster frame:', sampleTrailer.posterFrame)
console.log('Palette:', sampleTrailer.palette)
console.log('Scenes:', sampleTrailer.scenes.map((scene) => `${scene.startFrame}+${scene.durationInFrames} ${scene.type}:${scene.variant}`))
console.log('Transitions:', sampleTrailer.transitions.map((transition) => `${transition.type} ${transition.durationInFrames}`))
console.log('Audio:', sampleTrailer.audio.bpm, 'bpm,', sampleTrailer.audio.scale, 'root', sampleTrailer.audio.rootMidi, 'layers:', sampleTrailer.audio.layers.map((layer) => layer.type))
console.log('')
console.log('All scenarios passed')
