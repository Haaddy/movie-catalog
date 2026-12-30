import * as Tone from 'tone'

function midiToFrequency(midi) {
    return Tone.Frequency(midi, 'midi').toFrequency()
}

function frameOffset(frame, fps) {
    return Math.max(0, frame) / fps
}

function scheduleDrone(layer, context) {
    const { master, add, startTime, fps } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const duration = Math.max(0.15, layer.durationInFrames / fps)
    const end = start + duration
    const gain = add(new Tone.Gain(0).connect(master))
    const filter = add(
        new Tone.Filter({
            frequency: layer.params.cutoff ?? 800,
            type: 'lowpass',
            rolloff: -24,
        }).connect(gain),
    )
    const low = add(
        new Tone.Oscillator({
            frequency: midiToFrequency(layer.notes[0]),
            type: 'sawtooth',
        }).connect(filter),
    )
    const high = add(
        new Tone.Oscillator({
            frequency: midiToFrequency(layer.notes[1] ?? layer.notes[0]),
            type: 'triangle',
        }).connect(filter),
    )
    low.detune.value = -6
    high.detune.value = 7
    const level = (layer.params.gain ?? 0.15) * 0.58
    const attack = Math.min(0.32, duration * 0.22)
    const release = Math.min(0.36, duration * 0.18)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + attack)
    gain.gain.setValueAtTime(level, end - release)
    gain.gain.linearRampToValueAtTime(0, end)
    low.start(start)
    high.start(start)
    low.stop(end + 0.02)
    high.stop(end + 0.02)
}

function schedulePulse(layer, context) {
    const { master, add, startTime, fps, plan } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const end = start + layer.durationInFrames / fps
    const step = Math.max(0.12, (60 / plan.bpm) * (layer.params.stepBeats ?? 1))
    const gain = add(new Tone.Gain(layer.params.gain ?? 0.2).connect(master))
    const filter = add(new Tone.Filter({ frequency: 540, type: 'lowpass', Q: 0.8 }).connect(gain))
    const synth = add(
        new Tone.Synth({
            oscillator: { type: 'sawtooth' },
            envelope: { attack: 0.004, decay: 0.16, sustain: 0.04, release: 0.12 },
        }).connect(filter),
    )
    let time = start
    let index = 0
    while (time < end - 0.02 && index < 256) {
        const note = layer.notes[index % layer.notes.length]
        const duration = Math.min(step * 0.55, end - time)
        if (duration > 0.03) {
            synth.triggerAttackRelease(
                midiToFrequency(note),
                duration,
                time,
                index % 2 === 0 ? 0.9 : 0.56,
            )
        }
        time += step
        index += 1
    }
}

function scheduleRiser(layer, context) {
    const { master, add, startTime, fps } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const duration = Math.max(0.12, layer.durationInFrames / fps)
    const end = start + duration
    const gain = add(new Tone.Gain(0).connect(master))
    const filter = add(
        new Tone.Filter({ frequency: 280, type: 'bandpass', Q: 1.1 }).connect(gain),
    )
    const noise = add(new Tone.Noise('pink').connect(filter))
    const tone = add(
        new Tone.Oscillator({
            frequency: midiToFrequency(layer.notes[0]),
            type: 'sawtooth',
        }).connect(filter),
    )
    const level = (layer.params.gain ?? 0.25) * 0.5
    const baseFrequency = midiToFrequency(layer.notes[0])
    filter.frequency.setValueAtTime(280, start)
    filter.frequency.exponentialRampToValueAtTime(3600, end)
    tone.frequency.setValueAtTime(baseFrequency, start)
    tone.frequency.exponentialRampToValueAtTime(baseFrequency * 2, end)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, end - 0.04)
    gain.gain.linearRampToValueAtTime(0, end + 0.015)
    noise.start(start)
    noise.stop(end + 0.04)
    tone.start(start)
    tone.stop(end + 0.04)
}

