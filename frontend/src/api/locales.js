import { BASE_URL, handleResponse } from './http.js'

const LOCALES_URL = `${BASE_URL}/api/locales`

const localesAPI = {
    getAll: (signal) =>
        fetch(LOCALES_URL, {
            signal,
        }).then(handleResponse),
}

export default localesAPI
