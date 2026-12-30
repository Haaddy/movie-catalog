import chroma from 'chroma-js'
import { CLIP_LIBRARY } from './clips.js'
import { createRng, pick, randomInt } from './rng.js'
import { getLocale } from './locale.js'
import { generateMovie } from './movie.js'

const VERSION = 1
const FPS = 30
const WIDTH = 1280
const HEIGHT = 720
const MIN_DURATION_FRAMES = 150
const MAX_DURATION_FRAMES = 300
const SCENE_DURATION_RANGES = {
    clip: [48, 78],
    caption: [40, 60],
    title: [66, 96],
    credit: [40, 60]
}
const TRANSITION_DURATION_RANGE = [8, 14]
const COVER_FRAME_PROGRESS = 0.45
const CLIP_MARGIN_FRAMES = 4
const MIN_PLAYBACK_RATE = 0.85
const MAX_PLAYBACK_RATE = 1.15
const TINT_BLENDS = ['soft-light', 'overlay', 'color']
const CAPTION_VARIANTS = ['words-rise', 'letters-track', 'mask-reveal', 'stacked', 'split', 'typewriter']
const TITLE_VARIANTS = ['split-reveal', 'scale-blur', 'tracking-in', 'mask-rise', 'letter-cascade', 'glitch-stack']
const CREDIT_VARIANTS = ['minimal', 'stacked', 'outline', 'marquee']
const TRANSITION_TYPES = ['fade', 'flash', 'wipe', 'slide', 'zoom', 'glitch']
const ALIGNMENTS = ['left', 'center']
const DIRECTIONS = ['up', 'down', 'left', 'right']
const EMPHASIS = ['none', 'first-word', 'last-word']
const CREDIT_SIZES = ['sm', 'md', 'lg']
const PALETTE_SCHEMES = [
    { name: 'complementary', accentOffset: 180, secondaryOffset: 205 },
    { name: 'analogous', accentOffset: 38, secondaryOffset: -34 },
    { name: 'split-complementary', accentOffset: 150, secondaryOffset: 210 },
    { name: 'triadic', accentOffset: 120, secondaryOffset: 240 },
    { name: 'monochrome', accentOffset: 24, secondaryOffset: 332 }
]
const AUDIO_BPMS = [72, 84, 96, 108, 120]
const AUDIO_ROOTS = [36, 38, 40, 41, 43]
const AUDIO_SCALES = {
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11]
}
const AUDIO_SCALE_NAMES = Object.keys(AUDIO_SCALES)
const GENRE_TAGS = {
    action: ['action', 'speed'],
    adventure: ['adventure', 'road', 'landscape'],
    abenteuer: ['adventure', 'road', 'landscape'],
    comedy: ['calm'],
    komödie: ['calm'],
    crime: ['crime', 'urban', 'night'],
    krimi: ['crime', 'urban', 'night'],
    drama: ['drama', 'calm'],
    fantasy: ['fantasy', 'forest', 'mystery'],
    horror: ['horror', 'dark', 'mystery'],
    mystery: ['mystery', 'dark'],
    romance: ['romance', 'sunset', 'calm'],
    romanze: ['romance', 'sunset', 'calm'],
    'science fiction': ['scifi', 'cyber', 'neon'],
    'science-fiction': ['scifi', 'cyber', 'neon'],
    thriller: ['thriller', 'dark', 'night'],
    western: ['western', 'landscape', 'road']
}

function roundTo(value, digits = 2) {
    return Number(value.toFixed(digits))
}

function fillTemplate(template, context) {
    return template
        .replaceAll('{title}', context.title)
        .replaceAll('{genre}', context.genre)
        .replaceAll('{year}', String(context.year))
        .replaceAll('{actor}', context.actors[0] ?? '')
        .replaceAll('{actors}', context.actors.join(', '))
}

function getTrailerLocale(region) {
    const locale = getLocale(region)
    if (!Array.isArray(locale.trailer?.captions) || !Array.isArray(locale.trailer?.credits)) {
        throw new Error(`Trailer locale data is missing for region: ${region}`)
    }
    return locale.trailer
}

