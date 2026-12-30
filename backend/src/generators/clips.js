const FPS = 30
const SAFETY_FRAMES = 2

const CLIP_DEFINITIONS = [
    {
        id: 'city-night',
        file: 'city-night.mp4',
        durationSeconds: 18.519,
        tags: ['urban', 'night', 'dark', 'crime', 'thriller']
    },
    {
        id: 'rain-window',
        file: 'rain-window.mp4',
        durationSeconds: 7.883,
        tags: ['rain', 'mystery', 'drama', 'calm', 'romance']
    },
    {
        id: 'rain-street',
        file: 'rain-street.mp4',
        durationSeconds: 21.272,
        tags: ['rain', 'night', 'urban', 'speed', 'crime', 'thriller']
    },
    {
        id: 'mountain-road',
        file: 'mountain-road.mp4',
        durationSeconds: 24.608,
        tags: ['nature', 'road', 'adventure', 'landscape', 'western']
    },
    {
        id: 'mountain-top',
        file: 'mountain-top.mp4',
        durationSeconds: 15.24,
        tags: ['nature', 'adventure', 'landscape', 'drama']
    },
    {
        id: 'waves',
        file: 'waves.mp4',
        durationSeconds: 13.222,
        tags: ['nature', 'romance', 'calm', 'landscape', 'sunset']
    },
    {
        id: 'sunset',
        file: 'sunset.mp4',
        durationSeconds: 10.97,
        tags: ['nature', 'romance', 'sunset', 'landscape', 'western', 'calm']
    },
    {
        id: 'forest-lake',
        file: 'forest-lake.mp4',
        durationSeconds: 32.199,
        tags: ['nature', 'forest', 'mystery', 'fantasy', 'horror', 'calm', 'drama']
    },
    {
        id: 'mystery-door',
        file: 'mystery-door.mp4',
        durationSeconds: 13.8,
        tags: ['mystery', 'dark', 'horror', 'thriller', 'night']
    },
    {
        id: 'cyber-dream',
        file: 'cyber-dream.mp4',
        durationSeconds: 3.233,
        tags: ['scifi', 'cyber', 'neon', 'speed', 'action', 'thriller']
    }
]

export const CLIP_LIBRARY = CLIP_DEFINITIONS.map((clip) => ({
    id: clip.id,
    file: clip.file,
    src: `/trailer-clips/${clip.file}`,
    durationSeconds: clip.durationSeconds,
    durationInFrames: Math.max(1, Math.floor(clip.durationSeconds * FPS) - SAFETY_FRAMES),
    tags: clip.tags
}))

export function getClipById(id) {
    return CLIP_LIBRARY.find((clip) => clip.id === id) ?? null
}
