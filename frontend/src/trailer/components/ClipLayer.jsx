import { useState } from 'react'
import { AbsoluteFill, useCurrentFrame, Video } from 'remotion'
import { frameProgress, lerp, smoothstep, withAlpha } from '../utils.js'

function ClipLayer({ clip, grade, camera, durationInFrames, palette }) {
    const frame = useCurrentFrame()
    const [failed, setFailed] = useState(false)
    const progress = smoothstep(0, 1, frameProgress(frame, durationInFrames))
    const scale = lerp(camera.zoomFrom, camera.zoomTo, progress)
    const translateX = lerp(camera.panXFrom, camera.panXTo, progress)
    const translateY = lerp(camera.panYFrom, camera.panYTo, progress)
    const rotate = lerp(camera.rotateFrom, camera.rotateTo, progress)
    const filter = `contrast(${grade.contrast}) saturate(${grade.saturation}) brightness(${grade.brightness})`

    return (
        <AbsoluteFill
            style={{
                overflow: 'hidden',
                backgroundColor: palette.background,
                isolation: 'isolate',
            }}
        >
            {!failed && (
                <AbsoluteFill
                    style={{
                        transform: `translate(${translateX}%, ${translateY}%) scale(${scale}) rotate(${rotate}deg)`,
                        transformOrigin: '50% 50%',
                        filter,
                    }}
                >
                    <Video
                        src={clip.src}
                        trimBefore={clip.startFrom}
                        playbackRate={clip.playbackRate}
                        muted
                        volume={0}
                        onError={() => setFailed(true)}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                        }}
                    />
                </AbsoluteFill>
            )}
            <AbsoluteFill
                style={{
                    backgroundColor: withAlpha(grade.tintColor, grade.tintOpacity),
                    mixBlendMode: grade.tintBlend,
                    pointerEvents: 'none',
                }}
            />
            {grade.scrimOpacity > 0 && (
                <AbsoluteFill
                    style={{
                        backgroundColor: withAlpha(palette.shadow, grade.scrimOpacity),
                        pointerEvents: 'none',
                    }}
                />
            )}
        </AbsoluteFill>
    )
}

export default ClipLayer
