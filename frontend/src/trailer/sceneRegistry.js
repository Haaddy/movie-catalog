import CaptionScene from './scenes/CaptionScene.jsx'
import ClipScene from './scenes/ClipScene.jsx'
import CreditScene from './scenes/CreditScene.jsx'
import TitleScene from './scenes/TitleScene.jsx'

const SCENE_REGISTRY = {
    clip: ClipScene,
    caption: CaptionScene,
    title: TitleScene,
    credit: CreditScene,
}

export function getSceneComponent(type) {
    return SCENE_REGISTRY[type] ?? ClipScene
}
