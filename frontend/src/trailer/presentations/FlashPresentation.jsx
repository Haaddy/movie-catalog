import { AbsoluteFill } from 'remotion'
import { clamp01, smoothstep } from '../utils.js'

function FlashPresentation({ children, presentationDirection, presentationProgress, passedProps }) {
    const progress = clamp01(presentationProgress)
    const intensity = passedProps.intensity ?? 0.7
    const entering = presentationDirection === 'entering'
    const flash = Math.pow(Math.sin(Math.PI * progress), 1.6) * intensity
    const opacity = entering
        ? smoothstep(0, 0.36, progress)
        : 1 - smoothstep(0.64, 1, progress)
    const scale = entering ? 1.035 - progress * 0.035 : 1 + progress * 0.045

    return (
        <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, overflow: 'hidden' }}>
            {children}
            <AbsoluteFill
                style={{
                    backgroundColor: '#ffffff',
                    opacity: flash * 0.62,
                    mixBlendMode: 'screen',
                }}
            />
        </AbsoluteFill>
    )
}

export default FlashPresentation
