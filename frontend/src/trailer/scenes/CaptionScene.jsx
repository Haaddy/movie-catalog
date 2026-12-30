import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion'
import ClipBackdrop from '../components/ClipBackdrop.jsx'
import {
    FONT_DISPLAY,
    FONT_MONO,
    FONT_SERIF,
    clamp,
    clamp01,
    fillLineBreaks,
    fitDisplaySize,
    frameProgress,
    lerp,
    smoothstep,
    splitWords,
} from '../utils.js'

function easeOut(value) {
    return Easing.out(Easing.cubic)(clamp01(value))
}

function entryFrames(duration, speed) {
    return Math.max(12, Math.min(duration * 0.44, 34 / Math.max(0.4, speed)))
}

function CaptionLayout({ align, children }) {
    const centered = align === 'center'
    return (
        <AbsoluteFill
            style={{
                justifyContent: 'center',
                alignItems: centered ? 'center' : 'flex-start',
                padding: '120px 110px 104px',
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

function WordsRise({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const perWord = Math.max(6, end * 0.42)
    const stagger = words.length > 1 ? (end - perWord) / (words.length - 1) : 0
    const axis = params.direction === 'left' || params.direction === 'right' ? 'X' : 'Y'
    const sign = params.direction === 'left' || params.direction === 'up' ? -1 : 1
    const fontSize = fitDisplaySize(scene.text, 104, 42, 1020)
    const exit = smoothstep(0.82, 1, frameProgress(frame, scene.durationInFrames))

    return (
        <CaptionLayout align={params.align}>
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: params.align === 'center' ? 'center' : 'flex-start',
                    gap: `0 ${fontSize * 0.24}px`,
                    fontFamily: FONT_DISPLAY,
                    fontSize,
                    lineHeight: 0.96,
                    letterSpacing: `${params.letterSpacing}em`,
                    color: palette.foreground,
                    opacity: 1 - exit,
                    maxWidth: '100%',
                }}
            >
                {words.map((word, index) => {
                    const progress = easeOut((frame - index * stagger) / perWord)
                    const isLast = index === words.length - 1
                    return (
                        <span
                            key={`${word}-${index}`}
                            style={{
                                display: 'inline-block',
                                color: isLast ? palette.accent : palette.foreground,
                                opacity: progress,
                                transform: `translate${axis}(${sign * (1 - progress) * 72}px)`,
                            }}
                        >
                            {word}
                        </span>
                    )
                })}
            </div>
        </CaptionLayout>
    )
}

function LettersTrack({ scene, palette, frame }) {
    const { params } = scene
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progress = easeOut(frame / end)
    const fontSize = clamp(
        900 / Math.max(1, scene.text.length * (0.4 + params.letterSpacing + 0.05)),
        30,
        88,
    )
    const tracking = lerp(0.42, params.letterSpacing + 0.05, progress)
    const exit = smoothstep(0.84, 1, frameProgress(frame, scene.durationInFrames))
    const letters = Array.from(scene.text)

    return (
        <CaptionLayout align={params.align}>
            <div
                style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize,
                    lineHeight: 1.12,
                    letterSpacing: `${tracking}em`,
                    color: palette.foreground,
                    opacity: easeOut(frame / Math.max(5, end * 0.5)) * (1 - exit),
                    transform: `scale(${lerp(params.scaleFrom, 1, progress)})`,
                    transformOrigin: params.align === 'center' ? '50% 50%' : '0% 50%',
                    whiteSpace: 'pre-wrap',
                    maxWidth: '100%',
                }}
            >
                {letters.map((letter, index) => (
                    <span
                        key={index}
                        style={{
                            display: 'inline-block',
                            color:
                                index > letters.length * 0.72 && letter !== ' '
                                    ? palette.accent
                                    : palette.foreground,
                        }}
                    >
                        {letter === ' ' ? '\u00A0' : letter}
                    </span>
                ))}
            </div>
        </CaptionLayout>
    )
}

function MaskReveal({ scene, palette, frame }) {
    const { params } = scene
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progress = easeOut(frame / end)
    const fontSize = fitDisplaySize(scene.text, 106, 42, 1020)
    const exit = smoothstep(0.84, 1, frameProgress(frame, scene.durationInFrames))
    const horizontal = params.direction === 'left' || params.direction === 'right'
    const shift = params.direction === 'left' || params.direction === 'up' ? -1 : 1

    return (
        <CaptionLayout align={params.align}>
            <div style={{ overflow: 'hidden', paddingBottom: fontSize * 0.08, maxWidth: '100%' }}>
                <div
                    style={{
                        fontFamily: FONT_DISPLAY,
                        fontSize,
                        lineHeight: 0.95,
                        letterSpacing: `${params.letterSpacing}em`,
                        color: palette.foreground,
                        transform: horizontal
                            ? `translateX(${shift * (1 - progress) * 65}%)`
                            : `translateY(${shift * (1 - progress) * 108}%)`,
                        opacity: progress * (1 - exit),
                    }}
                >
                    {scene.text}
                </div>
            </div>
        </CaptionLayout>
    )
}

function Stacked({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const lines = fillLineBreaks(words, Math.max(12, Math.ceil(scene.text.length / 2) + 2)).slice(0, 3)
    const longest = lines.reduce((value, line) => Math.max(value, line.length), 1)
    const fontSize = clamp(1010 / (longest * 0.45), 46, 116)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const exit = smoothstep(0.84, 1, frameProgress(frame, scene.durationInFrames))
    const perLine = end * 0.55
    const stagger = lines.length > 1 ? (end - perLine) / (lines.length - 1) : 0

    return (
        <CaptionLayout align={params.align}>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    gap: fontSize * 0.04,
                    opacity: 1 - exit,
                    maxWidth: '100%',
                }}
            >
                {lines.map((line, index) => {
                    const progress = easeOut((frame - index * stagger) / perLine)
                    return (
                        <div
                            key={`${line}-${index}`}
                            style={{ overflow: 'hidden', paddingBottom: fontSize * 0.05, maxWidth: '100%' }}
                        >
                            <div
                                style={{
                                    fontFamily: index % 2 === 0 ? FONT_DISPLAY : FONT_SERIF,
                                    fontWeight: index % 2 === 0 ? 400 : 600,
                                    fontStyle: index % 2 === 0 ? 'normal' : 'italic',
                                    fontSize: index % 2 === 0 ? fontSize : fontSize * 0.82,
                                    lineHeight: 0.94,
                                    letterSpacing: `${params.letterSpacing}em`,
                                    color: index === lines.length - 1 ? palette.accent : palette.foreground,
                                    transform: `translateY(${(1 - progress) * 110}%)`,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {line}
                            </div>
                        </div>
                    )
                })}
            </div>
        </CaptionLayout>
    )
}

function SplitCaption({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const half = Math.max(1, Math.ceil(words.length / 2))
    const lineA = words.slice(0, half).join(' ')
    const lineB = words.slice(half).join(' ')
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progressA = easeOut(frame / end)
    const progressB = easeOut((frame - end * 0.22) / (end * 0.78))
    const sizeA = fitDisplaySize(lineA, 100, 44, 980)
    const sizeB = lineB ? fitDisplaySize(lineB, 90, 38, 980) : 0
    const exit = smoothstep(0.84, 1, frameProgress(frame, scene.durationInFrames))

    return (
        <CaptionLayout align={params.align}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    opacity: 1 - exit,
                }}
            >
                <div
                    style={{
                        alignSelf: 'flex-start',
                        fontFamily: FONT_DISPLAY,
                        fontSize: sizeA,
                        lineHeight: 0.92,
                        letterSpacing: `${params.letterSpacing}em`,
                        color: palette.foreground,
                        opacity: progressA,
                        transform: `translateX(${(progressA - 1) * 90}px)`,
                    }}
                >
                    {lineA}
                </div>
                {lineB && (
                    <div
                        style={{
                            alignSelf: 'flex-end',
                            fontFamily: FONT_SERIF,
                            fontStyle: 'italic',
                            fontWeight: 600,
                            fontSize: sizeB,
                            lineHeight: 0.95,
                            color: palette.accent,
                            opacity: progressB,
                            transform: `translateX(${(1 - progressB) * 90}px)`,
                        }}
                    >
                        {lineB}
                    </div>
                )}
            </div>
        </CaptionLayout>
    )
}

function Typewriter({ scene, palette, frame }) {
    const { params } = scene
    const end = Math.max(18, Math.min(scene.durationInFrames * 0.58, 46 / Math.max(0.4, params.speed)))
    const progress = easeOut(frame / end)
    const visible = Math.min(scene.text.length, Math.ceil(scene.text.length * progress))
    const fontSize = clamp(760 / Math.max(1, scene.text.length * 0.56), 24, 44)
    const cursorVisible = Math.floor(frame / 5) % 2 === 0
    const exit = smoothstep(0.86, 1, frameProgress(frame, scene.durationInFrames))

    return (
        <CaptionLayout align={params.align}>
            <div
                style={{
                    width: '100%',
                    opacity: 1 - exit,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                }}
            >
                <div
                    style={{
                        maxWidth: 1020,
                        minHeight: fontSize * 2.8,
                        fontFamily: FONT_MONO,
                        fontWeight: 500,
                        fontSize,
                        lineHeight: 1.4,
                        letterSpacing: `${params.letterSpacing}em`,
                        color: palette.foreground,
                        textAlign: params.align === 'center' ? 'center' : 'left',
                        textTransform: 'uppercase',
                    }}
                >
                    <span>{scene.text.slice(0, visible)}</span>
                    <span
                        style={{
                            display: 'inline-block',
                            width: fontSize * 0.56,
                            height: fontSize * 1.05,
                            marginLeft: 4,
                            verticalAlign: 'text-bottom',
                            background: palette.accent,
                            opacity: cursorVisible ? 0.95 : 0.15,
                        }}
                    />
                </div>
            </div>
        </CaptionLayout>
    )
}

const VARIANTS = {
    'words-rise': WordsRise,
    'letters-track': LettersTrack,
    'mask-reveal': MaskReveal,
    stacked: Stacked,
    split: SplitCaption,
    typewriter: Typewriter,
}

function CaptionScene({ scene, palette }) {
    const frame = useCurrentFrame()
    const Variant = VARIANTS[scene.variant] ?? WordsRise
    return (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
            <ClipBackdrop scene={scene} palette={palette} />
            <Variant scene={scene} palette={palette} frame={frame} />
        </AbsoluteFill>
    )
}

export default CaptionScene
