import { Fragment, useState } from 'react'
import MovieDetails from './MovieDetails.jsx'

function MovieRow({ movie, region }) {
    const [expanded, setExpanded] = useState(false)
    const detailsId = `movie-details-${movie.sequenceIndex}`

    return (
        <Fragment>
            <tr
                className={`border-t border-zinc-800/70 transition-colors hover:bg-zinc-900/60 ${
                    expanded ? 'bg-zinc-900/50' : ''
                }`}
            >
                <td className="px-4 py-3 font-mono text-xs text-zinc-500">{movie.sequenceIndex}</td>
                <td className="px-4 py-3 font-medium text-zinc-100">{movie.title}</td>
                <td className="max-w-xs px-4 py-3 text-zinc-400">{movie.actors.join(', ')}</td>
                <td className="px-4 py-3 tabular-nums text-zinc-300">{movie.year}</td>
                <td className="px-4 py-3 text-zinc-300">{movie.genre}</td>
                <td className="px-2 py-3 text-right">
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={detailsId}
                        aria-label={`${expanded ? 'Hide' : 'Show'} details for ${movie.title}`}
                        onClick={() => setExpanded((value) => !value)}
                        className="grid size-8 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                    >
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
                </td>
            </tr>
            {expanded && (
                <tr className="border-t border-zinc-800/70 bg-zinc-950/50">
                    <td id={detailsId} colSpan={6} className="px-4 py-5 sm:px-6">
                        <MovieDetails movie={movie} region={region} />
                    </td>
                </tr>
            )}
        </Fragment>
    )
}

export default MovieRow
