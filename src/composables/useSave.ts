// src/composables/useSave.ts
import { useGameStore, createInitialState } from '@/stores/game'
import type { GameState, PersistentState } from '@/types/game'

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

  function applyOfflineTime() {
    const now = Date.now()
    const elapsed = (now - store.game.lastTickAt) / 1000 // seconds
    if (elapsed <= 0) return

    const minutes = elapsed / 60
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

    store.game.lastTickAt = now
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
