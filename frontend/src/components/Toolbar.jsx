import { useState } from 'react'
import AverageInput from './AverageInput.jsx'
import LanguageSelect from './LanguageSelect.jsx'
import SeedControl from './SeedControl.jsx'
import ViewSwitch from './ViewSwitch.jsx'

const languageLabels = {
    'en-US': 'English (USA)',
    'de-DE': 'Deutsch (Deutschland)',
}

const fallbackLocales = ['en-US', 'de-DE']

function Toolbar({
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
    errors = {},
}) {
    const [panelOpen, setPanelOpen] = useState(false)
    const localeCodes = locales?.length ? locales : fallbackLocales
    const languageOptions = localeCodes.map((value) => ({
        value,
        label: languageLabels[value] ?? value,
    }))

    return (
        <div
            role="toolbar"
            aria-label="Catalog controls"
            className="flex flex-col gap-3 lg:flex-row lg:items-end lg:gap-3"
        >
            <div className="flex items-end justify-between gap-3 lg:contents">
                <ViewSwitch value={viewMode} onChange={onViewModeChange} />
                <button
                    type="button"
                    aria-expanded={panelOpen}
                    aria-controls="toolbar-panel"
                    onClick={() => setPanelOpen((open) => !open)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-200 transition-colors hover:border-zinc-700 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 lg:hidden"
                >
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-4 text-zinc-400"
                    >
                        <path
                            d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13M7 3.75v3.5M13 8.25v3.5M9 12.75v3.5"
                            strokeLinecap="round"
                        />
                    </svg>
                    Parameters
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className={`size-4 text-zinc-400 transition-transform ${panelOpen ? 'rotate-180' : ''}`}
                    >
                        <path d="m5.5 7.75 4.5 4.5 4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
            <div
                id="toolbar-panel"
                className={`${panelOpen ? 'flex' : 'hidden'} flex-col gap-3 lg:flex lg:flex-row lg:items-end lg:gap-3`}
            >
                <LanguageSelect value={region} options={languageOptions} onChange={onRegionChange} />
                <SeedControl
                    value={seed}
                    onChange={onSeedChange}
                    onRandom={onRandomSeed}
                    loading={isGeneratingSeed}
                    invalid={Boolean(errors.seed)}
                />
                <AverageInput
                    id="likes-average"
                    label="Avg. likes"
                    value={likesAverage}
                    onChange={onLikesAverageChange}
                    invalid={Boolean(errors.likesAverage)}
                />
                <AverageInput
                    id="reviews-average"
                    label="Avg. reviews"
                    value={reviewsAverage}
                    onChange={onReviewsAverageChange}
                    invalid={Boolean(errors.reviewsAverage)}
                />
            </div>
        </div>
    )
}

export default Toolbar
