import { AbsoluteFill } from 'remotion'
import { clamp01, smoothstep } from '../utils.js'

function ZoomPresentation({ children, presentationDirection, presentationProgress, passedProps }) {
    const progress = clamp01(presentationProgress)
    const intensity = passedProps.intensity ?? 0.7
    const entering = presentationDirection === 'entering'
    const scale = entering
        ? 1 + (1 - progress) * 0.28 * intensity
        : 1 - progress * 0.18 * intensity
    const opacity = entering
        ? smoothstep(0, 0.45, progress)
        : 1 - smoothstep(0.55, 1, progress)
    const blur = (entering ? 1 - progress : progress) * 9 * intensity

    return (
        <AbsoluteFill
            style={{
                opacity,
                transform: `scale(${scale})`,
                filter: `blur(${blur}px)`,
                overflow: 'hidden',
            }}
        >
            {children}
        </AbsoluteFill>
    )
}

export default ZoomPresentation
