import { AbsoluteFill } from 'remotion'
import { TransitionSeries } from '@remotion/transitions'
import FilmOverlay from './components/FilmOverlay.jsx'
import './fonts.js'
import { getSceneComponent } from './sceneRegistry.js'
import { createTransition } from './transitionRegistry.js'

function TrailerComposition({ descriptor }) {
    const { palette, look, scenes, transitions } = descriptor
    const transitionByScene = new Map(
        transitions.map((transition) => [transition.afterSceneId, transition]),
    )
    const items = []
    scenes.forEach((scene) => {
        const Scene = getSceneComponent(scene.type)
        items.push(
            <TransitionSeries.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
                <Scene scene={scene} palette={palette} descriptor={descriptor} />
            </TransitionSeries.Sequence>,
        )
        const transition = transitionByScene.get(scene.id)
        if (transition) {
            const { presentation, timing } = createTransition(transition, palette)
            items.push(
                <TransitionSeries.Transition
                    key={`${transition.afterSceneId}-${transition.beforeSceneId}`}
                    presentation={presentation}
                    timing={timing}
                />,
            )
        }
    })

    return (
        <AbsoluteFill
            style={{
                backgroundColor: palette.background,
                color: palette.foreground,
                overflow: 'hidden',
            }}
        >
            <TransitionSeries>{items}</TransitionSeries>
            <FilmOverlay look={look} palette={palette} />
        </AbsoluteFill>
    )
}

export default TrailerComposition
