import Toolbar from './Toolbar.jsx'

function Header({
    region,
    onRegionChange,
    seed,
    onSeedChange,
    onRandomSeed,
    isGeneratingSeed,
    likesAverage,
    onLikesAverageChange,
    reviewsAverage,
    onReviewsAverageChange,
    viewMode,
    onViewModeChange,
    locales,
    errors,
    errorMessage,
}) {
    return (
        <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-4 lg:px-8">
                <div className="flex items-baseline gap-3">
                    <span className="text-lg font-semibold tracking-tight text-zinc-50">
                        Movie Catalog
                    </span>
                </div>
                <div className="flex flex-col gap-2">
                    <Toolbar
                        region={region}
                        onRegionChange={onRegionChange}
                        seed={seed}
                        onSeedChange={onSeedChange}
                        onRandomSeed={onRandomSeed}
                        isGeneratingSeed={isGeneratingSeed}
                        likesAverage={likesAverage}
                        onLikesAverageChange={onLikesAverageChange}
                        reviewsAverage={reviewsAverage}
                        onReviewsAverageChange={onReviewsAverageChange}
                        viewMode={viewMode}
                        onViewModeChange={onViewModeChange}
                        locales={locales}
                        errors={errors}
                    />
                    {errorMessage && (
                        <p role="alert" className="text-xs text-red-400">
                            {errorMessage}
                        </p>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header
