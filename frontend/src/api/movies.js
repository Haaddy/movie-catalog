import { BASE_URL, handleResponse } from './http.js'

const MOVIES_URL = `${BASE_URL}/api/movies`

function buildMoviesUrl({ seed, region, page, pageSize, likesAverage, reviewsAverage }) {
    const params = new URLSearchParams({
        seed,
        region,
        page: String(page),
        pageSize: String(pageSize),
        likesAverage: String(likesAverage),
        reviewsAverage: String(reviewsAverage),
    })
    return `${MOVIES_URL}?${params.toString()}`
}

const moviesAPI = {
    getPage: (query, signal) =>
        fetch(buildMoviesUrl(query), {
            signal,
        }).then(handleResponse),
}

export default moviesAPI
