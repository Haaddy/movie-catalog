import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion'
import ClipBackdrop from '../components/ClipBackdrop.jsx'
import {
    FONT_DISPLAY,
    FONT_MONO,
    clamp,
    clamp01,
    fillLineBreaks,
    frameProgress,
    lerp,
    smoothstep,
    splitWords,
    withAlpha,
} from '../utils.js'

const SIZE_SCALE = {
    sm: 0.82,
    md: 1,
    lg: 1.16,
}

function easeOut(value) {
    return Easing.out(Easing.cubic)(clamp01(value))
}

function getCreditLines(text) {
    const words = splitWords(text)
    if (words.length <= 2) return [words]
    const maxChars = Math.max(12, Math.ceil(text.length / 2) + 4)
    return fillLineBreaks(words, maxChars).slice(0, 3).map((line) => line.split(' '))
}

function getLongestLine(lines) {
    return lines.reduce((value, line) => Math.max(value, line.join(' ').length), 1)
}

function CreditFrame({ align, children }) {
    const centered = align === 'center'
    return (
        <AbsoluteFill
            style={{
                justifyContent: 'center',
                alignItems: centered ? 'center' : 'flex-start',
                padding: '118px 110px 96px',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: 1060,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: centered ? 'center' : 'flex-start',
                    textAlign: centered ? 'center' : 'left',
                }}
            >
                {children}
            </div>
        </AbsoluteFill>
    )
}

function Minimal({ scene, palette, frame }) {
    const { params } = scene
    const end = Math.max(12, scene.durationInFrames * 0.34)
    const progress = easeOut(frame / end)
    const fontSize = clamp(720 / Math.max(1, scene.text.length * 0.64), 20, 34)
    const scale = SIZE_SCALE[params.size] ?? 1
    const centered = params.align === 'center'

    return (
        <CreditFrame align={params.align}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: centered ? 'center' : 'flex-start',
                    opacity: progress,
                }}
            >
                <div
                    style={{
                        maxWidth: 1000,
                        fontFamily: FONT_MONO,
                        fontWeight: 500,
                        fontSize: fontSize * scale,
                        lineHeight: 1.55,
                        letterSpacing: `${params.letterSpacing}em`,
                        textTransform: 'uppercase',
                        color: palette.foreground,
                        transform: `translateY(${(1 - progress) * 18}px)`,
                    }}
                >
                    {scene.text}
                </div>
            </div>
        </CreditFrame>
    )
}

function Stacked({ scene, palette, frame }) {
    const { params } = scene
    const lines = getCreditLines(scene.text)
    const scale = SIZE_SCALE[params.size] ?? 1
    const fontSize = clamp(1040 / (getLongestLine(lines) * 0.47), 54, 132) * scale
    const end = Math.max(14, scene.durationInFrames * 0.42)
    const perLine = end * 0.64
    const stagger = lines.length > 1 ? (end - perLine) / (lines.length - 1) : 0
    const axis = params.direction === 'left' || params.direction === 'right' ? 'X' : 'Y'
    const sign = params.direction === 'left' || params.direction === 'up' ? -1 : 1

    return (
        <CreditFrame align={params.align}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    gap: fontSize * 0.02,
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize,
                    lineHeight: 0.92,
                    color: palette.foreground,
                }}
            >
                {lines.map((line, index) => {
                    const progress = easeOut((frame - index * stagger) / perLine)
                    const isLast = index === lines.length - 1
                    return (
                        <div
                            key={index}
                            style={{
                                overflow: 'hidden',
                                paddingBottom: fontSize * 0.06,
                                maxWidth: '100%',
                            }}
                        >
                            <div
                                style={{
                                    color: isLast && lines.length > 1 ? palette.accent : palette.foreground,
                                    letterSpacing: `${params.letterSpacing}em`,
                                    opacity: progress,
                                    transform: `translate${axis}(${sign * (1 - progress) * 90}px)`,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {line.join(' ')}
                            </div>
                        </div>
                    )
                })}
            </div>
        </CreditFrame>
    )
}

