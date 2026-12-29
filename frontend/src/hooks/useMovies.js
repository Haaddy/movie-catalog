import { useEffect, useState } from 'react'
import moviesAPI from '../api/movies.js'
import { useDebouncedValue } from './useDebouncedValue.js'

const DEFAULT_PAGE_SIZE = 10
const DEFAULT_DEBOUNCE_MS = 300

const initialState = {
    key: null,
    page: 1,
    items: [],
    status: 'idle',
    error: null,
    hasMore: false,
    loadMoreError: null,
}

function serializeQuery(query) {
    if (!query) return null
    return `${query.seed}|${query.region}|${query.likesAverage}|${query.reviewsAverage}`
}

export function useMovies({
    query,
    mode,
    pageSize = DEFAULT_PAGE_SIZE,
    debounceMs = DEFAULT_DEBOUNCE_MS,
}) {
    const [state, setState] = useState(initialState)
    const [pageState, setPageState] = useState({ key: null, page: 1 })
    const [retryToken, setRetryToken] = useState(0)
    const queryKey = serializeQuery(query)
    const requestKey = queryKey ? `${queryKey}|${mode}` : null
    const debouncedQuery = useDebouncedValue(query, debounceMs)
    const debouncedQueryKey = serializeQuery(debouncedQuery)
    const settledKey = debouncedQueryKey ? `${debouncedQueryKey}|${mode}` : null
    const page = pageState.key === requestKey ? pageState.page : 1
    const isCurrent = Boolean(requestKey) && state.key === requestKey
    const isPageLoaded = isCurrent && state.page === page

    useEffect(() => {
        if (!requestKey || !settledKey || requestKey !== settledKey) return
        const controller = new AbortController()
        const baseKey = requestKey
        const requestPage = page
        const requestQuery = debouncedQuery

        moviesAPI
            .getPage(
                {
                    ...requestQuery,
                    page: requestPage,
                    pageSize,
                },
                controller.signal,
            )
            .then((pageItems) => {
                if (controller.signal.aborted) return
                const hasMore = pageItems.length === pageSize
                setState((previous) => {
                    if (
                        mode === 'gallery' &&
                        requestPage > 1 &&
                        previous.key === baseKey &&
                        previous.status === 'success'
                    ) {
                        const seen = new Set(previous.items.map((item) => item.sequenceIndex))
                        const added = pageItems.filter((item) => !seen.has(item.sequenceIndex))
                        return {
                            key: baseKey,
                            page: requestPage,
                            items: [...previous.items, ...added],
                            status: 'success',
                            error: null,
                            hasMore,
                            loadMoreError: null,
                        }
                    }
                    return {
                        key: baseKey,
                        page: requestPage,
                        items: pageItems,
                        status: 'success',
                        error: null,
                        hasMore,
                        loadMoreError: null,
                    }
                })
            })
            .catch((fetchError) => {
                if (controller.signal.aborted || fetchError.name === 'AbortError') return
                setState((previous) => {
                    if (
                        mode === 'gallery' &&
                        requestPage > 1 &&
                        previous.key === baseKey &&
                        previous.status === 'success'
                    ) {
                        return { ...previous, loadMoreError: fetchError.message }
                    }
                    return {
                        key: baseKey,
                        page: requestPage,
                        items: [],
                        status: 'error',
                        error: fetchError.message,
                        hasMore: false,
                        loadMoreError: null,
                    }
                })
            })

        return () => controller.abort()
    }, [requestKey, settledKey, page, mode, pageSize, retryToken, debouncedQuery])

    let items = []
    let status = 'idle'
    let error = null
    let isLoadingMore = false
    let loadMoreError = null
    let hasMore = false
    let canGoNext = false

    if (requestKey) {
        if (mode === 'table') {
            if (!isPageLoaded) {
                status = 'loading'
            } else {
                items = state.items
                status = state.status
                error = state.error
                canGoNext = state.status === 'success' && state.hasMore
            }
        } else if (!isCurrent) {
            status = 'loading'
        } else if (state.page < page && state.status === 'success' && !state.loadMoreError) {
            items = state.items
            status = 'success'
            isLoadingMore = true
            hasMore = state.hasMore
        } else {
            items = state.items
            status = state.status
            error = state.error
            loadMoreError = state.loadMoreError
            hasMore = state.hasMore
        }
    }

    const canGoPrev = mode === 'table' && status === 'success' && page > 1

    function nextPage() {
        if (mode !== 'table' || status !== 'success' || !canGoNext) return
        setPageState({ key: requestKey, page: page + 1 })
    }

    function prevPage() {
        if (mode !== 'table' || status !== 'success' || !canGoPrev) return
        setPageState({ key: requestKey, page: page - 1 })
    }

    function retry() {
        if (!requestKey) return
        setState(initialState)
        setRetryToken((token) => token + 1)
    }

    function loadMore() {
        if (mode !== 'gallery' || status !== 'success' || isLoadingMore || loadMoreError || !hasMore) {
            return
        }
        setPageState({ key: requestKey, page: page + 1 })
    }

    function retryLoadMore() {
        if (mode !== 'gallery' || isLoadingMore || !loadMoreError) return
        setState((previous) => ({ ...previous, loadMoreError: null }))
        setRetryToken((token) => token + 1)
    }

    return {
        items,
        status,
        error,
        page,
        pageSize,
        resetKey: requestKey,
        canGoPrev,
        canGoNext,
        nextPage,
        prevPage,
        loadMore,
        retryLoadMore,
        isLoadingMore,
        loadMoreError,
        hasMore,
        retry,
    }
}
