import { useEffect, useState } from 'react'
import localesAPI from '../api/locales.js'

export function useLocales() {
    const [locales, setLocales] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        localesAPI
            .getAll(controller.signal)
            .then((data) => {
                if (controller.signal.aborted) return
                setLocales(data)
            })
            .catch((fetchError) => {
                if (controller.signal.aborted || fetchError.name === 'AbortError') return
                setError(fetchError.message)
            })
        return () => controller.abort()
    }, [])

    return { locales, error }
}
