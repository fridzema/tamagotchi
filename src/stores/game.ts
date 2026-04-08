import { defineStore } from 'pinia'
import { LifeStage, type GameState, type PersistentState } from '@/types/game'

function createInitialState(): GameState {
  const now = Date.now()
  return {
    petName: '',
    bornAt: now,
    stage: LifeStage.Egg,
    teenForm: null,
    adultForm: null,
    stats: { hunger: 80, happiness: 80, energy: 80, hygiene: 80, health: 100 },
    isSleeping: false,
    isSick: false,
    sickSince: null,
    poopCount: 0,
    lastPoopAt: now,
    stageStartedAt: now,
    stageAverages: { hunger: 80, happiness: 80, energy: 80, hygiene: 80, sampleCount: 1 },
    nearDeathCount: 0,
    coins: 0,
    inventory: [],
    equippedCosmetics: [],
    achievements: [],
    highScores: { snackRain: 0, echo: 0 },
    lastTickAt: now,
    lastSavedAt: now,
    tutorialSeen: false,
    hygieneAbove80Since: null,
  }
}

function createInitialPersistent(): PersistentState {
  return { discoveredForms: [] }
}

export const useGameStore = defineStore('game', {
  state: () => ({
    game: createInitialState(),
    persistent: createInitialPersistent(),
    isAlive: true,
    gameStarted: false,
  }),
  actions: {
    resetGame() {
      const name = this.game.petName
      this.game = createInitialState()
      this.game.petName = name
      this.isAlive = true
    },
    startNewGame(name: string) {
      this.game = createInitialState()
      this.game.petName = name
      this.isAlive = true
      this.gameStarted = true
    },
    loadState(saved: GameState, persistent: PersistentState) {
      this.game = saved
      this.persistent = persistent
      this.isAlive = true
      this.gameStarted = true
    },
  },
})

export { createInitialState, createInitialPersistent }
