import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion'
import ClipBackdrop from '../components/ClipBackdrop.jsx'
import {
    FONT_DISPLAY,
    FONT_MONO,
    FONT_SERIF,
    clamp,
    clamp01,
    frameProgress,
    lerp,
    splitWords,
    withAlpha,
} from '../utils.js'

function easeOut(value) {
    return Easing.out(Easing.cubic)(clamp01(value))
}

function getTitleLines(text) {
    const words = splitWords(text)
    if (words.length <= 1) return [{ words, startIndex: 0 }]
    const cut = Math.ceil(words.length / 2)
    return [
        { words: words.slice(0, cut), startIndex: 0 },
        { words: words.slice(cut), startIndex: cut },
    ]
}

function getEmphasisIndex(emphasis, totalWords) {
    if (emphasis === 'first-word') return 0
    if (emphasis === 'last-word') return totalWords - 1
    return -1
}

function getLongestLine(lines) {
    return lines.reduce((value, line) => Math.max(value, line.words.join(' ').length), 1)
}

function entryFrames(duration, speed) {
    return Math.max(12, Math.min(duration * 0.36, 28 / Math.max(0.4, speed)))
}

function TitleLines({
    lines,
    palette,
    emphasisIndex,
    letterSpacing,
    lineHeight,
    lineGap,
    serif,
    align = 'left',
    emphasize = true,
    forceColor,
}) {
    return (
        <div
            style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: lineGap,
                alignItems: align === 'center' ? 'center' : 'flex-start',
            }}
        >
            {lines.map((line, lineIndex) => (
                <div
                    key={lineIndex}
                    style={{
                        width: '100%',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'baseline',
                        columnGap: '0.16em',
                        justifyContent: align === 'center' ? 'center' : 'flex-start',
                        lineHeight,
                    }}
                >
                    {line.words.map((word, wordIndex) => {
                        const globalIndex = line.startIndex + wordIndex
                        const emphasized = emphasize && globalIndex === emphasisIndex
                        return (
                            <span
                                key={`${word}-${wordIndex}`}
                                style={{
                                    color: forceColor ?? (emphasized ? palette.accent : 'inherit'),
                                    fontStyle: serif && emphasized ? 'italic' : 'normal',
                                    letterSpacing: `${letterSpacing}em`,
                                }}
                            >
                                {word}
                            </span>
                        )
                    })}
                </div>
            ))}
        </div>
    )
}

function TitleMeta({ meta, palette, align, frame, delay }) {
    const progress = easeOut((frame - delay) / 14)
    const centered = align === 'center'
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: centered ? 'column' : 'row',
                alignItems: 'center',
                marginTop: 30,
                opacity: progress,
                transform: `translateY(${(1 - progress) * 14}px)`,
            }}
        >
            <span
                style={{
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 500,
                    letterSpacing: '0.28em',
                    textTransform: 'uppercase',
                    color: withAlpha(palette.foreground, 0.78),
                }}
            >
                {meta.genre} · {meta.year}
            </span>
        </div>
    )
}

function TitleLayout({ align, frame, durationInFrames, children }) {
    const centered = align === 'center'
    const progress = frameProgress(frame, durationInFrames)
    return (
        <AbsoluteFill
            style={{
                justifyContent: 'center',
                alignItems: centered ? 'center' : 'flex-start',
                padding: '104px 116px 96px',
            }}
        >
            <div
                style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: 1040,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: centered ? 'center' : 'flex-start',
                    textAlign: centered ? 'center' : 'left',
                    transform: `scale(${1 + progress * 0.015})`,
                    transformOrigin: centered ? '50% 50%' : '0% 50%',
                }}
            >
                {children}
            </div>
        </AbsoluteFill>
    )
}

