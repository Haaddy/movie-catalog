function AverageInput({ id, label, value, onChange, invalid = false }) {
    const inputClassName = `h-10 w-full rounded-lg border bg-zinc-900 px-3 text-sm tabular-nums text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 lg:w-24 ${
        invalid
            ? 'border-red-500/70 focus-visible:border-red-400 focus-visible:ring-red-400/40'
            : 'border-zinc-800 hover:border-zinc-700 focus-visible:border-amber-400/70 focus-visible:ring-amber-400/40'
    }`

    return (
        <div className="flex w-full flex-col lg:w-auto">
            <label
                htmlFor={id}
                className="mb-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500"
            >
                {label}
            </label>
            <input
                id={id}
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={value}
                aria-invalid={invalid || undefined}
                onChange={(event) => onChange(event.target.value)}
                className={inputClassName}
            />
        </div>
    )
}

export default AverageInput