function generatePalette(seed, region, index) {
    const rng = createRng(seed, region, index, 'trailer-palette')
    const baseHue = randomInt(rng, 0, 359)
    const scheme = pick(rng, PALETTE_SCHEMES)
    return {
        scheme: scheme.name,
        background: chroma.hsl(baseHue, randomInt(rng, 40, 62) / 100, randomInt(rng, 5, 10) / 100).hex(),
        foreground: chroma.hsl(baseHue, randomInt(rng, 10, 22) / 100, randomInt(rng, 92, 96) / 100).hex(),
        accent: chroma.hsl(baseHue + scheme.accentOffset, randomInt(rng, 72, 92) / 100, randomInt(rng, 54, 66) / 100).hex(),
        secondary: chroma.hsl(baseHue + scheme.secondaryOffset, randomInt(rng, 55, 80) / 100, randomInt(rng, 42, 58) / 100).hex(),
        shadow: chroma.hsl(baseHue, randomInt(rng, 35, 55) / 100, randomInt(rng, 2, 5) / 100).hex()
    }
}

function generateLook(seed, region, index) {
    const rng = createRng(seed, region, index, 'trailer-look')
    return {
        grain: roundTo(randomInt(rng, 10, 35) / 100),
        letterbox: roundTo(randomInt(rng, 6, 12) / 100)
    }
}

function shuffleWithRng(rng, items) {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = randomInt(rng, 0, i)
        const current = copy[i]
        copy[i] = copy[j]
        copy[j] = current
    }
    return copy
}

function getGenreTags(genre) {
    const key = String(genre ?? '').trim().toLowerCase()
    return GENRE_TAGS[key] ?? []
}

function generateClipScene(seed, region, index) {
    const rng = createRng(seed, region, index, 'trailer-clip-duration')
    return {
        type: 'clip',
        variant: 'footage',
        durationInFrames: randomInt(rng, SCENE_DURATION_RANGES.clip[0], SCENE_DURATION_RANGES.clip[1])
    }
}

function generateGrade(seed, region, index, slot, palette, isTextScene) {
    const rng = createRng(seed, region, index, 'trailer-grade', slot)
    return {
        contrast: roundTo(randomInt(rng, 96, 130) / 100),
        saturation: roundTo(randomInt(rng, 55, 118) / 100),
        brightness: roundTo(randomInt(rng, isTextScene ? 58 : 82, isTextScene ? 78 : 102) / 100),
        tintColor: pick(rng, [palette.accent, palette.secondary, palette.foreground]),
        tintOpacity: roundTo(randomInt(rng, isTextScene ? 10 : 12, isTextScene ? 22 : 28) / 100),
        tintBlend: pick(rng, TINT_BLENDS),
        scrimOpacity: isTextScene ? roundTo(randomInt(rng, 34, 52) / 100) : 0
    }
}

function generateCamera(seed, region, index, slot) {
    const rng = createRng(seed, region, index, 'trailer-camera', slot)
    const zoomBase = randomInt(rng, 108, 116) / 100
    const zoomDelta = randomInt(rng, 5, 11) / 100
    const zoomIn = rng() > 0.4
    const panXDirection = pick(rng, [-1, 1])
    const panXAmount = roundTo(randomInt(rng, 10, 25) / 10)
    const panYDirection = pick(rng, [-1, 1])
    const panYAmount = roundTo(randomInt(rng, 6, 16) / 10)
    const rotateDirection = pick(rng, [-1, 1])
    const rotateAmount = roundTo(randomInt(rng, 2, 6) / 10)
    return {
        zoomFrom: roundTo(zoomIn ? zoomBase : zoomBase + zoomDelta),
        zoomTo: roundTo(zoomIn ? zoomBase + zoomDelta : zoomBase),
        panXFrom: roundTo(-panXDirection * panXAmount),
        panXTo: roundTo(panXDirection * panXAmount),
        panYFrom: roundTo(-panYDirection * panYAmount),
        panYTo: roundTo(panYDirection * panYAmount),
        rotateFrom: roundTo(-rotateDirection * rotateAmount),
        rotateTo: roundTo(rotateDirection * rotateAmount)
    }
}

