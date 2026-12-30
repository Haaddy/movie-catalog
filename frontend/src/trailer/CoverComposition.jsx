import { AbsoluteFill } from 'remotion'
import ClipLayer from './components/ClipLayer.jsx'

function CoverComposition({ descriptor, scene }) {
    return (
        <AbsoluteFill
            style={{
                backgroundColor: descriptor.palette.background,
                overflow: 'hidden',
            }}
        >
            <ClipLayer
                clip={scene.clip}
                grade={scene.grade}
                camera={scene.camera}
                durationInFrames={scene.durationInFrames}
                palette={descriptor.palette}
            />
        </AbsoluteFill>
    )
}

export default CoverComposition
