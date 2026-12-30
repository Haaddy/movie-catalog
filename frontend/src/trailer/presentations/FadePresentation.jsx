import { AbsoluteFill } from 'remotion'
import { clamp01 } from '../utils.js'

function FadePresentation({ children, presentationDirection, presentationProgress }) {
    const progress = clamp01(presentationProgress)
    const opacity = presentationDirection === 'entering' ? progress : 1 - progress

    return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
}

export default FadePresentation
