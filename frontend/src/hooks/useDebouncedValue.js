import { useEffect, useState } from 'react'

export function useDebouncedValue(value, delay) {
    const [debounced, setDebounced] = useState(value)
    const serialized = JSON.stringify(value)

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebounced(JSON.parse(serialized))
        }, delay)
        return () => clearTimeout(timer)
    }, [serialized, delay])

    return debounced
}
