import { generateMovie } from './movie.js'
import { generateLikeCount } from './likes.js'
import { generateReviews } from './reviews.js'
import { generateTrailer } from './trailer.js'

const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 10
const DEFAULT_AVERAGE = 0

export function generateMovieRecord({ seed, region, index, likesAverage = DEFAULT_AVERAGE, reviewsAverage = DEFAULT_AVERAGE }) {
    const movie = generateMovie({ seed, region, index })
    return {
        ...movie,
        likes: generateLikeCount({ seed, region, index, likesAverage }),
        reviews: generateReviews({ seed, region, index, reviewsAverage, movie }),
        trailer: generateTrailer({ seed, region, index, movie })
    }
}

export function generateMovieBatch({ seed, region, page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE, likesAverage = DEFAULT_AVERAGE, reviewsAverage = DEFAULT_AVERAGE }) {
    if (!Number.isInteger(page) || page < 1) {
        throw new Error('Page must be a positive integer')
    }
    if (!Number.isInteger(pageSize) || pageSize < 1) {
        throw new Error('Page size must be a positive integer')
    }
    const start = (page - 1) * pageSize + 1
    const movies = []
    for (let offset = 0; offset < pageSize; offset += 1) {
        movies.push(generateMovieRecord({ seed, region, index: start + offset, likesAverage, reviewsAverage }))
    }
    return movies
}
