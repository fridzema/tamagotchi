// src/composables/useSave.ts
import { useGameStore, createInitialState } from '@/stores/game'
import type { GameState, PersistentState } from '@/types/game'
import { LifeStage } from '@/types/game'
import { STAGE_DURATIONS, STAGE_ORDER, determineTeenForm, determineAdultForm } from '@/data/evolution'

export interface OfflineSummary {
  elapsedMinutes: number
  poopsAdded: number
  stageChanged: boolean
  previousStage: LifeStage
  currentStage: LifeStage
}

const SAVE_KEY = 'tamagotchi-save'
const PERSISTENT_KEY = 'tamagotchi-persistent'

const DECAY_RATES = {
  hunger: 2,
  happiness: 1.5,
  energy: 1,
  hygiene: 0.5,
}
const HEALTH_DECAY_RATE = 3

export function useSave() {
  const store = useGameStore()

  function save() {
    store.game.lastSavedAt = Date.now()
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      game: store.game,
      persistent: store.persistent,
    }))
    localStorage.setItem(PERSISTENT_KEY, JSON.stringify(store.persistent))
  }

  function load(): boolean {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return false

    try {
      const parsed = JSON.parse(raw) as { game: GameState; persistent: PersistentState }
      // Also load persistent separately in case game save was wiped
      const persistentRaw = localStorage.getItem(PERSISTENT_KEY)
      const persistent = persistentRaw
        ? JSON.parse(persistentRaw) as PersistentState
        : parsed.persistent

      const defaults = createInitialState()
      const merged = { ...defaults, ...parsed.game }
      store.loadState(merged, persistent)
      return true
    } catch {
      return false
    }
  }

  function loadPersistentOnly(): PersistentState | null {
    const raw = localStorage.getItem(PERSISTENT_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as PersistentState
    } catch {
      return null
    }
  }

  function applyOfflineTime(): OfflineSummary | null {
    const now = Date.now()
    const elapsed = (now - store.game.lastTickAt) / 1000 // seconds
    if (elapsed <= 0) return null

    const minutes = elapsed / 60
    const previousStage = store.game.stage
    const stats = store.game.stats
    const wasSleeping = store.game.isSleeping
    const sleepMul = wasSleeping ? 0.25 : 1

    stats.hunger = Math.max(0, stats.hunger - DECAY_RATES.hunger * minutes * sleepMul)
    stats.happiness = Math.max(0, stats.happiness - DECAY_RATES.happiness * minutes * sleepMul)
    stats.hygiene = Math.max(0, stats.hygiene - DECAY_RATES.hygiene * minutes * sleepMul)

    if (wasSleeping) {
      stats.energy = Math.min(100, stats.energy + 3 * minutes)
    } else {
      stats.energy = Math.max(0, stats.energy - DECAY_RATES.energy * minutes)
    }

    // Check if health should decay (2+ stats critically low after decay)
    const criticalCount = [stats.hunger, stats.happiness, stats.energy, stats.hygiene]
      .filter(s => s < 20).length
    if (criticalCount >= 2) {
      stats.health = Math.max(0, stats.health - HEALTH_DECAY_RATE * minutes)
    }

    // Poop accumulation
    const poopsToAdd = Math.floor(minutes / 10)
    if (store.game.stage !== 'egg') {
      store.game.poopCount += poopsToAdd
    }

    // Process stage transitions that would have occurred offline
    applyOfflineEvolution(now)

    store.game.lastTickAt = now

    if (minutes < 1) return null

    return {
      elapsedMinutes: minutes,
      poopsAdded: poopsToAdd,
      stageChanged: store.game.stage !== previousStage,
      previousStage,
      currentStage: store.game.stage,
    }
  }

  function applyOfflineEvolution(now: number) {
    // Walk through stage transitions that elapsed while offline
    let stage = store.game.stage
    if (stage === LifeStage.Adult) return

    let stageStart = store.game.stageStartedAt

    while (stage !== LifeStage.Adult) {
      const duration = STAGE_DURATIONS[stage]
      const elapsedMin = (now - stageStart) / 60000

      if (elapsedMin < duration) break

      const stageIdx = STAGE_ORDER.indexOf(stage)
      const nextStage = STAGE_ORDER[stageIdx + 1]

      // Determine forms at transition points using current stat averages
      if (stage === LifeStage.Child) {
        store.game.teenForm = determineTeenForm(store.game.stageAverages)
      }
      if (stage === LifeStage.Teen && store.game.teenForm) {
        store.game.adultForm = determineAdultForm(
          store.game.teenForm,
          store.game.stageAverages,
          store.game.nearDeathCount,
        )
        if (
          store.game.adultForm &&
          !store.persistent.discoveredForms.includes(store.game.adultForm)
        ) {
          store.persistent.discoveredForms.push(store.game.adultForm)
        }
      }

      // Advance stage, set stageStart to when this stage would have begun
      stageStart = stageStart + duration * 60000
      stage = nextStage

      // Reset averages for new stage (use current decayed stats)
      store.game.stageAverages = {
        hunger: store.game.stats.hunger,
        happiness: store.game.stats.happiness,
        energy: store.game.stats.energy,
        hygiene: store.game.stats.hygiene,
        sampleCount: 1,
      }
    }

    store.game.stage = stage
    store.game.stageStartedAt = stageStart
  }

  function wipeSave() {
    // Preserve persistent state
    localStorage.setItem(PERSISTENT_KEY, JSON.stringify(store.persistent))
    localStorage.removeItem(SAVE_KEY)
  }

  function hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null
  }

  return {
    save,
    load,
    loadPersistentOnly,
    applyOfflineTime,
    wipeSave,
    hasSave,
  }
}
