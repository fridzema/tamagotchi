// src/composables/useDayNight.ts
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/game'

export type TimeOfDay = 'day' | 'dawn' | 'dusk' | 'night'

const DAY_START = 6    // 6am
const DUSK_START = 21.5 // 9:30pm
const NIGHT_START = 22 // 10pm
const DAWN_START = 5.5 // 5:30am

function getCurrentHour(): number {
  const now = new Date()
  return now.getHours() + now.getMinutes() / 60
}

const currentHour = ref(getCurrentHour())

export function useDayNight() {
  const store = useGameStore()

  function tick() {
    currentHour.value = getCurrentHour()
  }

  const timeOfDay = computed<TimeOfDay>(() => {
    const h = currentHour.value
    if (h >= NIGHT_START || h < DAWN_START) return 'night'
    if (h >= DAWN_START && h < DAY_START) return 'dawn'
    if (h >= DUSK_START && h < NIGHT_START) return 'dusk'
    return 'day'
  })

  const isNight = computed(() => timeOfDay.value === 'night')

  function checkAutoSleep() {
    if (
      isNight.value &&
      !store.game.isSleeping &&
      store.game.stats.energy < 30
    ) {
      store.game.isSleeping = true
    }
  }

  // Returns 0-1 for background interpolation (0 = full day, 1 = full night)
  const nightProgress = computed(() => {
    const h = currentHour.value
    if (h >= DAY_START && h < DUSK_START) return 0
    if (h >= NIGHT_START || h < DAWN_START) return 1
    if (h >= DUSK_START && h < NIGHT_START) {
      return (h - DUSK_START) / (NIGHT_START - DUSK_START)
    }
    // Dawn
    return 1 - (h - DAWN_START) / (DAY_START - DAWN_START)
  })

  return {
    timeOfDay,
    isNight,
    nightProgress,
    checkAutoSleep,
    tick,
  }
}
