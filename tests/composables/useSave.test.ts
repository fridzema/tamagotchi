// tests/composables/useSave.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore, createInitialState, createInitialPersistent } from '@/stores/game'
import { useSave } from '@/composables/useSave'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

vi.stubGlobal('localStorage', localStorageMock)

describe('useSave', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
  })

  it('saves game state to localStorage', () => {
    const store = useGameStore()
    store.startNewGame('TestPet')
    const { save } = useSave()
    save()
    const saved = localStorage.getItem('tamagotchi-save')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed.game.petName).toBe('TestPet')
  })

  it('loads game state from localStorage', () => {
    const state = createInitialState()
    state.petName = 'LoadedPet'
    state.coins = 42
    const persistent = createInitialPersistent()
    localStorage.setItem('tamagotchi-save', JSON.stringify({ game: state, persistent }))

    const { load } = useSave()
    const loaded = load()
    expect(loaded).toBe(true)

    const store = useGameStore()
    expect(store.game.petName).toBe('LoadedPet')
    expect(store.game.coins).toBe(42)
  })

  it('returns false when no save exists', () => {
    const { load } = useSave()
    const loaded = load()
    expect(loaded).toBe(false)
  })

  it('calculates offline stat decay', () => {
    const state = createInitialState()
    state.petName = 'OfflinePet'
    state.lastTickAt = Date.now() - 10 * 60 * 1000 // 10 minutes ago
    state.stats.hunger = 80
    const persistent = createInitialPersistent()
    localStorage.setItem('tamagotchi-save', JSON.stringify({ game: state, persistent }))

    const { load, applyOfflineTime } = useSave()
    load()
    applyOfflineTime()

    const store = useGameStore()
    // 10 minutes * 2/min = 20 decay (use toBeCloseTo for timing precision)
    expect(store.game.stats.hunger).toBeCloseTo(60, 0)
  })

  it('kills pet if offline decay would reduce health to 0', () => {
    const state = createInitialState()
    state.petName = 'DeadPet'
    state.lastTickAt = Date.now() - 60 * 60 * 1000 // 1 hour ago
    state.stats = { hunger: 5, happiness: 5, energy: 5, hygiene: 5, health: 10 }
    const persistent = createInitialPersistent()
    localStorage.setItem('tamagotchi-save', JSON.stringify({ game: state, persistent }))

    const { load, applyOfflineTime } = useSave()
    load()
    applyOfflineTime()

    const store = useGameStore()
    expect(store.game.stats.health).toBe(0)
  })

  it('wipes game save on death but keeps persistent', () => {
    const store = useGameStore()
    store.startNewGame('TestPet')
    store.persistent.discoveredForms = ['sunblob' as any]
    const { save, wipeSave } = useSave()
    save()
    wipeSave()

    const saved = localStorage.getItem('tamagotchi-save')
    expect(saved).toBeNull()
    const persistent = localStorage.getItem('tamagotchi-persistent')
    expect(persistent).toBeTruthy()
  })
})
