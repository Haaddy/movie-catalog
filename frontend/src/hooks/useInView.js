import { useEffect, useRef, useState } from 'react'

export function useInView(rootMargin = '400px 0px') {
    const ref = useRef(null)
    const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
    useEffect(() => {
        const node = ref.current
        if (!node || inView) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setInView(true)
                    observer.disconnect()
                }
            },
            { root: null, rootMargin, threshold: 0 },
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [inView, rootMargin])
    return [ref, inView]
}
