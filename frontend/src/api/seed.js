import { BASE_URL, handleResponse } from './http.js'

const SEED_URL = `${BASE_URL}/api/seed`

const seedAPI = {
    getRandom: (signal) =>
        fetch(SEED_URL, {
            signal,
        }).then(handleResponse),
}

export default seedAPI
