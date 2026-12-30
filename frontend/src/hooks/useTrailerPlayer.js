import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { claimPlayback, releasePlayback, stopActivePlayback } from '../trailer/playbackRegistry.js'
import { useTrailerAudio } from './useTrailerAudio.js'

export function useTrailerPlayer(descriptor) {
    const playerRef = useRef(null)
    const progressRef = useRef(null)
    const [status, setStatus] = useState('idle')
    const [isPlayerMounted, setIsPlayerMounted] = useState(false)
    const { startAudio, stopAudio } = useTrailerAudio(
        descriptor?.audio ?? null,
        descriptor?.fps ?? 30,
    )
    const stop = useCallback(
        function stopPlayback() {
            const player = playerRef.current
            if (player) {
                player.pause()
                player.seekTo(0)
            }
            stopAudio()
            releasePlayback(stopPlayback)
            if (progressRef.current) {
                progressRef.current.style.transform = 'scaleX(0)'
            }
            setStatus('idle')
        },
        [stopAudio],
    )
    const play = useCallback(
        (event) => {
            if (!descriptor) return
            claimPlayback(stop)
            startAudio()
            if (!playerRef.current) {
                flushSync(() => {
                    setIsPlayerMounted(true)
                })
            }
            const player = playerRef.current
            if (!player) return
            player.seekTo(0)
            player.play(event)
            if (progressRef.current) {
                progressRef.current.style.transform = 'scaleX(0)'
            }
            setStatus('playing')
        },
        [descriptor, startAudio, stop],
    )
    useEffect(() => {
        if (!isPlayerMounted) return
        const player = playerRef.current
        if (!player || !descriptor) return
        function handleEnded() {
            stopAudio()
            releasePlayback(stop)
            if (progressRef.current) {
                progressRef.current.style.transform = 'scaleX(1)'
            }
            setStatus('ended')
        }
        function handleError() {
            stopAudio()
            releasePlayback(stop)
            if (progressRef.current) {
                progressRef.current.style.transform = 'scaleX(0)'
            }
            setStatus('idle')
        }
        function handleFrameUpdate(event) {
            if (!progressRef.current) return
            const total = Math.max(1, descriptor.durationInFrames - 1)
            const ratio = Math.min(1, Math.max(0, event.detail.frame / total))
            progressRef.current.style.transform = `scaleX(${ratio})`
        }
        player.addEventListener('ended', handleEnded)
        player.addEventListener('error', handleError)
        player.addEventListener('frameupdate', handleFrameUpdate)
        return () => {
            player.removeEventListener('ended', handleEnded)
            player.removeEventListener('error', handleError)
            player.removeEventListener('frameupdate', handleFrameUpdate)
        }
    }, [descriptor, isPlayerMounted, stop, stopAudio])
    useEffect(() => {
        function handleVisibilityChange() {
            if (document.hidden) stopActivePlayback()
        }
        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange)
            releasePlayback(stop)
            stopAudio()
        }
    }, [stop, stopAudio])

    return {
        playerRef,
        progressRef,
        status,
        isPlayerMounted,
        play,
        replay: play,
        stop,
    }
}
