// src/composables/useAchievements.ts
import { ref } from 'vue'
import { useGameStore } from '@/stores/game'
import { LifeStage, AdultForm } from '@/types/game'
import { ACHIEVEMENTS, COSMETIC_IDS } from '@/data/achievements'

export function useAchievements() {
  const store = useGameStore()
  const lastUnlocked = ref<string | null>(null)

  function award(id: string) {
    if (!store.game.achievements.includes(id)) {
      store.game.achievements.push(id)
      const def = ACHIEVEMENTS.find(a => a.id === id)
      if (def) {
        lastUnlocked.value = def.name
      }
    }
  }

  function checkAchievements() {
    const { stage, adultForm, stats, highScores, inventory, hygieneAbove80Since } = store.game

    // First Steps — hatched from egg
    if (stage !== LifeStage.Egg) {
      award('first-steps')
    }

    // Survivor — reached adult
    if (stage === LifeStage.Adult) {
      award('survivor')
    }

    // Clean Freak — hygiene > 80 for 1 hour
    if (stats.hygiene > 80) {
      if (!hygieneAbove80Since) {
        store.game.hygieneAbove80Since = Date.now()
      } else if (Date.now() - hygieneAbove80Since >= 60 * 60 * 1000) {
        award('clean-freak')
      }
    } else {
      store.game.hygieneAbove80Since = null
    }

    // Speed Demon — score 500+ in Snack Rain
    if (highScores.snackRain >= 500) {
      award('speed-demon')
    }

    // Echo Master — reach round 10 in Echo
    if (highScores.echo >= 10) {
      award('echo-master')
    }

    // Fashion Icon — own all cosmetics
    const ownedCosmetics = COSMETIC_IDS.filter(id =>
      inventory.some(slot => slot.itemId === id)
    )
    if (ownedCosmetics.length === COSMETIC_IDS.length) {
      award('fashion-icon')
    }

    // Zen Master — evolved into Zenblob
    if (adultForm === AdultForm.Zenblob && stage === LifeStage.Adult) {
      award('zen-master')
    }

    // Glitch Hunter — evolved into Glitchblob
    if (adultForm === AdultForm.Glitchblob && stage === LifeStage.Adult) {
      award('glitch-hunter')
    }

    // Full Album — all 6 forms discovered (persistent)
    if (store.persistent.discoveredForms.length >= 6) {
      award('full-album')
    }
  }

  return {
    checkAchievements,
    lastUnlocked,
  }
}