function getMaxPlaybackRate(clip, sceneFrames) {
    return Math.floor(((clip.durationInFrames - CLIP_MARGIN_FRAMES) / sceneFrames) * 100) / 100
}

function pickSceneClip({ seed, region, index, slot, sceneFrames, genreTags, order, used }) {
    const available = order.filter((clip) => {
        if (used.has(clip.id)) return false
        return getMaxPlaybackRate(clip, sceneFrames) >= MIN_PLAYBACK_RATE
    })
    const preferred = available.filter((clip) => clip.tags.some((tag) => genreTags.includes(tag)))
    const fallback = order.find((item) => !used.has(item.id)) ?? order[0]
    const clip = preferred[0] ?? available[0] ?? fallback
    const rateRng = createRng(seed, region, index, 'trailer-clip-rate', slot)
    const desiredRate = roundTo(randomInt(rateRng, 88, 112) / 100)
    const maxRate = getMaxPlaybackRate(clip, sceneFrames)
    const minRate = Math.min(MIN_PLAYBACK_RATE, maxRate)
    const playbackRate = roundTo(
        Math.max(minRate, Math.min(desiredRate, MAX_PLAYBACK_RATE, maxRate)),
        2
    )
    const consumedFrames = Math.ceil(sceneFrames * playbackRate)
    const maxStart = Math.max(0, clip.durationInFrames - consumedFrames - CLIP_MARGIN_FRAMES)
    const startRng = createRng(seed, region, index, 'trailer-clip-window', slot)
    const startFrom = randomInt(startRng, 0, maxStart)
    return {
        clip: {
            id: clip.id,
            src: clip.src,
            sourceDurationInFrames: clip.durationInFrames,
            startFrom,
            playbackRate
        }
    }
}

function applySceneVisuals(scenes, { seed, region, index, genre, palette }) {
    const order = shuffleWithRng(createRng(seed, region, index, 'trailer-clips'), CLIP_LIBRARY)
    const genreTags = getGenreTags(genre)
    const used = new Set()
    return scenes.map((scene, slot) => {
        const selection = pickSceneClip({
            seed,
            region,
            index,
            slot,
            sceneFrames: scene.durationInFrames,
            genreTags,
            order,
            used
        })
        used.add(selection.clip.id)
        return {
            ...scene,
            clip: selection.clip,
            grade: generateGrade(seed, region, index, slot, palette, scene.type !== 'clip'),
            camera: generateCamera(seed, region, index, slot)
        }
    })
}

function generateCaptionScene(seed, region, index, context, trailerLocale) {
    const rng = createRng(seed, region, index, 'trailer-caption')
    const template = pick(rng, trailerLocale.captions)
    return {
        type: 'caption',
        variant: pick(rng, CAPTION_VARIANTS),
        durationInFrames: randomInt(rng, SCENE_DURATION_RANGES.caption[0], SCENE_DURATION_RANGES.caption[1]),
        text: fillTemplate(template, context),
        params: {
            align: pick(rng, ALIGNMENTS),
            direction: pick(rng, DIRECTIONS),
            letterSpacing: roundTo(randomInt(rng, 6, 24) / 100),
            scaleFrom: roundTo(randomInt(rng, 82, 118) / 100),
            speed: roundTo(randomInt(rng, 75, 135) / 100)
        }
    }
}

function generateTitleScene(seed, region, index, movie) {
    const rng = createRng(seed, region, index, 'trailer-title')
    return {
        type: 'title',
        variant: pick(rng, TITLE_VARIANTS),
        durationInFrames: randomInt(rng, SCENE_DURATION_RANGES.title[0], SCENE_DURATION_RANGES.title[1]),
        text: movie.title,
        meta: {
            genre: movie.genre,
            year: movie.year
        },
        params: {
            align: pick(rng, ALIGNMENTS),
            letterSpacing: roundTo(randomInt(rng, 2, 18) / 100),
            scaleFrom: roundTo(randomInt(rng, 72, 118) / 100),
            blurFrom: randomInt(rng, 4, 18),
            speed: roundTo(randomInt(rng, 75, 130) / 100),
            emphasis: pick(rng, EMPHASIS)
        }
    }
}

