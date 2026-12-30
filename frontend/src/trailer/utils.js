export const FONT_DISPLAY = "'Bebas Neue', 'Arial Narrow', Impact, sans-serif"
export const FONT_SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
export const FONT_MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
}

export function clamp01(value) {
    return clamp(value, 0, 1)
}

export function lerp(from, to, progress) {
    return from + (to - from) * progress
}

export function smoothstep(from, to, value) {
    const t = clamp01((value - from) / Math.max(0.0001, to - from))
    return t * t * (3 - 2 * t)
}

export function withAlpha(hex, alpha) {
    const match = /^#?([0-9a-f]{6})$/i.exec(hex ?? '')
    if (!match) return `rgba(255, 255, 255, ${alpha})`
    const value = Number.parseInt(match[1], 16)
    const red = (value >> 16) & 255
    const green = (value >> 8) & 255
    const blue = value & 255
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

export function frameProgress(frame, durationInFrames) {
    return clamp01(frame / Math.max(1, durationInFrames - 1))
}

export function loop(value, length) {
    return ((value % length) + length) % length
}

export function getOrigin(direction) {
    if (direction === 'left') return 'left'
    if (direction === 'right') return 'right'
    if (direction === 'up') return 'bottom'
    return 'top'
}

export function fitDisplaySize(text, maxSize, minSize, availableWidth = 1100) {
    const length = Math.max(1, String(text).length)
    return clamp(availableWidth / (length * 0.43), minSize, maxSize)
}

export function splitWords(text) {
    return String(text).trim().split(/\s+/).filter(Boolean)
}

export function fillLineBreaks(words, maxChars) {
    const lines = []
    let current = ''
    for (const word of words) {
        const next = current ? `${current} ${word}` : word
        if (current && next.length > maxChars) {
            lines.push(current)
            current = word
        } else {
            current = next
        }
    }
    if (current) lines.push(current)
    return lines
}