function scheduleImpact(layer, context) {
    const { master, add, startTime, fps } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const level = layer.params.gain ?? 0.8
    const gain = add(new Tone.Gain(level).connect(master))
    const membrane = add(
        new Tone.MembraneSynth({
            pitchDecay: 0.09,
            octaves: 4,
            oscillator: { type: 'sine' },
            envelope: { attack: 0.001, decay: 0.55, sustain: 0, release: 0.35 },
        }).connect(gain),
    )
    membrane.triggerAttackRelease(midiToFrequency(layer.notes[0]), 0.64, start, 0.95)
    const noiseGain = add(new Tone.Gain(0).connect(master))
    const noiseFilter = add(
        new Tone.Filter({ frequency: 2400, type: 'lowpass', rolloff: -24 }).connect(noiseGain),
    )
    const noise = add(new Tone.Noise('white').connect(noiseFilter))
    noiseGain.gain.setValueAtTime(0.24, start)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, start + 0.24)
    noise.start(start)
    noise.stop(start + 0.32)
}

function scheduleWhoosh(layer, context) {
    const { master, add, startTime, fps } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const duration = Math.max(0.14, layer.durationInFrames / fps)
    const end = start + duration
    const pan = layer.params.pan ?? 0
    const panner = add(new Tone.Panner(pan).connect(master))
    const gain = add(new Tone.Gain(0).connect(panner))
    const filter = add(
        new Tone.Filter({ frequency: 420, type: 'bandpass', Q: 1.3 }).connect(gain),
    )
    const noise = add(new Tone.Noise('white').connect(filter))
    const level = (layer.params.gain ?? 0.25) * 0.82
    filter.frequency.setValueAtTime(420, start)
    filter.frequency.exponentialRampToValueAtTime(3400, start + duration * 0.56)
    filter.frequency.exponentialRampToValueAtTime(680, end)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + duration * 0.42)
    gain.gain.linearRampToValueAtTime(0, end)
    panner.pan.setValueAtTime(pan, start)
    panner.pan.linearRampToValueAtTime(-pan * 0.7, end)
    noise.start(start)
    noise.stop(end + 0.03)
}

function scheduleMelody(layer, context) {
    const { master, add, startTime, fps, plan } = context
    const start = startTime + frameOffset(layer.startFrame, fps)
    const end = start + layer.durationInFrames / fps
    const step = Math.max(0.12, (60 / plan.bpm) * (layer.params.stepBeats ?? 1))
    const gain = add(new Tone.Gain(layer.params.gain ?? 0.15).connect(master))
    const filter = add(new Tone.Filter({ frequency: 1900, type: 'lowpass', Q: 0.6 }).connect(gain))
    const synth = add(
        new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.012, decay: 0.28, sustain: 0.22, release: 0.42 },
        }).connect(filter),
    )
    let time = start
    let index = 0
    while (time < end - 0.05 && index < 256) {
        const note = layer.notes[index % layer.notes.length]
        const duration = Math.min(step * 1.55, end - time)
        if (duration > 0.05) {
            synth.triggerAttackRelease(
                midiToFrequency(note),
                duration,
                time,
                index === 0 ? 0.96 : 0.8,
            )
        }
        time += step
        index += 1
    }
}

const LAYER_SCHEDULERS = {
    drone: scheduleDrone,
    pulse: schedulePulse,
    riser: scheduleRiser,
    impact: scheduleImpact,
    whoosh: scheduleWhoosh,
    melody: scheduleMelody,
}

export function createTrailerAudioEngine(plan, fps) {
    const nodes = []
    let master = null
    let disposed = false
    function add(node) {
        nodes.push(node)
        return node
    }
    return {
        start() {
            if (disposed) return
            const startTime = Tone.now() + 0.08
            master = add(new Tone.Gain(0.82).toDestination())
            const context = { plan, fps, master, add, startTime }
            for (const layer of plan.layers ?? []) {
                const scheduler = LAYER_SCHEDULERS[layer.type]
                if (scheduler) scheduler(layer, context)
            }
        },
        dispose() {
            if (disposed) return
            disposed = true
            const collected = nodes.splice(0).reverse()
            if (master) {
                try {
                    const now = Tone.now()
                    master.gain.cancelScheduledValues(now)
                    master.gain.setValueAtTime(master.gain.value, now)
                    master.gain.linearRampToValueAtTime(0, now + 0.035)
                } catch {
                    void 0
                }
                master = null
            }
            const cleanup = () => {
                for (const node of collected) {
                    try {
                        node.dispose()
                    } catch {
                        void 0
                    }
                }
            }
            window.setTimeout(cleanup, 65)
        },
    }
}
