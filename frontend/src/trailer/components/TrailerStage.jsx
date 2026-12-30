import { Player, Thumbnail } from '@remotion/player'
import { useEffect, useState } from 'react'
import TrailerComposition from '../TrailerComposition.jsx'

const PLAYER_FONTS = [
    '400 64px "Bebas Neue"',
    '600 64px "Cormorant Garamond"',
    'italic 600 64px "Cormorant Garamond"',
    '500 24px "IBM Plex Mono"',
]

function TrailerStage({ descriptor, playerRef, isPlayerMounted, isPlaying }) {
    const [fontsReady, setFontsReady] = useState(false)
    useEffect(() => {
        let cancelled = false
        Promise.all(PLAYER_FONTS.map((font) => document.fonts.load(font)))
            .catch(() => [])
            .then(() => {
                if (!cancelled) setFontsReady(true)
            })
        return () => {
            cancelled = true
        }
    }, [])
    if (!descriptor) return null
    const compositionProps = {
        component: TrailerComposition,
        inputProps: { descriptor },
        durationInFrames: descriptor.durationInFrames,
        compositionWidth: descriptor.width,
        compositionHeight: descriptor.height,
        fps: descriptor.fps,
    }
    return (
        <div className="absolute inset-0 overflow-hidden bg-black">
            {isPlayerMounted && (
                <Player
                    ref={playerRef}
                    {...compositionProps}
                    controls={false}
                    loop={false}
                    clickToPlay={false}
                    doubleClickToFullscreen={false}
                    spaceKeyToPlayOrPause={false}
                    allowFullscreen={false}
                    showVolumeControls={false}
                    acknowledgeRemotionLicense
                    renderLoading={() => null}
                    className="absolute inset-0 h-full w-full"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                />
            )}
            {!isPlaying && (
                <div className="absolute inset-0 z-10">
                    <Thumbnail
                        key={fontsReady ? 'ready' : 'pending'}
                        {...compositionProps}
                        frameToDisplay={descriptor.posterFrame}
                        renderLoading={() => null}
                        className="absolute inset-0 h-full w-full"
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                    />
                </div>
            )}
        </div>
    )
}

export default TrailerStage