function generateCreditScene(seed, region, index, context, trailerLocale) {
    const rng = createRng(seed, region, index, 'trailer-credit')
    const template = pick(rng, trailerLocale.credits)
    return {
        type: 'credit',
        variant: pick(rng, CREDIT_VARIANTS),
        durationInFrames: randomInt(rng, SCENE_DURATION_RANGES.credit[0], SCENE_DURATION_RANGES.credit[1]),
        text: fillTemplate(template, context),
        params: {
            align: pick(rng, ALIGNMENTS),
            direction: pick(rng, DIRECTIONS),
            letterSpacing: roundTo(randomInt(rng, 12, 30) / 100),
            size: pick(rng, CREDIT_SIZES),
            speed: roundTo(randomInt(rng, 75, 130) / 100)
        }
    }
}

function generateTransition(seed, region, index, boundaryIndex) {
    const rng = createRng(seed, region, index, 'trailer-transition', boundaryIndex)
    return {
        type: pick(rng, TRANSITION_TYPES),
        durationInFrames: randomInt(rng, TRANSITION_DURATION_RANGE[0], TRANSITION_DURATION_RANGE[1]),
        params: {
            direction: pick(rng, DIRECTIONS),
            intensity: roundTo(randomInt(rng, 55, 100) / 100)
        }
    }
}

function buildTimeline(rawScenes, transitions) {
    const scenes = []
    let startFrame = 0
    for (let i = 0; i < rawScenes.length; i += 1) {
        if (i > 0) {
            startFrame += rawScenes[i - 1].durationInFrames - transitions[i - 1].durationInFrames
        }
        const { type, variant, durationInFrames, ...rest } = rawScenes[i]
        scenes.push({
            id: `scene-${i + 1}`,
            type,
            variant,
            startFrame,
            durationInFrames,
            ...rest
        })
    }
    const timedTransitions = transitions.map((transition, i) => ({
        afterSceneId: scenes[i].id,
        beforeSceneId: scenes[i + 1].id,
        ...transition
    }))
    const lastScene = scenes[scenes.length - 1]
    return {
        scenes,
        transitions: timedTransitions,
        durationInFrames: lastScene.startFrame + lastScene.durationInFrames
    }
}

function generateMelodyNotes(rng, rootMidi, scaleName) {
    const intervals = AUDIO_SCALES[scaleName]
    const notes = []
    let degree = randomInt(rng, 2, 4)
    for (let i = 0; i < 8; i += 1) {
        const octave = Math.floor(degree / intervals.length)
        notes.push(rootMidi + 12 + intervals[degree % intervals.length] + octave * 12)
        const nextDegree = degree + pick(rng, [-2, -1, -1, 1, 1, 2])
        degree = Math.max(0, Math.min(intervals.length * 2 - 1, nextDegree))
    }
    return notes
}

