import { useEffect, useRef } from 'react'

export function useInfiniteScroll({ onLoadMore, enabled, rootMargin = '0px 0px 600px 0px' }) {
    const sentinelRef = useRef(null)
    const callbackRef = useRef(onLoadMore)

    useEffect(() => {
        callbackRef.current = onLoadMore
    })

    useEffect(() => {
        if (!enabled) return
        const sentinel = sentinelRef.current
        if (!sentinel) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    callbackRef.current()
                }
            },
            {
                root: null,
                rootMargin,
                threshold: 0,
            },
        )
        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [enabled, rootMargin])

    return sentinelRef
}
