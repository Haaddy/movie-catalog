function SeedControl({ value, onChange, onRandom, invalid = false, loading = false }) {
    const inputClassName = `h-10 w-full min-w-0 flex-1 rounded-lg border bg-zinc-900 px-3 font-mono text-sm tracking-wide text-zinc-100 transition-colors placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 lg:w-44 lg:flex-none ${
        invalid
            ? 'border-red-500/70 focus-visible:border-red-400 focus-visible:ring-red-400/40'
            : 'border-zinc-800 hover:border-zinc-700 focus-visible:border-amber-400/70 focus-visible:ring-amber-400/40'
    }`

    return (
        <div className="flex w-full flex-col lg:w-auto">
            <label
                htmlFor="seed-input"
                className="mb-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500"
            >
                Seed
            </label>
            <div className="flex w-full items-center gap-2 lg:w-auto">
                <input
                    id="seed-input"
                    type="text"
                    value={value}
                    maxLength={12}
                    spellCheck={false}
                    autoComplete="off"
                    aria-invalid={invalid || undefined}
                    onChange={(event) => onChange(event.target.value)}
                    className={inputClassName}
                />
                <button
                    type="button"
                    onClick={onRandom}
                    disabled={loading}
                    aria-label="Generate random seed"
                    title="Generate random seed"
                    className="grid size-10 shrink-0 place-items-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className={`size-4 ${loading ? 'animate-spin' : ''}`}
                    >
                        <path
                            d="M3 6.25h1.9c3.6 0 6.6 7.5 10.2 7.5H17M3 13.75h1.9c1.1 0 2.1-.7 3-1.7M11.1 7.95c.9-1 1.9-1.7 3-1.7H17M14.75 4.5 17 6.25l-2.25 1.75M14.75 12l2.25 1.75L14.75 15.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>
        </div>
    )
}

export default SeedControl
