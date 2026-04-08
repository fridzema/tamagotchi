// tests/composables/useEvolution.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useEvolution } from '@/composables/useEvolution'
import { LifeStage, TeenForm, AdultForm } from '@/types/game'

describe('useEvolution', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('recordStatSample', () => {
    it('updates running averages', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stats = { hunger: 60, happiness: 40, energy: 50, hygiene: 70, health: 100 }
      const { recordStatSample } = useEvolution()
      recordStatSample()
      // Initial averages are 80 each with count 1, now sample 2
      expect(store.game.stageAverages.sampleCount).toBe(2)
      expect(store.game.stageAverages.hunger).toBe(70) // (80+60)/2
    })
  })

  describe('checkStageTransition', () => {
    it('transitions from egg to baby after 5 minutes', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stageStartedAt = Date.now() - 6 * 60 * 1000
      const { checkStageTransition } = useEvolution()
      checkStageTransition()
      expect(store.game.stage).toBe(LifeStage.Baby)
    })

    it('does not transition early', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stageStartedAt = Date.now() - 2 * 60 * 1000
      const { checkStageTransition } = useEvolution()
      checkStageTransition()
      expect(store.game.stage).toBe(LifeStage.Egg)
    })

    it('assigns teen form at child->teen transition based on happiness-dominant stats', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stage = LifeStage.Child
      store.game.stageStartedAt = Date.now() - 121 * 60 * 1000
      store.game.stageAverages = { hunger: 50, happiness: 90, energy: 60, hygiene: 50, sampleCount: 100 }
      const { checkStageTransition } = useEvolution()
      checkStageTransition()
      expect(store.game.stage).toBe(LifeStage.Teen)
      expect(store.game.teenForm).toBe(TeenForm.A)
    })

    it('assigns adult form at teen->adult transition', () => {
      const store = useGameStore()
      store.startNewGame('Test')
      store.game.stage = LifeStage.Teen
      store.game.teenForm = TeenForm.A
      store.game.stageStartedAt = Date.now() - 241 * 60 * 1000
      store.game.stageAverages = { hunger: 70, happiness: 80, energy: 70, hygiene: 70, sampleCount: 100 }
      const { checkStageTransition } = useEvolution()
      checkStageTransition()
      expect(store.game.stage).toBe(LifeStage.Adult)
      expect(store.game.adultForm).toBe(AdultForm.Sunblob)
    })
  })
})
