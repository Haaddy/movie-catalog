import { useCallback, useEffect, useRef, useState } from 'react'

function LanguageSelect({ value, options, onChange }) {
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)
    const [menuPosition, setMenuPosition] = useState(null)
    const rootRef = useRef(null)
    const buttonRef = useRef(null)
    const selectedIndex = Math.max(
        options.findIndex((option) => option.value === value),
        0,
    )
    const selected = options[selectedIndex]

    const close = useCallback(() => {
        setOpen(false)
        setMenuPosition(null)
    }, [])

    const updatePosition = useCallback(() => {
        const rect = buttonRef.current?.getBoundingClientRect()
        if (!rect) return
        setMenuPosition({
            top: rect.bottom + 6,
            left: rect.left,
            width: Math.max(rect.width, 224),
        })
    }, [])

    useEffect(() => {
        if (!open) return
        updatePosition()
        function handlePointerDown(event) {
            if (!rootRef.current?.contains(event.target)) close()
        }
        document.addEventListener('pointerdown', handlePointerDown)
        window.addEventListener('scroll', updatePosition, true)
        window.addEventListener('resize', updatePosition)
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown)
            window.removeEventListener('scroll', updatePosition, true)
            window.removeEventListener('resize', updatePosition)
        }
    }, [open, close, updatePosition])

    function select(option) {
        onChange(option.value)
        close()
        buttonRef.current?.focus()
    }

    function handleButtonKeyDown(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            if (!open) {
                updatePosition()
                setActiveIndex(selectedIndex)
                setOpen(true)
                return
            }
            const step = event.key === 'ArrowDown' ? 1 : -1
            setActiveIndex((index) => (index + step + options.length) % options.length)
            return
        }
        if (event.key === 'Escape' && open) {
            event.preventDefault()
            close()
            return
        }
        if ((event.key === 'Enter' || event.key === ' ') && open) {
            event.preventDefault()
            select(options[activeIndex])
        }
    }

    function handleClick() {
        if (open) {
            close()
            return
        }
        updatePosition()
        setActiveIndex(selectedIndex)
        setOpen(true)
    }

    const activeOption = open ? options[activeIndex] : null

    return (
        <div ref={rootRef} className="flex w-full flex-col lg:w-auto">
            <span className="mb-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                Language
            </span>
            <button
                ref={buttonRef}
                type="button"
                id="language-select"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls="language-listbox"
                aria-activedescendant={activeOption ? `language-option-${activeOption.value}` : undefined}
                onClick={handleClick}
                onKeyDown={handleButtonKeyDown}
                className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 transition-colors hover:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 lg:w-52"
            >
                <span className="flex items-center gap-2 truncate">
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                        className="size-4 shrink-0 text-zinc-500"
                    >
                        <circle cx="10" cy="10" r="7.25" />
                        <path d="M2.75 10h14.5M10 2.75c2 2.1 3 4.5 3 7.25s-1 5.15-3 7.25c-2-2.1-3-4.5-3-7.25s1-5.15 3-7.25Z" />
                    </svg>
                    <span className="truncate">{selected?.label}</span>
                </span>
                <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                    className={`size-4 shrink-0 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`}
                >
                    <path d="m5.5 7.75 4.5 4.5 4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            {open && menuPosition && (
                <div
                    id="language-listbox"
                    role="listbox"
                    aria-labelledby="language-select"
                    style={{
                        position: 'fixed',
                        top: menuPosition.top,
                        left: menuPosition.left,
                        width: menuPosition.width,
                    }}
                    className="z-50 rounded-lg border border-zinc-800 bg-zinc-900 p-1 shadow-xl shadow-black/40"
                >
                    {options.map((option, index) => {
                        const isSelected = option.value === value
                        const isActive = index === activeIndex
                        return (
                            <div
                                key={option.value}
                                id={`language-option-${option.value}`}
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => select(option)}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm transition-colors ${
                                    isActive ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-300'
                                }`}
                            >
                                <span>{option.label}</span>
                                {isSelected && (
                                    <svg
                                        viewBox="0 0 20 20"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.75"
                                        aria-hidden="true"
                                        className="size-4 shrink-0 text-amber-400"
                                    >
                                        <path d="m4.75 10.5 3.25 3.25 7.25-7.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default LanguageSelect
