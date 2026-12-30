import { linearTiming } from '@remotion/transitions'
import FadePresentation from './presentations/FadePresentation.jsx'
import FlashPresentation from './presentations/FlashPresentation.jsx'
import GlitchPresentation from './presentations/GlitchPresentation.jsx'
import SlidePresentation from './presentations/SlidePresentation.jsx'
import WipePresentation from './presentations/WipePresentation.jsx'
import ZoomPresentation from './presentations/ZoomPresentation.jsx'

const PRESENTATIONS = {
    fade: FadePresentation,
    flash: FlashPresentation,
    wipe: WipePresentation,
    slide: SlidePresentation,
    zoom: ZoomPresentation,
    glitch: GlitchPresentation,
}

export function createTransition(transition, palette) {
    const component = PRESENTATIONS[transition.type] ?? FadePresentation
    const props = {
        direction: transition.params?.direction ?? 'left',
        intensity: transition.params?.intensity ?? 0.7,
        palette,
    }
    return {
        presentation: { component, props },
        timing: linearTiming({ durationInFrames: transition.durationInFrames }),
    }
}
