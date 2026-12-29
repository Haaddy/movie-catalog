const views = [
    {
        value: 'table',
        label: 'Table',
        icon: (
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="size-4">
                <rect x="3" y="4" width="14" height="12" rx="2" />
                <path d="M3 8.25h14M3 12h14M8 8.25V16" />
            </svg>
        ),
    },
    {
        value: 'gallery',
        label: 'Gallery',
        icon: (
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="size-4">
                <rect x="3" y="3.5" width="6" height="6" rx="1.5" />
                <rect x="11" y="3.5" width="6" height="6" rx="1.5" />
                <rect x="3" y="10.5" width="6" height="6" rx="1.5" />
                <rect x="11" y="10.5" width="6" height="6" rx="1.5" />
            </svg>
        ),
    },
]

function ViewSwitch({ value, onChange }) {
    return (
        <div className="flex flex-col">
            <span className="mb-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                View
            </span>
            <div
                role="group"
                aria-label="View mode"
                className="inline-flex h-10 items-center rounded-lg border border-zinc-800 bg-zinc-900 p-1"
            >
                {views.map((view) => {
                    const active = view.value === value
                    return (
                        <button
                            key={view.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange(view.value)}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 ${
                                active
                                    ? 'bg-amber-400 font-medium text-zinc-950'
                                    : 'text-zinc-400 hover:text-zinc-100'
                            }`}
                        >
                            {view.icon}
                            {view.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default ViewSwitch
