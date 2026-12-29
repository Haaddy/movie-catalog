function Pagination({
    page,
    pageSize,
    isLoading,
    canGoPrev,
    canGoNext,
    onPrevPage,
    onNextPage,
}) {
    const from = (page - 1) * pageSize + 1
    const to = from + pageSize - 1
    const buttonClassName =
        'inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-200 transition-colors hover:border-zinc-700 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 disabled:pointer-events-none disabled:opacity-40'

    return (
        <div className="flex flex-col gap-3 border-t border-zinc-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">
                Page <span className="font-medium tabular-nums text-zinc-300">{page}</span>
                <span className="mx-2 text-zinc-700">·</span>
                Movies <span className="tabular-nums text-zinc-300">{from}–{to}</span>
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onPrevPage}
                    disabled={!canGoPrev || isLoading}
                    className={buttonClassName}
                >
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-4"
                    >
                        <path d="M11.5 5.5 7 10l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Previous
                </button>
                <button
                    type="button"
                    onClick={onNextPage}
                    disabled={!canGoNext || isLoading}
                    className={buttonClassName}
                >
                    Next
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-4"
                    >
                        <path d="m8.5 5.5 4.5 4.5-4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
        </div>
    )
}

export default Pagination
