import { useMemo } from 'react'

function MovieDetails({ movie, region }) {
    const dateFormatter = useMemo(
        () =>
            new Intl.DateTimeFormat(region, {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
            }),
        [region],
    )

    function formatDate(date) {
        return dateFormatter.format(new Date(`${date}T00:00:00.000Z`))
    }

    return (
        <div className="@container">
            <div className="grid gap-5 @2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-600">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-8"
                    >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M10 8.75v6.5L15.25 12 10 8.75Z" fill="currentColor" stroke="none" />
                    </svg>
                    <span className="text-xs font-medium uppercase tracking-wider">Trailer</span>
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
                            <svg
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                                className="size-4 text-amber-400"
                            >
                                <path d="M10 17.1 8.55 15.8C4.4 12.05 2 9.9 2 7.15 2 4.95 3.7 3.3 5.85 3.3c1.25 0 2.45.58 3.2 1.5.75-.92 1.95-1.5 3.2-1.5C14.3 3.3 16 4.95 16 7.15c0 2.75-2.4 4.9-6.55 8.65L10 17.1Z" />
                            </svg>
                            <span className="text-sm text-zinc-400">Likes</span>
                            <span className="text-sm font-semibold tabular-nums text-zinc-100">
                                {movie.likes}
                            </span>
                        </div>
                        <span className="text-sm text-zinc-400">
                            {movie.reviews.length}{' '}
                            {movie.reviews.length === 1 ? 'review' : 'reviews'}
                        </span>
                    </div>
                    {movie.reviews.length === 0 ? (
                        <p className="text-sm text-zinc-500">No reviews yet.</p>
                    ) : (
                        <ul className="flex flex-col gap-4">
                            {movie.reviews.map((review, index) => (
                                <li
                                    key={`${review.author}-${review.date}-${index}`}
                                    className="border-l-2 border-zinc-800 pl-4"
                                >
                                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                        <span className="text-sm font-medium text-zinc-200">
                                            {review.author}
                                        </span>
                                        <span className="text-xs font-medium tabular-nums text-amber-400">
                                            {review.rating} / 10
                                        </span>
                                        <span className="text-xs text-zinc-500">
                                            {formatDate(review.date)}
                                        </span>
                                    </div>
                                    <p className="mt-1 max-w-prose text-sm leading-relaxed text-zinc-400">
                                        {review.text}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}

export default MovieDetails
