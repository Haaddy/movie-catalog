import { useState } from 'react'
import MovieDetails from './MovieDetails.jsx'

function MovieCard({ movie, region }) {
    const [expanded, setExpanded] = useState(false)
    const detailsId = `movie-card-details-${movie.sequenceIndex}`
    const number = String(movie.sequenceIndex).padStart(2, '0')

    return (
        <article className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition-colors hover:border-zinc-700">
            <div className="relative flex aspect-[16/9] flex-col justify-between overflow-hidden border-b border-zinc-800 bg-zinc-900 p-5">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.16),transparent_58%)]"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -bottom-8 font-mono text-[8rem] leading-none tracking-tighter text-zinc-800/70 select-none"
                >
                    {number}
                </span>
                <span className="relative w-fit rounded-md border border-zinc-700/80 bg-zinc-950/60 px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-amber-300">
                    {movie.genre}
                </span>
                <div className="relative">
                    <span className="font-mono text-xs text-zinc-500">#{number}</span>
                    <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight text-zinc-50">
                        {movie.title}
                    </h2>
                </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-500">
                    <span className="tabular-nums text-zinc-300">{movie.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{movie.genre}</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-400">{movie.actors.join(', ')}</p>
                <div className="mt-auto flex justify-end pt-1">
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={detailsId}
                        aria-label={`${expanded ? 'Hide' : 'Show'} details for ${movie.title}`}
                        onClick={() => setExpanded((value) => !value)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-200 transition-colors hover:border-zinc-700 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                    >
                        {expanded ? 'Hide details' : 'Details'}
                        <svg
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            aria-hidden="true"
                            className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        >
                            <path
                                d="m5.5 7.75 4.5 4.5 4.5-4.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>
            </div>
            {expanded && (
                <div id={detailsId} className="border-t border-zinc-800 bg-zinc-950/50 p-5">
                    <MovieDetails movie={movie} region={region} />
                </div>
            )}
        </article>
    )
}

export default MovieCard
