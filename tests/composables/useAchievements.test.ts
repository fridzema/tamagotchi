// tests/composables/useAchievements.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useAchievements } from '@/composables/useAchievements'
import { LifeStage, AdultForm } from '@/types/game'

describe('useAchievements', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const store = useGameStore()
    store.startNewGame('Test')
  })

  it('awards first-steps when pet hatches', () => {
    const store = useGameStore()
    store.game.stage = LifeStage.Baby
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements).toContain('first-steps')
  })

  it('awards survivor when pet reaches adult', () => {
    const store = useGameStore()
    store.game.stage = LifeStage.Adult
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements).toContain('survivor')
  })

  it('awards clean-freak after 1 hour of hygiene > 80', () => {
    const store = useGameStore()
    store.game.hygieneAbove80Since = Date.now() - 61 * 60 * 1000
    store.game.stats.hygiene = 85
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements).toContain('clean-freak')
  })

  it('does not duplicate achievements', () => {
    const store = useGameStore()
    store.game.stage = LifeStage.Baby
    store.game.achievements = ['first-steps']
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements.filter(a => a === 'first-steps')).toHaveLength(1)
  })

  it('awards full-album when all 6 forms discovered', () => {
    const store = useGameStore()
    store.persistent.discoveredForms = [
      AdultForm.Sunblob, AdultForm.Dreamblob, AdultForm.Megablob,
      AdultForm.Grimblob, AdultForm.Zenblob, AdultForm.Glitchblob,
    ]
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements).toContain('full-album')
  })

  it('awards zen-master when evolved into Zenblob', () => {
    const store = useGameStore()
    store.game.adultForm = AdultForm.Zenblob
    store.game.stage = LifeStage.Adult
    const { checkAchievements } = useAchievements()
    checkAchievements()
    expect(store.game.achievements).toContain('zen-master')
  })
})
