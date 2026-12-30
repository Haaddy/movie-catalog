import { AbsoluteFill } from 'remotion'
import { clamp01, getOrigin } from '../utils.js'

function getWipeClip(origin, progress, direction) {
    const value = Math.round(clamp01(progress) * 1000) / 10
    const rest = Math.round((100 - value) * 10) / 10
    if (direction === 'entering') {
        if (origin === 'left') return `inset(0 ${rest}% 0 0)`
        if (origin === 'right') return `inset(0 0 0 ${rest}%)`
        if (origin === 'top') return `inset(0 0 ${rest}% 0)`
        return `inset(${rest}% 0 0 0)`
    }
    if (origin === 'left') return `inset(0 0 0 ${value}%)`
    if (origin === 'right') return `inset(0 ${value}% 0 0)`
    if (origin === 'top') return `inset(${value}% 0 0 0)`
    return `inset(0 0 ${value}% 0)`
}

function WipePresentation({ children, presentationDirection, presentationProgress, passedProps }) {
    const origin = getOrigin(passedProps.direction)
    const clipPath = getWipeClip(origin, presentationProgress, presentationDirection)

    return <AbsoluteFill style={{ clipPath, overflow: 'hidden' }}>{children}</AbsoluteFill>
}

export default WipePresentation
