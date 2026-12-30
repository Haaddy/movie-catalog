import { AbsoluteFill } from 'remotion'
import ClipLayer from '../components/ClipLayer.jsx'

function ClipScene({ scene, palette }) {
    return (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
            <ClipLayer
                clip={scene.clip}
                grade={scene.grade}
                camera={scene.camera}
                durationInFrames={scene.durationInFrames}
                palette={palette}
            />
        </AbsoluteFill>
    )
}

export default ClipScene
