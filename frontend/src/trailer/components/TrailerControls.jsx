const primaryButtonClassName =
    'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition duration-200 hover:border-amber-300/70 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'

const stopButtonClassName =
    'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'

function PlayIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
            <path d="M8 5.25v13.5L19 12 8 5.25Z" />
        </svg>
    )
}

function ReplayIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4"
        >
            <path d="M4.5 9.25A8 8 0 1 1 5 15.5" />
            <path d="M4.5 4.75v4.5H9" />
        </svg>
    )
}

function TrailerControls({ status, duration, progressRef, onPlay, onReplay, onStop }) {
    const isPlaying = status === 'playing'
    const isEnded = status === 'ended'
    return (
        <div className="relative flex h-12 items-center justify-between gap-2 bg-zinc-950 px-3">
            {isPlaying && (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/15">
                    <div
                        ref={progressRef}
                        className="h-full w-full origin-left bg-amber-400"
                        style={{ transform: 'scaleX(0)' }}
                    />
                </div>
            )}
            <span className="pointer-events-none inline-flex min-w-0 items-center gap-2 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-400">
                <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 rounded-full ${isPlaying ? 'bg-amber-400' : 'bg-zinc-600'}`}
                />
                {isPlaying ? 'Playing' : 'Trailer'} · {duration.toFixed(1)}s
            </span>
            {isPlaying ? (
                <button
                    type="button"
                    onClick={onStop}
                    aria-label="Stop trailer"
                    className={stopButtonClassName}
                >
                    <span aria-hidden="true" className="block size-2.5 rounded-[2px] bg-amber-400" />
                    Stop
                </button>
            ) : (
                <button
                    type="button"
                    onClick={isEnded ? onReplay : onPlay}
                    aria-label={isEnded ? 'Replay trailer' : 'Play trailer'}
                    className={primaryButtonClassName}
                >
                    {isEnded ? <ReplayIcon /> : <PlayIcon />}
                    {isEnded ? 'Replay' : 'Play'}
                </button>
            )}
        </div>
    )
}

export default TrailerControls
