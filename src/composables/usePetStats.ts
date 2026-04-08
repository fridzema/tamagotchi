// src/composables/usePetStats.ts
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { Mood, LifeStage } from '@/types/game'

let wasNearDeath = false
let criticalSince: number | null = null

const DECAY_RATES = {
  hunger: 2,
  happiness: 1.5,
  energy: 1,
  hygiene: 0.5,
}

const SLEEP_DECAY_MULTIPLIER = 0.25
const HEALTH_DECAY_RATE = 3
const SICK_HEALTH_DECAY_RATE = 5
const POOP_HYGIENE_PENALTY = 0.5
const POOP_INTERVAL_MS = 10 * 60 * 1000
const CLEAN_HYGIENE_BOOST = 20
const WAKE_HAPPINESS_COST = 10
const SICKNESS_CHECK_THRESHOLD = 20
const SICKNESS_PROBABILITY = 0.1 // per tick when conditions met
const SLEEP_ENERGY_RESTORE_RATE = 3 // per minute

export function usePetStats() {
  const store = useGameStore()

  function clamp(val: number): number {
    return Math.max(0, Math.min(100, val))
  }

  function decayStats(elapsedSeconds: number) {
    const minutes = elapsedSeconds / 60
    const sleepMul = store.game.isSleeping ? SLEEP_DECAY_MULTIPLIER : 1

    const stats = store.game.stats
    stats.hunger = clamp(stats.hunger - DECAY_RATES.hunger * minutes * sleepMul)
    stats.happiness = clamp(stats.happiness - DECAY_RATES.happiness * minutes * sleepMul)
    stats.hygiene = clamp(
      stats.hygiene
      - (DECAY_RATES.hygiene + store.game.poopCount * POOP_HYGIENE_PENALTY) * minutes * sleepMul
    )

    if (store.game.isSleeping) {
      stats.energy = clamp(stats.energy + SLEEP_ENERGY_RESTORE_RATE * minutes)
    } else {
      stats.energy = clamp(stats.energy - DECAY_RATES.energy * minutes * sleepMul)
    }

    // Health decay when 2+ stats critically low
    const criticalStats = [stats.hunger, stats.happiness, stats.energy, stats.hygiene]
      .filter(s => s < SICKNESS_CHECK_THRESHOLD)
    if (criticalStats.length >= 2) {
      stats.health = clamp(stats.health - HEALTH_DECAY_RATE * minutes)
    }

    // Health decay when sick
    if (store.game.isSick) {
      const sickMinutes = store.game.sickSince
        ? (Date.now() - store.game.sickSince) / 60000
        : 0
      const sickRate = sickMinutes > 30 ? SICK_HEALTH_DECAY_RATE * 2 : SICK_HEALTH_DECAY_RATE
      stats.health = clamp(stats.health - sickRate * minutes)
    }

    // Track near-death (only count distinct episodes)
    if (stats.health < 10 && stats.health > 0) {
      if (!wasNearDeath) {
        store.game.nearDeathCount++
        wasNearDeath = true
      }
    } else {
      wasNearDeath = false
    }
  }

  function checkPoop() {
    if (store.game.stage === LifeStage.Egg) return
    const now = Date.now()
    if (now - store.game.lastPoopAt >= POOP_INTERVAL_MS) {
      store.game.poopCount++
      store.game.lastPoopAt = now
    }
  }

  function checkSickness() {
    if (store.game.isSick || store.game.stage === LifeStage.Egg) return
    const stats = store.game.stats
    const criticalCount = [stats.hunger, stats.happiness, stats.energy, stats.hygiene]
      .filter(s => s < SICKNESS_CHECK_THRESHOLD).length

    if (criticalCount >= 2) {
      if (!criticalSince) {
        criticalSince = Date.now()
      } else if (Date.now() - criticalSince >= 5 * 60 * 1000 && Math.random() < SICKNESS_PROBABILITY) {
        store.game.isSick = true
        store.game.sickSince = Date.now()
      }
    } else {
      criticalSince = null
    }
  }

  function feed(amount: number) {
    store.game.stats.hunger = clamp(store.game.stats.hunger + amount)
  }

  function play(amount: number) {
    store.game.stats.happiness = clamp(store.game.stats.happiness + amount)
    store.game.stats.energy = clamp(store.game.stats.energy - 5)
  }

  function clean() {
    store.game.poopCount = 0
    store.game.stats.hygiene = clamp(store.game.stats.hygiene + CLEAN_HYGIENE_BOOST)
    store.game.lastPoopAt = Date.now()
  }

  function bathe(amount: number) {
    store.game.stats.hygiene = clamp(store.game.stats.hygiene + amount)
  }

  function heal(amount: number, curesSickness: boolean) {
    store.game.stats.health = clamp(store.game.stats.health + amount)
    if (curesSickness) {
      store.game.isSick = false
      store.game.sickSince = null
      criticalSince = null // Reset so sickness doesn't immediately recur
    }
  }

  function toggleSleep() {
    if (store.game.isSleeping) {
      store.game.isSleeping = false
      store.game.stats.happiness = clamp(store.game.stats.happiness - WAKE_HAPPINESS_COST)
    } else {
      store.game.isSleeping = true
    }
  }

  const mood = computed<Mood>(() => {
    const s = store.game.stats
    const avg = (s.hunger + s.happiness + s.energy + s.hygiene + s.health) / 5
    if (avg >= 80) return Mood.Ecstatic
    if (avg >= 60) return Mood.Happy
    if (avg >= 40) return Mood.Neutral
    if (avg >= 20) return Mood.Sad
    return Mood.Miserable
  })

  const isDead = computed(() => store.game.stats.health <= 0)

  return {
    decayStats,
    checkPoop,
    checkSickness,
    feed,
    play,
    clean,
    bathe,
    heal,
    toggleSleep,
    mood,
    isDead,
  }
}
