import { Thumbnail } from '@remotion/player'
import CoverComposition from '../CoverComposition.jsx'

const COVER_WIDTH = 800
const COVER_HEIGHT = 1000

function CoverStill({ descriptor }) {
    const scene = descriptor?.scenes?.[0]
    if (!descriptor || !scene?.clip) return null
    return (
        <Thumbnail
            component={CoverComposition}
            inputProps={{ descriptor, scene }}
            durationInFrames={scene.durationInFrames}
            compositionWidth={COVER_WIDTH}
            compositionHeight={COVER_HEIGHT}
            fps={descriptor.fps}
            frameToDisplay={descriptor.coverFrame}
            renderLoading={() => null}
            className="absolute inset-0 h-full w-full"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
    )
}

export default CoverStill