function SplitReveal({ scene, palette, frame }) {
    const { params } = scene
    const lines = getTitleLines(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, splitWords(scene.text).length)
    const fontSize = clamp(1060 / (getLongestLine(lines) * 0.5), 58, 126)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const perLine = end * 0.72
    const stagger = lines.length > 1 ? (end - perLine) / (lines.length - 1) : 0

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    fontFamily: FONT_SERIF,
                    fontWeight: 600,
                    fontSize,
                    lineHeight: 0.9,
                    color: palette.foreground,
                }}
            >
                {lines.map((line, index) => {
                    const progress = easeOut((frame - index * stagger) / perLine)
                    const direction = index % 2 === 0 ? 1 : -1
                    return (
                        <div
                            key={index}
                            style={{
                                overflow: 'hidden',
                                paddingBottom: fontSize * 0.1,
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'inherit',
                            }}
                        >
                            <div
                                style={{
                                    transform: `translateY(${direction * (1 - progress) * 115}%)`,
                                    opacity: clamp01(progress * 2.5),
                                    width: '100%',
                                    display: 'flex',
                                    justifyContent: 'inherit',
                                }}
                            >
                                <TitleLines
                                    lines={[line]}
                                    palette={palette}
                                    emphasisIndex={emphasisIndex}
                                    letterSpacing={params.letterSpacing * 0.35}
                                    lineHeight={0.9}
                                    lineGap={0}
                                    serif
                                    align={params.align}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.6}
            />
        </TitleLayout>
    )
}

function ScaleBlur({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const lines = getTitleLines(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, words.length)
    const fontSize = clamp(1060 / (getLongestLine(lines) * 0.5), 58, 128)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progress = easeOut(frame / end)
    const scale = lerp(params.scaleFrom, 1, progress)
    const blur = lerp(params.blurFrom, 0, progress)

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'inherit',
                    fontFamily: FONT_SERIF,
                    fontWeight: 600,
                    fontSize,
                    lineHeight: 0.9,
                    color: palette.foreground,
                    opacity: progress,
                    filter: `blur(${blur}px)`,
                    transform: `scale(${scale})`,
                    transformOrigin: params.align === 'center' ? '50% 50%' : '0% 50%',
                }}
            >
                <TitleLines
                    lines={lines}
                    palette={palette}
                    emphasisIndex={emphasisIndex}
                    letterSpacing={params.letterSpacing * 0.35}
                    lineHeight={0.9}
                    lineGap={0}
                    serif
                    align={params.align}
                />
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.65}
            />
        </TitleLayout>
    )
}

function TrackingIn({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const lines = getTitleLines(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, words.length)
    const longest = getLongestLine(lines)
    const fontSize = clamp(1000 / (longest * (0.38 + params.letterSpacing + 0.04)), 54, 148)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progress = easeOut(frame / end)
    const tracking = lerp(0.3, params.letterSpacing + 0.02, progress)

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'inherit',
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize,
                    lineHeight: 0.92,
                    color: palette.foreground,
                    opacity: progress,
                    transform: `scale(${lerp(1.07, 1, progress)})`,
                    transformOrigin: params.align === 'center' ? '50% 50%' : '0% 50%',
                }}
            >
                <TitleLines
                    lines={lines}
                    palette={palette}
                    emphasisIndex={emphasisIndex}
                    letterSpacing={tracking}
                    lineHeight={0.92}
                    lineGap={-fontSize * 0.04}
                    align={params.align}
                />
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.55}
            />
        </TitleLayout>
    )
}

function MaskRise({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, words.length)
    const longestWord = words.reduce((value, word) => Math.max(value, word.length), 1)
    const fontSize = clamp(1000 / (longestWord * 0.5), 72, 126)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const perWord = Math.max(9, end * 0.64)
    const stagger = words.length > 1 ? (end - perWord) / (words.length - 1) : 0
    const maxWidth = 1040

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    width: '100%',
                    maxWidth,
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: params.align === 'center' ? 'center' : 'flex-start',
                    gap: `0 ${fontSize * 0.2}px`,
                    rowGap: fontSize * 0.03,
                    fontFamily: FONT_SERIF,
                    fontWeight: 600,
                    fontSize,
                    lineHeight: 0.92,
                    color: palette.foreground,
                    letterSpacing: `${params.letterSpacing * 0.35}em`,
                }}
            >
                {words.map((word, index) => {
                    const progress = easeOut((frame - index * stagger) / perWord)
                    const emphasized = index === emphasisIndex
                    return (
                        <span
                            key={`${word}-${index}`}
                            style={{
                                display: 'inline-block',
                                overflow: 'hidden',
                                paddingBottom: fontSize * 0.11,
                                marginBottom: -fontSize * 0.11,
                            }}
                        >
                            <span
                                style={{
                                    display: 'inline-block',
                                    color: emphasized ? palette.accent : palette.foreground,
                                    fontStyle: emphasized ? 'italic' : 'normal',
                                    transform: `translateY(${(1 - progress) * 112}%)`,
                                }}
                            >
                                {word}
                            </span>
                        </span>
                    )
                })}
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.55}
            />
        </TitleLayout>
    )
}

