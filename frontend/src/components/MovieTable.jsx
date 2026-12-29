import MovieRow from './MovieRow.jsx'
import Pagination from './Pagination.jsx'

const SKELETON_ROWS = 5

function MovieTable({
    items,
    status,
    error,
    page,
    pageSize,
    resetKey,
    region,
    canGoPrev,
    canGoNext,
    onPrevPage,
    onNextPage,
    onRetry,
}) {
    const showTable = status === 'success' && items.length > 0

    return (
        <section aria-label="Movie table" className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <caption className="sr-only">Movie catalog</caption>
                    <thead>
                        <tr className="text-xs uppercase tracking-wider text-zinc-500">
                            <th scope="col" className="w-16 px-4 py-3 font-medium">
                                #
                            </th>
                            <th scope="col" className="px-4 py-3 font-medium">
                                Title
                            </th>
                            <th scope="col" className="px-4 py-3 font-medium">
                                Actors
                            </th>
                            <th scope="col" className="w-20 px-4 py-3 font-medium">
                                Year
                            </th>
                            <th scope="col" className="w-36 px-4 py-3 font-medium">
                                Genre
                            </th>
                            <th scope="col" className="w-14 px-4 py-3 font-medium">
                                <span className="sr-only">Details</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody aria-busy={status === 'loading'}>
                        {status === 'loading' &&
                            Array.from({ length: SKELETON_ROWS }, (_, index) => (
                                <tr key={index} className="border-t border-zinc-800/70">
                                    <td className="px-4 py-3.5">
                                        <div className="h-3.5 w-6 animate-pulse rounded bg-zinc-800" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="h-3.5 w-40 animate-pulse rounded bg-zinc-800" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="h-3.5 w-56 animate-pulse rounded bg-zinc-800" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="h-3.5 w-10 animate-pulse rounded bg-zinc-800" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="h-3.5 w-16 animate-pulse rounded bg-zinc-800" />
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="ml-auto size-8 animate-pulse rounded-md bg-zinc-800" />
                                    </td>
                                </tr>
                            ))}
                        {status === 'error' && (
                            <tr className="border-t border-zinc-800/70">
                                <td colSpan={6} className="px-4 py-12 text-center">
                                    <p className="text-sm text-zinc-300">{error}</p>
                                    <button
                                        type="button"
                                        onClick={onRetry}
                                        className="mt-4 inline-flex h-9 items-center rounded-lg border border-zinc-700 bg-zinc-900 px-4 text-sm text-zinc-100 transition-colors hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                                    >
                                        Retry
                                    </button>
                                </td>
                            </tr>
                        )}
                        {status === 'idle' && (
                            <tr className="border-t border-zinc-800/70">
                                <td colSpan={6} className="px-4 py-12 text-center text-sm text-zinc-500">
                                    Enter valid parameters to see movies.
                                </td>
                            </tr>
                        )}
                        {status === 'success' && items.length === 0 && (
                            <tr className="border-t border-zinc-800/70">
                                <td colSpan={6} className="px-4 py-12 text-center text-sm text-zinc-500">
                                    No movies found.
                                </td>
                            </tr>
                        )}
                        {showTable &&
                            items.map((movie) => (
                                <MovieRow
                                    key={`${resetKey}:${movie.sequenceIndex}`}
                                    movie={movie}
                                    region={region}
                                />
                            ))}
                    </tbody>
                </table>
            </div>
            {showTable && (
                <Pagination
                    page={page}
                    pageSize={pageSize}
                    isLoading={status === 'loading'}
                    canGoPrev={canGoPrev}
                    canGoNext={canGoNext}
                    onPrevPage={onPrevPage}
                    onNextPage={onNextPage}
                />
            )}
        </section>
    )
}

export default MovieTable
