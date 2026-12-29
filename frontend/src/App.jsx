import { useEffect } from 'react'
import Header from './components/Header.jsx'
import MovieGallery from './components/MovieGallery.jsx'
import MovieTable from './components/MovieTable.jsx'
import { useCatalogParams } from './hooks/useCatalogParams.js'
import { useLocales } from './hooks/useLocales.js'
import { useMovies } from './hooks/useMovies.js'

const PAGE_SIZE = 10

function App() {
    const {
        region,
        seed,
        likesAverage,
        reviewsAverage,
        viewMode,
        setRegion,
        setSeed,
        setLikesAverage,
        setReviewsAverage,
        setViewMode,
        randomizeSeed,
        isGeneratingSeed,
        query,
        errors,
        errorMessage,
    } = useCatalogParams()
    const { locales } = useLocales()
    const {
        items,
        status,
        error,
        page,
        resetKey,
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
    } = useMovies({ query, mode: viewMode, pageSize: PAGE_SIZE })

    useEffect(() => {
        window.scrollTo({ top: 0 })
    }, [resetKey])

    return (
        <div className="min-h-screen bg-zinc-950">
            <Header
                region={region}
                onRegionChange={setRegion}
                seed={seed}
                onSeedChange={setSeed}
                onRandomSeed={randomizeSeed}
                isGeneratingSeed={isGeneratingSeed}
                likesAverage={likesAverage}
                onLikesAverageChange={setLikesAverage}
                reviewsAverage={reviewsAverage}
                onReviewsAverageChange={setReviewsAverage}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                locales={locales}
                errors={errors}
                errorMessage={errorMessage}
            />
            <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8">
                {viewMode === 'table' ? (
                    <MovieTable
                        items={items}
                        status={status}
                        error={error}
                        page={page}
                        pageSize={PAGE_SIZE}
                        resetKey={resetKey}
                        region={region}
                        canGoPrev={canGoPrev}
                        canGoNext={canGoNext}
                        onPrevPage={prevPage}
                        onNextPage={nextPage}
                        onRetry={retry}
                    />
                ) : (
                    <MovieGallery
                        items={items}
                        status={status}
                        error={error}
                        region={region}
                        resetKey={resetKey}
                        hasMore={hasMore}
                        isLoadingMore={isLoadingMore}
                        loadMoreError={loadMoreError}
                        onLoadMore={loadMore}
                        onRetry={retry}
                        onRetryLoadMore={retryLoadMore}
                    />
                )}
            </main>
        </div>
    )
}

export default App