function Outline({ scene, palette, frame }) {
    const { params } = scene
    const lines = getCreditLines(scene.text)
    const scale = SIZE_SCALE[params.size] ?? 1
    const fontSize = clamp(1080 / (getLongestLine(lines) * 0.48), 56, 168) * scale
    const end = Math.max(16, scene.durationInFrames * 0.44)
    const fillStart = end * 1.08
    const fillWindow = Math.max(16, scene.durationInFrames * 0.26)

    return (
        <CreditFrame align={params.align}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    gap: fontSize * 0.03,
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize,
                    lineHeight: 0.92,
                }}
            >
                {lines.map((line, index) => {
                    const text = line.join(' ')
                    const entry = easeOut((frame - index * 4) / end)
                    const fill = easeOut((frame - fillStart - index * 3) / fillWindow)
                    const stroke = `${2 + params.letterSpacing * 5}px ${palette.accent}`
                    const content = (
                        <span
                            style={{
                                display: 'block',
                                letterSpacing: `${params.letterSpacing}em`,
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {text}
                        </span>
                    )
                    return (
                        <div
                            key={index}
                            style={{
                                position: 'relative',
                                width: '100%',
                                display: 'flex',
                                justifyContent: params.align === 'center' ? 'center' : 'flex-start',
                                overflow: 'hidden',
                                paddingBottom: fontSize * 0.05,
                                opacity: entry,
                                transform: `translateY(${(1 - entry) * 50}px)`,
                            }}
                        >
                            <span
                                style={{
                                    color: 'transparent',
                                    WebkitTextStroke: stroke,
                                }}
                            >
                                {content}
                            </span>
                            <span
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    justifyContent: params.align === 'center' ? 'center' : 'flex-start',
                                    color: palette.foreground,
                                    clipPath: `inset(0 ${100 - fill * 100}% 0 0)`,
                                }}
                            >
                                {content}
                            </span>
                        </div>
                    )
                })}
            </div>
        </CreditFrame>
    )
}

function Marquee({ scene, palette, frame }) {
    const { params } = scene
    const scale = SIZE_SCALE[params.size] ?? 1
    const progress = frameProgress(frame, scene.durationInFrames)
    const end = Math.max(12, scene.durationInFrames * 0.3)
    const appear = easeOut(frame / end)
    const opposite = params.direction === 'right' || params.direction === 'down'
    const direction = opposite ? 1 : -1
    const primarySize = 118 * scale
    const repeated = Array.from({ length: 4 }, () => scene.text)
    const secondary = Array.from({ length: 8 }, () => scene.text)
    const primaryShift = lerp(14, -34, progress) * direction
    const secondaryShift = lerp(-22, 8, progress) * direction

    return (
        <AbsoluteFill style={{ justifyContent: 'center', opacity: appear }}>
            <div
                style={{
                    width: '100%',
                    overflow: 'hidden',
                    paddingBlock: 22,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: primarySize * 0.42,
                        width: 'max-content',
                        transform: `translateX(${primaryShift}%)`,
                        fontFamily: FONT_DISPLAY,
                        fontWeight: 400,
                        fontSize: primarySize,
                        lineHeight: 0.9,
                        letterSpacing: `${params.letterSpacing}em`,
                        whiteSpace: 'nowrap',
                    }}
                >
                    {repeated.map((text, index) => (
                        <span key={index} style={{ display: 'flex', alignItems: 'center', gap: primarySize * 0.42 }}>
                            <span style={{ color: index % 2 === 0 ? palette.foreground : palette.accent }}>
                                {text}
                            </span>
                            <span style={{ color: palette.accent, fontSize: primarySize * 0.5 }}>✦</span>
                        </span>
                    ))}
                </div>
            </div>
            <div
                style={{
                    width: '100%',
                    overflow: 'hidden',
                    marginTop: 20,
                    transform: `translateX(${secondaryShift}%)`,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        gap: 42,
                        width: 'max-content',
                        fontFamily: FONT_MONO,
                        fontSize: 16,
                        fontWeight: 500,
                        letterSpacing: '0.34em',
                        textTransform: 'uppercase',
                        color: withAlpha(palette.foreground, 0.58),
                        whiteSpace: 'nowrap',
                    }}
                >
                    {secondary.map((text, index) => (
                        <span key={index} style={{ color: index % 3 === 0 ? palette.accent : undefined }}>
                            {text}
                        </span>
                    ))}
                </div>
            </div>
        </AbsoluteFill>
    )
}

const VARIANTS = {
    minimal: Minimal,
    stacked: Stacked,
    outline: Outline,
    marquee: Marquee,
}

function CreditScene({ scene, palette }) {
    const frame = useCurrentFrame()
    const Variant = VARIANTS[scene.variant] ?? Minimal
    const progress = frameProgress(frame, scene.durationInFrames)
    const fadeOut = 1 - smoothstep(0.8, 1, progress)
    return (
        <AbsoluteFill style={{ overflow: 'hidden', background: palette.background }}>
            <AbsoluteFill style={{ opacity: fadeOut }}>
                <ClipBackdrop scene={scene} palette={palette} />
                <Variant scene={scene} palette={palette} frame={frame} />
            </AbsoluteFill>
        </AbsoluteFill>
    )
}

export default CreditScene
