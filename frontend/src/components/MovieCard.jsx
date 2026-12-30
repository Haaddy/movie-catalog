import { useEffect, useRef, useState } from 'react'
import { useInView } from '../hooks/useInView.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'
import { useTrailerPlayer } from '../hooks/useTrailerPlayer.js'
import CoverStill from '../trailer/components/CoverStill.jsx'
import TrailerControls from '../trailer/components/TrailerControls.jsx'
import TrailerStage from '../trailer/components/TrailerStage.jsx'
import MovieSocial from './MovieSocial.jsx'

const CARD_MOTION_MS = 460

function MovieCard({ movie, region }) {
    const [expanded, setExpanded] = useState(false)
    const [engaged, setEngaged] = useState(false)
    const [cardRef, isInView] = useInView()
    const closeTimerRef = useRef(null)
    const reducedMotion = usePrefersReducedMotion()
    const { playerRef, progressRef, status, isPlayerMounted, play, replay, stop } =
        useTrailerPlayer(movie.trailer)
    const detailsId = `movie-card-details-${movie.sequenceIndex}`
    const number = String(movie.sequenceIndex).padStart(2, '0')
    const isPlaying = status === 'playing'
    const duration = movie.trailer
        ? Math.round((movie.trailer.durationInFrames / movie.trailer.fps) * 10) / 10
        : 0
    const coverBackground = movie.trailer?.palette?.background ?? '#09090b'
    useEffect(() => {
        return () => clearTimeout(closeTimerRef.current)
    }, [])
    function handleToggle() {
        clearTimeout(closeTimerRef.current)
        if (expanded) {
            stop()
            setExpanded(false)
            closeTimerRef.current = window.setTimeout(
                () => setEngaged(false),
                reducedMotion ? 0 : CARD_MOTION_MS,
            )
            return
        }
        const article = cardRef.current
        const header = document.querySelector('header')
        const headerHeight = header?.getBoundingClientRect().height ?? 0
        const articleTop = article?.getBoundingClientRect().top ?? 0
        const shouldRevealCard = article !== null && articleTop < headerHeight + 8
        const revealTop = articleTop + window.scrollY - headerHeight - 16
        setEngaged(true)
        setExpanded(true)
        if (shouldRevealCard) {
            window.scrollTo({ top: Math.max(0, revealTop), behavior: 'auto' })
        }
    }
    return (
        <article
            ref={cardRef}
            className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 transition-colors duration-200 hover:border-zinc-700"
        >
            <div
                className="relative w-full overflow-hidden bg-black transition-[aspect-ratio] duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                    aspectRatio: expanded ? '16 / 9' : '4 / 5',
                    backgroundColor: coverBackground,
                }}
            >
                <div
                    role="img"
                    aria-label={`Still from the trailer for ${movie.title}`}
                    aria-hidden={expanded}
                    className={`absolute top-1/2 left-0 aspect-[4/5] w-full -translate-y-1/2 bg-black transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                        expanded ? 'opacity-0' : 'opacity-100'
                    }`}
                    style={{ backgroundColor: coverBackground }}
                >
                    {isInView && <CoverStill descriptor={movie.trailer} />}
                </div>
                <div
                    className={`absolute inset-0 z-10 overflow-hidden bg-black transition-opacity motion-reduce:delay-0 motion-reduce:transition-none ${
                        expanded
                            ? 'opacity-100 delay-150 duration-300 ease-out'
                            : 'pointer-events-none opacity-0 delay-0 duration-200 ease-in'
                    }`}
                >
                    {engaged && (
                        <TrailerStage
                            descriptor={movie.trailer}
                            playerRef={playerRef}
                            isPlayerMounted={isPlayerMounted}
                            isPlaying={isPlaying}
                        />
                    )}
                </div>
            </div>
            <div
                aria-hidden={!expanded}
                inert={!expanded}
                className={`grid overflow-hidden bg-zinc-950 transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
            >
                <div className="min-h-0 overflow-hidden">
                    {engaged && movie.trailer && (
                        <TrailerControls
                            status={status}
                            duration={duration}
                            progressRef={progressRef}
                            onPlay={play}
                            onReplay={replay}
                            onStop={stop}
                        />
                    )}
                </div>
            </div>
            <div className="border-t border-zinc-800 bg-zinc-950 p-5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-amber-300">#{number}</span>
                    <span className="text-zinc-500">
                        {movie.year} · {movie.genre}
                    </span>
                </div>
                <h2 className="mt-3 text-2xl leading-[1.1] font-semibold tracking-tight text-balance text-zinc-50">
                    {movie.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {movie.actors.join(', ')}
                </p>
                <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={detailsId}
                    aria-label={`${expanded ? 'Hide' : 'Show'} details for ${movie.title}`}
                    onClick={handleToggle}
                    className="mt-5 inline-flex h-10 w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-700 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                >
                    {expanded ? 'Show less' : 'Show more'}
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className={`size-4 text-zinc-400 transition-transform duration-300 motion-reduce:transition-none ${
                            expanded ? 'rotate-180' : ''
                        }`}
                    >
                        <path
                            d="m5.5 7.75 4.5 4.5 4.5-4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>
            <div
                id={detailsId}
                aria-hidden={!expanded}
                inert={!expanded}
                className={`grid overflow-hidden bg-zinc-950 transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
            >
                <div className="min-h-0 overflow-hidden">
                    {engaged && (
                        <div className="border-t border-zinc-800 p-5">
                            <MovieSocial movie={movie} region={region} />
                        </div>
                    )}
                </div>
            </div>
        </article>
    )
}

export default MovieCard
