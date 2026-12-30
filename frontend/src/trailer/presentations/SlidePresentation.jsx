import { AbsoluteFill } from 'remotion'
import { clamp01, getOrigin } from '../utils.js'

function SlidePresentation({ children, presentationDirection, presentationProgress, passedProps }) {
    const progress = clamp01(presentationProgress)
    const origin = getOrigin(passedProps.direction)
    const isHorizontal = origin === 'left' || origin === 'right'
    const sign = origin === 'left' || origin === 'top' ? -1 : 1
    const offset =
        presentationDirection === 'entering'
            ? sign * (1 - progress) * 100
            : -sign * progress * 100
    const transform = isHorizontal
        ? `translateX(${offset}%)`
        : `translateY(${offset}%)`
    const shadow =
        presentationDirection === 'exiting'
            ? `0 0 ${80 * progress}px ${passedProps.palette.shadow}`
            : undefined

    return (
        <AbsoluteFill style={{ transform, boxShadow: shadow, overflow: 'hidden' }}>
            {children}
        </AbsoluteFill>
    )
}

export default SlidePresentation