function LetterCascade({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const lines = getTitleLines(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, words.length)
    const longest = getLongestLine(lines)
    const fontSize = clamp(1000 / (longest * (0.38 + params.letterSpacing + 0.03)), 52, 148)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const totalLetters = words.reduce((sum, word) => sum + word.length, 0)
    const perLetter = Math.max(7, end * 0.42)
    const stagger = totalLetters > 1 ? (end - perLetter) / (totalLetters - 1) : 0
    const easeBack = Easing.out(Easing.back(1.35))
    let letterIndex = 0

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    gap: -fontSize * 0.02,
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize,
                    lineHeight: 0.9,
                    color: palette.foreground,
                }}
            >
                {lines.map((line, lineIndex) => (
                    <div
                        key={lineIndex}
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: params.align === 'center' ? 'center' : 'flex-start',
                            columnGap: '0.2em',
                            width: '100%',
                        }}
                    >
                        {line.words.map((word, wordInLine) => {
                            const globalWordIndex = line.startIndex + wordInLine
                            const emphasized = globalWordIndex === emphasisIndex
                            return (
                                <span
                                    key={`${word}-${wordInLine}`}
                                    style={{
                                        display: 'inline-flex',
                                        color: emphasized ? palette.accent : palette.foreground,
                                    }}
                                >
                                    {Array.from(word).map((letter, localIndex) => {
                                        const currentIndex = letterIndex
                                        letterIndex += 1
                                        const elapsed = frame - currentIndex * stagger
                                        const eased =
                                            elapsed >= perLetter
                                                ? 1
                                                : easeBack(clamp01(elapsed / perLetter))
                                        return (
                                            <span
                                                key={localIndex}
                                                style={{
                                                    display: 'inline-block',
                                                    opacity: clamp01(eased * 2.4),
                                                    transform: `translateY(${(1 - eased) * 74}px) rotate(${(1 - eased) * 9}deg) scale(${0.86 + eased * 0.14})`,
                                                    transformOrigin: '50% 100%',
                                                    letterSpacing: `${params.letterSpacing}em`,
                                                }}
                                            >
                                                {letter}
                                            </span>
                                        )
                                    })}
                                </span>
                            )
                        })}
                    </div>
                ))}
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.55}
            />
        </TitleLayout>
    )
}

function GlitchStack({ scene, palette, frame }) {
    const { params } = scene
    const words = splitWords(scene.text)
    const lines = getTitleLines(scene.text)
    const emphasisIndex = getEmphasisIndex(params.emphasis, words.length)
    const longest = getLongestLine(lines)
    const fontSize = clamp(1000 / (longest * (0.38 + params.letterSpacing + 0.03)), 54, 150)
    const end = entryFrames(scene.durationInFrames, params.speed)
    const progress = easeOut(frame / end)
    const residual = 1 - progress
    const jitter = Math.sin(frame * 2.3) * residual * 16 * params.speed
    const split = 3 + residual * 18

    return (
        <TitleLayout align={params.align} frame={frame} durationInFrames={scene.durationInFrames}>
            <div
                style={{
                    position: 'relative',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: params.align === 'center' ? 'center' : 'flex-start',
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize,
                    lineHeight: 0.9,
                    letterSpacing: `${params.letterSpacing}em`,
                    opacity: progress,
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        justifyContent: 'inherit',
                        color: palette.accent,
                        opacity: 0.62,
                        mixBlendMode: 'screen',
                        transform: `translate(${-split + jitter}px, ${residual * 6}px)`,
                        pointerEvents: 'none',
                    }}
                >
                    <TitleLines
                        lines={lines}
                        palette={palette}
                        emphasisIndex={-1}
                        letterSpacing={params.letterSpacing}
                        lineHeight={0.9}
                        lineGap={-fontSize * 0.04}
                        align={params.align}
                        forceColor={palette.accent}
                    />
                </div>
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        justifyContent: 'inherit',
                        color: palette.secondary,
                        opacity: 0.62,
                        mixBlendMode: 'screen',
                        transform: `translate(${split - jitter}px, ${-residual * 6}px)`,
                        pointerEvents: 'none',
                    }}
                >
                    <TitleLines
                        lines={lines}
                        palette={palette}
                        emphasisIndex={-1}
                        letterSpacing={params.letterSpacing}
                        lineHeight={0.9}
                        lineGap={-fontSize * 0.04}
                        align={params.align}
                        forceColor={palette.secondary}
                    />
                </div>
                <div
                    style={{
                        position: 'relative',
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'inherit',
                        color: palette.foreground,
                        transform: `translateX(${jitter * 0.18}px)`,
                    }}
                >
                    <TitleLines
                        lines={lines}
                        palette={palette}
                        emphasisIndex={emphasisIndex}
                        letterSpacing={params.letterSpacing}
                        lineHeight={0.9}
                        lineGap={-fontSize * 0.04}
                        align={params.align}
                    />
                </div>
            </div>
            <TitleMeta
                meta={scene.meta}
                palette={palette}
                align={params.align}
                frame={frame}
                delay={end * 0.55}
            />
        </TitleLayout>
    )
}

const VARIANTS = {
    'split-reveal': SplitReveal,
    'scale-blur': ScaleBlur,
    'tracking-in': TrackingIn,
    'mask-rise': MaskRise,
    'letter-cascade': LetterCascade,
    'glitch-stack': GlitchStack,
}

function TitleScene({ scene, palette }) {
    const frame = useCurrentFrame()
    const Variant = VARIANTS[scene.variant] ?? SplitReveal
    return (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
            <ClipBackdrop scene={scene} palette={palette} />
            <Variant scene={scene} palette={palette} frame={frame} />
        </AbsoluteFill>
    )
}

export default TitleScene
