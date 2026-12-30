import Toolbar from './Toolbar.jsx'

function Header({
    region,
    onRegionChange,
    seed,
    onSeedChange,
    onRandomSeed,
    likesAverage,
    onLikesAverageChange,
    reviewsAverage,
    onReviewsAverageChange,
    viewMode,
    onViewModeChange,
}) {
    return (
        <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-4 lg:px-8">
                <div className="flex items-baseline gap-3">
                    <span className="text-lg font-semibold tracking-tight text-zinc-50">
                        Movie Catalog
                    </span> 
                </div>
                <Toolbar
                    region={region}
                    onRegionChange={onRegionChange}
                    seed={seed}
                    onSeedChange={onSeedChange}
                    onRandomSeed={onRandomSeed}
                    likesAverage={likesAverage}
                    onLikesAverageChange={onLikesAverageChange}
                    reviewsAverage={reviewsAverage}
                    onReviewsAverageChange={onReviewsAverageChange}
                    viewMode={viewMode}
                    onViewModeChange={onViewModeChange}
                />
            </div>
        </header>
    )
}

export default Header
