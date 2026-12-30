import { AbsoluteFill } from 'remotion'
import { clamp01, smoothstep, withAlpha } from '../utils.js'

const BAR_COUNT = 5

function GlitchPresentation({ children, presentationDirection, presentationProgress, passedProps }) {
    const progress = clamp01(presentationProgress)
    const intensity = passedProps.intensity ?? 0.7
    const entering = presentationDirection === 'entering'
    const burst = Math.sin(Math.PI * progress) * intensity
    const direction = entering ? 1 : -1
    const shift = Math.sin(progress * 46 + (entering ? 0 : 2.4)) * burst * 24
    const skew = Math.sin(progress * 29 + (entering ? 1 : 3)) * burst * 2.4
    const hue = Math.sin(progress * 34) * burst * 28
    const opacity = entering
        ? smoothstep(0, 0.22, progress)
        : 1 - smoothstep(0.78, 1, progress)
    const bars = Array.from({ length: BAR_COUNT }, (_, index) => {
        const seed = index * 1.73 + (entering ? 0.4 : 2.1)
        return {
            top: `${(Math.sin(seed + progress * 7) * 0.5 + 0.5) * 94}%`,
            height: `${2 + (Math.sin(seed * 2 + progress * 11) * 0.5 + 0.5) * 7}%`,
            opacity: burst * (0.45 + (index % 2) * 0.25),
            background:
                index % 2 === 0
                    ? withAlpha(passedProps.palette.accent, 0.8)
                    : withAlpha(passedProps.palette.secondary, 0.8),
        }
    })

    return (
        <AbsoluteFill style={{ opacity, overflow: 'hidden' }}>
            <AbsoluteFill
                style={{
                    transform: `translateX(${shift * direction}px) skewX(${skew * direction}deg)`,
                    filter: `hue-rotate(${hue}deg) saturate(${1 + burst * 0.5}) contrast(${1 + burst * 0.12})`,
                }}
            >
                {children}
            </AbsoluteFill>
            {bars.map((bar, index) => (
                <div
                    key={index}
                    style={{
                        position: 'absolute',
                        left: `${-4 + (index % 2) * 6}%`,
                        width: '92%',
                        top: bar.top,
                        height: bar.height,
                        background: bar.background,
                        opacity: bar.opacity,
                        mixBlendMode: 'screen',
                        transform: `translateX(${shift * direction * 0.7 * (index % 2 === 0 ? 1 : -1)}px)`,
                    }}
                />
            ))}
        </AbsoluteFill>
    )
}

export default GlitchPresentation