function generateAudioPlan({ seed, region, index, durationInFrames, scenes, transitions }) {
    const rng = createRng(seed, region, index, 'trailer-audio')
    const bpm = pick(rng, AUDIO_BPMS)
    const rootMidi = pick(rng, AUDIO_ROOTS)
    const scale = pick(rng, AUDIO_SCALE_NAMES)
    const fifth = rootMidi + AUDIO_SCALES[scale][4]
    const titleIndex = scenes.findIndex((scene) => scene.type === 'title')
    const titleScene = scenes[titleIndex]
    const titleTransition = transitions[titleIndex - 1]
    const impactFrame = titleScene.startFrame + Math.floor(titleTransition.durationInFrames / 2)
    const riserStart = Math.max(0, impactFrame - 36)
    const riserDuration = impactFrame - riserStart
    const layers = [
        {
            id: 'audio-drone',
            type: 'drone',
            startFrame: 0,
            durationInFrames,
            notes: [rootMidi, fifth],
            params: {
                gain: roundTo(randomInt(rng, 12, 20) / 100),
                cutoff: randomInt(rng, 500, 1100)
            }
        },
        {
            id: 'audio-pulse',
            type: 'pulse',
            startFrame: 0,
            durationInFrames,
            notes: [rootMidi, rootMidi, fifth, rootMidi],
            params: {
                gain: roundTo(randomInt(rng, 16, 24) / 100),
                stepBeats: pick(rng, [0.5, 1])
            }
        },
        {
            id: 'audio-riser',
            type: 'riser',
            startFrame: riserStart,
            durationInFrames: riserDuration,
            notes: [rootMidi + 12],
            params: {
                gain: roundTo(randomInt(rng, 22, 30) / 100)
            }
        },
        {
            id: 'audio-impact',
            type: 'impact',
            startFrame: impactFrame,
            durationInFrames: 6,
            notes: [rootMidi],
            params: {
                gain: roundTo(randomInt(rng, 75, 90) / 100)
            }
        }
    ]
    transitions.forEach((transition, transitionIndex) => {
        const nextScene = scenes[transitionIndex + 1]
        layers.push({
            id: `audio-whoosh-${transitionIndex + 1}`,
            type: 'whoosh',
            startFrame: nextScene.startFrame,
            durationInFrames: transition.durationInFrames,
            notes: [rootMidi + 24],
            params: {
                gain: roundTo(randomInt(rng, 20, 30) / 100),
                pan: roundTo(randomInt(rng, -60, 60) / 100)
            }
        })
    })
    layers.push({
        id: 'audio-melody',
        type: 'melody',
        startFrame: titleScene.startFrame,
        durationInFrames: durationInFrames - titleScene.startFrame,
        notes: generateMelodyNotes(rng, rootMidi, scale),
        params: {
            gain: roundTo(randomInt(rng, 12, 18) / 100),
            stepBeats: pick(rng, [0.5, 1])
        }
    })
    return {
        bpm,
        rootMidi,
        scale,
        layers
    }
}

export function generateTrailer({ seed, region, index, movie }) {
    const trailerLocale = getTrailerLocale(region)
    const context = movie ?? generateMovie({ seed, region, index })
    const palette = generatePalette(seed, region, index)
    const rawScenes = [
        generateClipScene(seed, region, index),
        generateCaptionScene(seed, region, index, context, trailerLocale),
        generateTitleScene(seed, region, index, context),
        generateCreditScene(seed, region, index, context, trailerLocale)
    ]
    const scenesWithVisuals = applySceneVisuals(rawScenes, {
        seed,
        region,
        index,
        genre: context.genre,
        palette
    })
    const transitions = []
    for (let boundary = 0; boundary < scenesWithVisuals.length - 1; boundary += 1) {
        transitions.push(generateTransition(seed, region, index, boundary))
    }
    const timeline = buildTimeline(scenesWithVisuals, transitions)
    if (timeline.durationInFrames < MIN_DURATION_FRAMES || timeline.durationInFrames > MAX_DURATION_FRAMES) {
        throw new Error('Trailer duration is outside the 5-10 second range')
    }
    const firstScene = timeline.scenes[0]
    const coverFrame = firstScene.startFrame + Math.floor(firstScene.durationInFrames * COVER_FRAME_PROGRESS)
    const titleScene = timeline.scenes.find((scene) => scene.type === 'title')
    const posterFrame = titleScene.startFrame + Math.floor(titleScene.durationInFrames * 0.58)
    return {
        version: VERSION,
        width: WIDTH,
        height: HEIGHT,
        fps: FPS,
        durationInFrames: timeline.durationInFrames,
        coverFrame,
        posterFrame,
        palette,
        look: generateLook(seed, region, index),
        scenes: timeline.scenes,
        transitions: timeline.transitions,
        audio: generateAudioPlan({
            seed,
            region,
            index,
            durationInFrames: timeline.durationInFrames,
            scenes: timeline.scenes,
            transitions: timeline.transitions
        })
    }
}
