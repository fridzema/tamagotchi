// src/composables/useSound.ts
import { ref } from 'vue'
import type { SoundName } from '@/types/game'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  return audioCtx
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'square', volume = 0.15) {
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

function playNoise(duration: number, volume = 0.1) {
  const ctx = getCtx()
  const bufferSize = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const gain = ctx.createGain()
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  source.connect(gain)
  gain.connect(ctx.destination)
  source.start()
}

const SOUNDS: Record<SoundName, () => void> = {
  feed: () => {
    playTone(200, 0.1, 'square', 0.12)
    setTimeout(() => playTone(300, 0.1, 'square', 0.12), 100)
    setTimeout(() => playTone(200, 0.1, 'square', 0.12), 200)
  },
  clean: () => {
    playNoise(0.3, 0.08)
    playTone(800, 0.15, 'sine', 0.08)
  },
  play: () => {
    playTone(400, 0.1, 'triangle')
    setTimeout(() => playTone(500, 0.1, 'triangle'), 120)
    setTimeout(() => playTone(600, 0.1, 'triangle'), 240)
  },
  sleep: () => {
    playTone(440, 0.4, 'sine', 0.08)
    setTimeout(() => playTone(330, 0.5, 'sine', 0.06), 400)
  },
  catch: () => playTone(600, 0.08, 'square', 0.1),
  miss: () => playTone(150, 0.2, 'sawtooth', 0.1),
  tone1: () => playTone(262, 0.3, 'sine', 0.15), // C4
  tone2: () => playTone(330, 0.3, 'sine', 0.15), // E4
  tone3: () => playTone(392, 0.3, 'sine', 0.15), // G4
  tone4: () => playTone(523, 0.3, 'sine', 0.15), // C5
  hatch: () => {
    playNoise(0.1, 0.15)
    setTimeout(() => playNoise(0.1, 0.12), 150)
    setTimeout(() => playTone(500, 0.2, 'triangle'), 300)
  },
  evolve: () => {
    ;[400, 500, 600, 700, 800].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.15, 'triangle', 0.12), i * 100)
    })
  },
  sick: () => {
    playTone(200, 0.3, 'sawtooth', 0.08)
    setTimeout(() => playTone(150, 0.4, 'sawtooth', 0.06), 300)
  },
  death: () => {
    ;[400, 350, 300, 250, 200].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.3, 'sine', 0.1), i * 250)
    })
  },
}

export function useSound() {
  const muted = ref(false)

  function playSound(name: SoundName) {
    if (muted.value) return
    try {
      SOUNDS[name]()
    } catch {
      // AudioContext may not be available
    }
  }

  function toggleMute() {
    muted.value = !muted.value
  }

  return {
    playSound,
    muted,
    toggleMute,
  }
}
