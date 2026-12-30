import { useCallback, useEffect, useRef } from 'react'
import * as Tone from 'tone'
import { createTrailerAudioEngine } from '../trailer/audioEngine.js'

export function useTrailerAudio(audioPlan, fps) {
    const engineRef = useRef(null)
    const tokenRef = useRef(0)
    const stopAudio = useCallback(() => {
        tokenRef.current += 1
        if (engineRef.current) {
            engineRef.current.dispose()
            engineRef.current = null
        }
    }, [])
    const startAudio = useCallback(async () => {
        stopAudio()
        if (!audioPlan) return
        const token = tokenRef.current
        try {
            await Tone.start()
            if (token !== tokenRef.current) return
            const engine = createTrailerAudioEngine(audioPlan, fps)
            engineRef.current = engine
            engine.start()
        } catch {
            engineRef.current = null
        }
    }, [audioPlan, fps, stopAudio])
    useEffect(() => {
        return () => {
            stopAudio()
        }
    }, [audioPlan, fps, stopAudio])

    return { startAudio, stopAudio }
}
