// src/composables/useGameLoop.ts
import { ref, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/game'
import { usePetStats } from './usePetStats'
import { useEvolution } from './useEvolution'
import { useDayNight } from './useDayNight'
import { useSave } from './useSave'
import { useAchievements } from './useAchievements'
import { useSound } from './useSound'
import { LifeStage } from '@/types/game'

export function useGameLoop() {
  const store = useGameStore()
  const stats = usePetStats()
  const evolution = useEvolution()
  const dayNight = useDayNight()
  const saveSystem = useSave()
  const achievements = useAchievements()
  const sound = useSound()

  const isRunning = ref(false)
  const lastEvolution = ref<{ stage: LifeStage; form: string | null } | null>(null)
  const lastSicknessAlert = ref(false)
  let intervalId: ReturnType<typeof setInterval> | null = null

  function tick() {
    if (!store.isAlive || !store.gameStarted) return

    const now = Date.now()
    const elapsed = Math.min((now - store.game.lastTickAt) / 1000, 300) // Cap at 5 min per tick
    store.game.lastTickAt = now

    // Skip processing for eggs (just check hatch timer)
    if (store.game.stage === LifeStage.Egg) {
      const evolved = evolution.checkStageTransition()
      if (evolved) {
        sound.playSound('hatch')
        lastEvolution.value = { stage: store.game.stage, form: null }
      }
      saveSystem.save()
      return
    }

    // 1. Decay stats
    stats.decayStats(elapsed)

    // 2. Check poop
    stats.checkPoop()

    // 3. Check sickness
    const wasSick = store.game.isSick
    stats.checkSickness()
    if (!wasSick && store.game.isSick) {
      sound.playSound('sick')
      lastSicknessAlert.value = true
    }

    // 4. Check death
    if (stats.isDead.value) {
      store.isAlive = false
      sound.playSound('death')
      saveSystem.wipeSave()
      return
    }

    // 5. Day/night auto-sleep
    dayNight.tick()
    dayNight.checkAutoSleep()

    // 6. Record stat sample for evolution
    evolution.recordStatSample()

    // 7. Check stage transition
    const evolved = evolution.checkStageTransition()
    if (evolved) {
      sound.playSound('evolve')
      lastEvolution.value = {
        stage: store.game.stage,
        form: store.game.adultForm || store.game.teenForm || null,
      }
    }

    // 8. Check achievements
    achievements.checkAchievements()

    // 9. Save
    saveSystem.save()
  }

  function start() {
    if (isRunning.value) return
    isRunning.value = true
    store.game.lastTickAt = Date.now()
    intervalId = setInterval(tick, 1000)
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
    isRunning.value = false
  }

  onUnmounted(() => {
    stop()
  })

  return {
    start,
    stop,
    tick,
    isRunning,
    lastEvolution,
    lastSicknessAlert,
    stats,
    evolution,
    dayNight,
    saveSystem,
    achievements,
    sound,
  }
}
