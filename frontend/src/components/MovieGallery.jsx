import { useInfiniteScroll } from '../hooks/useInfiniteScroll.js'
import MovieCard from './MovieCard.jsx'

const SKELETON_CARDS = 6
const retryButtonClassName =
    'inline-flex h-9 items-center rounded-lg border border-zinc-700 bg-zinc-900 px-4 text-sm text-zinc-100 transition-colors hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70'

function MovieGallery({
    items,
    status,
    error,
    region,
    resetKey,
    hasMore,
    isLoadingMore,
    loadMoreError,
    onLoadMore,
    onRetry,
    onRetryLoadMore,
}) {
    const showGallery = status === 'success' && items.length > 0
    const canLoadMore =
        showGallery && hasMore && !isLoadingMore && !loadMoreError
    const sentinelRef = useInfiniteScroll({
        onLoadMore,
        enabled: canLoadMore,
    })

    if (status === 'loading') {
        return (
            <section aria-label="Movie gallery" aria-busy="true" className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: SKELETON_CARDS }, (_, index) => (
                    <div key={index} className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                        <div className="aspect-[4/5] animate-pulse bg-zinc-900" />
                        <div className="flex flex-col gap-4 border-t border-zinc-800 p-5">
                            <div className="h-3 w-28 animate-pulse rounded bg-zinc-800" />
                            <div className="h-6 w-3/4 animate-pulse rounded bg-zinc-800" />
                            <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
                            <div className="mt-1 h-10 w-full animate-pulse rounded-lg bg-zinc-800" />
                        </div>
                    </div>
                ))}
            </section>
        )
    }

    if (status === 'error') {
        return (
            <section aria-label="Movie gallery" className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-12 text-center">
                <p className="text-sm text-zinc-300">{error}</p>
                <button type="button" onClick={onRetry} className={`mt-4 ${retryButtonClassName}`}>
                    Retry
                </button>
            </section>
        )
    }

    if (status === 'idle') {
        return (
            <section aria-label="Movie gallery" className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-12 text-center text-sm text-zinc-500">
                Enter valid parameters to see movies.
            </section>
        )
    }

    if (!showGallery) {
        return (
            <section aria-label="Movie gallery" className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-12 text-center text-sm text-zinc-500">
                No movies found.
            </section>
        )
    }

    return (
        <section aria-label="Movie gallery" className="flex flex-col gap-4">
            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((movie) => (
                    <MovieCard
                        key={`${resetKey}:${movie.sequenceIndex}`}
                        movie={movie}
                        region={region}
                    />
                ))}
            </div>
            <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
            {isLoadingMore && (
                <div role="status" className="flex items-center justify-center gap-2 py-4 text-sm text-zinc-500">
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-4 animate-spin text-amber-400"
                    >
                        <path d="M10 3a7 7 0 1 0 7 7" strokeLinecap="round" />
                    </svg>
                    Loading more…
                </div>
            )}
            {loadMoreError && (
                <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-5 text-center">
                    <p className="text-sm text-zinc-300">{loadMoreError}</p>
                    <button type="button" onClick={onRetryLoadMore} className={retryButtonClassName}>
                        Retry
                    </button>
                </div>
            )}
            {!hasMore && !isLoadingMore && !loadMoreError && (
                <p className="py-2 text-center text-sm text-zinc-600">No more movies.</p>
            )}
        </section>
    )
}

export default MovieGallery
