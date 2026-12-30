import { AbsoluteFill, useCurrentFrame } from 'remotion'

const GRAIN_TEXTURE =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E\")"

function FilmOverlay({ look, palette }) {
    const frame = useCurrentFrame()
    const grainX = (frame * 17) % 180
    const grainY = (frame * 29) % 180
    const barHeight = `${look.letterbox * 100}%`

    return (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
            <AbsoluteFill
                style={{
                    backgroundImage: GRAIN_TEXTURE,
                    backgroundPosition: `${grainX}px ${grainY}px`,
                    opacity: look.grain * 1.5,
                    mixBlendMode: 'overlay',
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    insetInline: 0,
                    top: 0,
                    height: barHeight,
                    background: palette.shadow,
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    insetInline: 0,
                    bottom: 0,
                    height: barHeight,
                    background: palette.shadow,
                }}
            />
        </AbsoluteFill>
    )
}

export default FilmOverlay
