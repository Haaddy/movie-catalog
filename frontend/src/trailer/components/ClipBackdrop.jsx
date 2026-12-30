import ClipLayer from './ClipLayer.jsx'

function ClipBackdrop({ scene, palette }) {
    return (
        <ClipLayer
            clip={scene.clip}
            grade={scene.grade}
            camera={scene.camera}
            durationInFrames={scene.durationInFrames}
            palette={palette}
        />
    )
}

export default ClipBackdrop
