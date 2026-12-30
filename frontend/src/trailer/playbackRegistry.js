let activeStop = null

export function claimPlayback(stop) {
    if (activeStop && activeStop !== stop) activeStop()
    activeStop = stop
}

export function releasePlayback(stop) {
    if (activeStop === stop) activeStop = null
}

export function stopActivePlayback() {
    if (!activeStop) return
    const stop = activeStop
    activeStop = null
    stop()
}
