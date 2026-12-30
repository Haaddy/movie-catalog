import { useTrailerPlayer } from '../hooks/useTrailerPlayer.js'
import TrailerControls from './components/TrailerControls.jsx'
import TrailerStage from './components/TrailerStage.jsx'

function TrailerPlayer({ descriptor }) {
    const { playerRef, progressRef, status, isPlayerMounted, play, replay, stop } =
        useTrailerPlayer(descriptor)
    if (!descriptor) {
        return (
            <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium uppercase tracking-wider text-zinc-600">
                Trailer unavailable
            </div>
        )
    }
    const isPlaying = status === 'playing'
    const duration = Math.round((descriptor.durationInFrames / descriptor.fps) * 10) / 10
    return (
        <div className="w-full overflow-hidden rounded-lg border border-zinc-800 bg-black shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)]">
            <div className="relative aspect-video w-full overflow-hidden bg-black">
                <TrailerStage
                    descriptor={descriptor}
                    playerRef={playerRef}
                    isPlayerMounted={isPlayerMounted}
                    isPlaying={isPlaying}
                />
            </div>
            <div className="border-t border-zinc-800">
                <TrailerControls
                    status={status}
                    duration={duration}
                    progressRef={progressRef}
                    onPlay={play}
                    onReplay={replay}
                    onStop={stop}
                />
            </div>
        </div>
    )
}

export default TrailerPlayer
