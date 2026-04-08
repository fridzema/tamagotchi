// tests/composables/usePetStats.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { usePetStats } from '@/composables/usePetStats'
import { Mood, LifeStage } from '@/types/game'

describe('usePetStats', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('decayStats', () => {
    it('decays hunger by 2 per minute', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { decayStats } = usePetStats()
      decayStats(60) // 60 seconds = 1 minute
      expect(store.game.stats.hunger).toBe(78)
    })

    it('decays happiness by 1.5 per minute', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.happiness).toBe(78.5)
    })

    it('decays energy by 1 per minute', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.energy).toBe(79)
    })

    it('decays hygiene by 0.5 per minute', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.hygiene).toBe(79.5)
    })

    it('does not decay below 0', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats.hunger = 1
      const { decayStats } = usePetStats()
      decayStats(600) // 10 minutes
      expect(store.game.stats.hunger).toBe(0)
    })

    it('decays at 1/4 rate while sleeping', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.isSleeping = true
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.hunger).toBe(79.5) // 2 * 0.25 = 0.5
    })

    it('decays health when 2+ stats below 20', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats.hunger = 10
      store.game.stats.happiness = 10
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.health).toBeLessThan(100)
    })

    it('does not decay health when stats are above 20', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { decayStats } = usePetStats()
      decayStats(60)
      expect(store.game.stats.health).toBe(100)
    })
  })

  describe('mood', () => {
    it('returns ecstatic when average > 80', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats = { hunger: 90, happiness: 90, energy: 90, hygiene: 90, health: 100 }
      const { mood } = usePetStats()
      expect(mood.value).toBe(Mood.Ecstatic)
    })

    it('returns miserable when average < 20', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats = { hunger: 10, happiness: 10, energy: 10, hygiene: 10, health: 15 }
      const { mood } = usePetStats()
      expect(mood.value).toBe(Mood.Miserable)
    })
  })

  describe('poop', () => {
    it('spawns poop after 10 minutes', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stage = LifeStage.Baby
      store.game.lastPoopAt = Date.now() - 11 * 60 * 1000
      const { checkPoop } = usePetStats()
      checkPoop()
      expect(store.game.poopCount).toBe(1)
    })

    it('increases hygiene decay with poop present', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.poopCount = 3
      const { decayStats } = usePetStats()
      decayStats(60)
      // Base hygiene decay 0.5 + 0.5 per poop (3) = 2.0 per min
      expect(store.game.stats.hygiene).toBe(78)
    })
  })

  describe('actions', () => {
    it('feed increases hunger', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats.hunger = 50
      const { feed } = usePetStats()
      feed(30)
      expect(store.game.stats.hunger).toBe(80)
    })

    it('feed does not exceed 100', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats.hunger = 90
      const { feed } = usePetStats()
      feed(30)
      expect(store.game.stats.hunger).toBe(100)
    })

    it('clean removes all poop and boosts hygiene', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.poopCount = 3
      store.game.stats.hygiene = 50
      const { clean } = usePetStats()
      clean()
      expect(store.game.poopCount).toBe(0)
      expect(store.game.stats.hygiene).toBe(70)
    })

    it('toggleSleep puts pet to sleep', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      const { toggleSleep } = usePetStats()
      toggleSleep()
      expect(store.game.isSleeping).toBe(true)
    })

    it('waking pet costs happiness', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.isSleeping = true
      const { toggleSleep } = usePetStats()
      toggleSleep()
      expect(store.game.isSleeping).toBe(false)
      expect(store.game.stats.happiness).toBe(70)
    })
  })
})
