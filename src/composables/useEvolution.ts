// src/composables/useEvolution.ts
import { useGameStore } from '@/stores/game'
import { LifeStage } from '@/types/game'
import { STAGE_DURATIONS, STAGE_ORDER, determineTeenForm, determineAdultForm } from '@/data/evolution'

export function useEvolution() {
  const store = useGameStore()

  function recordStatSample() {
    const avg = store.game.stageAverages
    const stats = store.game.stats
    const n = avg.sampleCount

    avg.hunger = (avg.hunger * n + stats.hunger) / (n + 1)
    avg.happiness = (avg.happiness * n + stats.happiness) / (n + 1)
    avg.energy = (avg.energy * n + stats.energy) / (n + 1)
    avg.hygiene = (avg.hygiene * n + stats.hygiene) / (n + 1)
    avg.sampleCount = n + 1
  }

  function resetStageAverages() {
    const stats = store.game.stats
    store.game.stageAverages = {
      hunger: stats.hunger,
      happiness: stats.happiness,
      energy: stats.energy,
      hygiene: stats.hygiene,
      sampleCount: 1,
    }
  }

  function checkStageTransition(): boolean {
    const stage = store.game.stage
    if (stage === LifeStage.Adult) return false

    const duration = STAGE_DURATIONS[stage]
    const elapsed = (Date.now() - store.game.stageStartedAt) / 60000 // minutes

    if (elapsed < duration) return false

    const stageIndex = STAGE_ORDER.indexOf(stage)
    const nextStage = STAGE_ORDER[stageIndex + 1]

    // Determine forms at transition points
    if (stage === LifeStage.Child) {
      const avg = store.game.stageAverages
      store.game.teenForm = determineTeenForm(avg)
    }

    if (stage === LifeStage.Teen && store.game.teenForm) {
      const avg = store.game.stageAverages
      store.game.adultForm = determineAdultForm(
        store.game.teenForm,
        avg,
        store.game.nearDeathCount
      )
      // Record discovered form
      if (
        store.game.adultForm &&
        !store.persistent.discoveredForms.includes(store.game.adultForm)
      ) {
        store.persistent.discoveredForms.push(store.game.adultForm)
      }
    }

    store.game.stage = nextStage
    store.game.stageStartedAt = Date.now()
    resetStageAverages()

    return true
  }

  function getFormId(): string {
    const stage = store.game.stage
    if (stage === LifeStage.Teen && store.game.teenForm) return store.game.teenForm
    if (stage === LifeStage.Adult && store.game.adultForm) return store.game.adultForm
    return stage
  }

  return {
    recordStatSample,
    checkStageTransition,
    getFormId,
  }
}
