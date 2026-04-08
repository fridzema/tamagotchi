# Tamagotchi Browser Game — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a polished Tamagotchi-style virtual pet browser game with real-time stat decay, branching evolution, mini-games, shop/inventory, permadeath, and persistent save state.

**Architecture:** Modular Vue 3 composables encapsulate each game system (stats, evolution, shop, etc.). A thin Pinia store holds only serializable state for save/load. A central `useGameLoop` composable ticks every second to orchestrate updates. SVG sprites with CSS animations for all visuals. Web Audio API for synthesized sounds.

**Tech Stack:** Viteplus, Vue 3 (Composition API), TypeScript, Pinia, Web Audio API, SVG + CSS animations, localStorage

**Spec:** `docs/superpowers/specs/2026-04-08-tamagotchi-game-design.md`

---

## File Map

```
src/
  main.ts                           # App entry, Pinia setup
  App.vue                           # Root layout (top bar, pet area, action bar, overlays)
  types/
    game.ts                         # All TypeScript interfaces and enums
  data/
    evolution.ts                    # Evolution tree definition
    shopItems.ts                    # Shop item catalog
    achievements.ts                 # Achievement definitions
  stores/
    game.ts                         # Pinia store (thin serializable state)
  composables/
    useGameLoop.ts                  # Central tick orchestrator
    usePetStats.ts                  # Stat decay, actions, mood, sickness, poop
    useEvolution.ts                 # Stage transitions, branching logic
    useDayNight.ts                  # Day/night cycle
    useSave.ts                      # localStorage save/load, offline calc
    useShop.ts                      # Buy, use, equip items
    useAchievements.ts              # Achievement condition checking
    useSound.ts                     # Web Audio API synthesized sounds
  components/
    TopBar.vue                      # Stat bars, clock, coins, mute toggle
    PetDisplay.vue                  # Pet sprite area, poop, cosmetics, mood
    PetSprite.vue                   # SVG sprite renderer (all forms)
    ActionBar.vue                   # Bottom action buttons
    ShopOverlay.vue                 # Shop purchase UI
    InventoryOverlay.vue            # Inventory grid + use/equip
    MiniGameSnackRain.vue           # Catch mini-game
    MiniGameEcho.vue                # Pattern memory mini-game
    AchievementOverlay.vue          # Achievement list
    MemorialScreen.vue              # Death screen with stats
    TutorialOverlay.vue             # First-launch onboarding
tests/
  composables/
    usePetStats.test.ts
    useEvolution.test.ts
    useShop.test.ts
    useAchievements.test.ts
    useSave.test.ts
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `src/main.ts`, `src/App.vue`, `index.html`

- [ ] **Step 1: Scaffold Vue 3 + TypeScript project**

```bash
cd /Users/fridzema/workspace/tamagochi
npm create vue@latest . -- --typescript --pinia --router=false --eslint=false --prettier=false
```

Select: Yes to TypeScript, Yes to Pinia, No to everything else. If the directory isn't empty, allow overwrite.

- [ ] **Step 2: Install dependencies with viteplus**

```bash
vp install
```

If `vp` is not installed, fall back to:
```bash
npm install
```

- [ ] **Step 3: Clean boilerplate**

Remove all generated demo content:
- Delete everything in `src/components/`
- Delete everything in `src/assets/` except keep the directory
- Replace `src/App.vue` with a minimal shell:

```vue
<script setup lang="ts">
</script>

<template>
  <div id="game">
    <h1>Tamagotchi</h1>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Courier New', monospace;
  background: #1a1a2e;
  color: #eee;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

#game {
  width: 100%;
  max-width: 420px;
  min-height: 100vh;
  background: #16213e;
  position: relative;
  overflow: hidden;
}
</style>
```

- [ ] **Step 4: Create directory structure**

```bash
mkdir -p src/types src/data src/stores src/composables src/components tests/composables
```

- [ ] **Step 5: Verify dev server runs**

```bash
vp dev
```

Or fallback: `npx vite`

Expected: Dev server starts, browser shows "Tamagotchi" heading on dark background.

- [ ] **Step 6: Commit**

```bash
git init
echo "node_modules\ndist\n.DS_Store" > .gitignore
git add -A
git commit -m "chore: scaffold Vue 3 + TypeScript project with Pinia"
```

---

## Task 2: Type Definitions

**Files:**
- Create: `src/types/game.ts`

- [ ] **Step 1: Write all game types**

```typescript
// src/types/game.ts

export enum LifeStage {
  Egg = 'egg',
  Baby = 'baby',
  Child = 'child',
  Teen = 'teen',
  Adult = 'adult',
}

export enum TeenForm {
  A = 'teenA',
  B = 'teenB',
  C = 'teenC',
}

export enum AdultForm {
  Sunblob = 'sunblob',
  Dreamblob = 'dreamblob',
  Megablob = 'megablob',
  Grimblob = 'grimblob',
  Zenblob = 'zenblob',
  Glitchblob = 'glitchblob',
}

export enum Mood {
  Ecstatic = 'ecstatic',
  Happy = 'happy',
  Neutral = 'neutral',
  Sad = 'sad',
  Miserable = 'miserable',
}

export enum ItemCategory {
  Food = 'food',
  Toy = 'toy',
  Medicine = 'medicine',
  Hygiene = 'hygiene',
  Cosmetic = 'cosmetic',
}

export interface PetStats {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
  health: number
}

export interface StageAverages {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
  sampleCount: number
}

export interface ShopItem {
  id: string
  name: string
  category: ItemCategory
  price: number
  effect: ItemEffect
  description: string
}

export interface ItemEffect {
  stat?: keyof PetStats
  amount?: number
  curesSickness?: boolean
  cosmeticId?: string
}

export interface InventorySlot {
  itemId: string
  quantity: number
  lastUsedAt?: number
}

export interface AchievementDef {
  id: string
  name: string
  description: string
  persistsAcrossDeaths: boolean
}

export interface GameState {
  petName: string
  bornAt: number
  stage: LifeStage
  teenForm: TeenForm | null
  adultForm: AdultForm | null
  stats: PetStats
  isSleeping: boolean
  isSick: boolean
  sickSince: number | null
  poopCount: number
  lastPoopAt: number
  stageStartedAt: number
  stageAverages: StageAverages
  nearDeathCount: number
  coins: number
  inventory: InventorySlot[]
  equippedCosmetics: string[]
  achievements: string[]
  highScores: { snackRain: number; echo: number }
  lastTickAt: number
  lastSavedAt: number
  tutorialSeen: boolean
  hygieneAbove80Since: number | null
}

export interface PersistentState {
  discoveredForms: AdultForm[]
}

export type SoundName =
  | 'feed' | 'clean' | 'play' | 'sleep'
  | 'catch' | 'miss' | 'tone1' | 'tone2' | 'tone3' | 'tone4'
  | 'hatch' | 'evolve' | 'sick' | 'death'
```

- [ ] **Step 2: Verify types compile**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/types/game.ts
git commit -m "feat: add all TypeScript type definitions for game state"
```

---

## Task 3: Game Data

**Files:**
- Create: `src/data/evolution.ts`, `src/data/shopItems.ts`, `src/data/achievements.ts`

- [ ] **Step 1: Write evolution tree data**

```typescript
// src/data/evolution.ts
import { LifeStage, TeenForm, AdultForm } from '@/types/game'

export interface StageConfig {
  stage: LifeStage
  durationMinutes: number
}

export const STAGE_DURATIONS: Record<LifeStage, number> = {
  [LifeStage.Egg]: 5,
  [LifeStage.Baby]: 30,
  [LifeStage.Child]: 120,
  [LifeStage.Teen]: 240,
  [LifeStage.Adult]: Infinity,
}

export const STAGE_ORDER: LifeStage[] = [
  LifeStage.Egg,
  LifeStage.Baby,
  LifeStage.Child,
  LifeStage.Teen,
  LifeStage.Adult,
]

export function determineTeenForm(averages: {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
}): TeenForm {
  const { hunger, happiness, energy, hygiene } = averages
  const happinessScore = happiness
  const healthScore = (hunger + hygiene) / 2

  if (happinessScore > healthScore) return TeenForm.A
  if (healthScore > happinessScore) return TeenForm.B
  return TeenForm.C
}

export function determineAdultForm(
  teenForm: TeenForm,
  averages: { hunger: number; happiness: number; energy: number; hygiene: number },
  nearDeathCount: number
): AdultForm {
  const { happiness, energy, hygiene } = averages
  const range = Math.max(averages.hunger, happiness, energy, hygiene)
    - Math.min(averages.hunger, happiness, energy, hygiene)

  switch (teenForm) {
    case TeenForm.A:
      return energy >= 50 ? AdultForm.Sunblob : AdultForm.Dreamblob

    case TeenForm.B:
      return hygiene >= 50 ? AdultForm.Megablob : AdultForm.Grimblob

    case TeenForm.C:
      if (nearDeathCount >= 2) return AdultForm.Glitchblob
      if (range <= 20) return AdultForm.Zenblob
      return nearDeathCount >= 2 ? AdultForm.Glitchblob : AdultForm.Zenblob
  }
}
```

- [ ] **Step 2: Write shop item catalog**

```typescript
// src/data/shopItems.ts
import { ItemCategory, type ShopItem } from '@/types/game'

export const SHOP_ITEMS: ShopItem[] = [
  // Food
  {
    id: 'apple',
    name: 'Apple',
    category: ItemCategory.Food,
    price: 5,
    effect: { stat: 'hunger', amount: 20 },
    description: 'A fresh apple. Restores 20 hunger.',
  },
  {
    id: 'cake',
    name: 'Cake',
    category: ItemCategory.Food,
    price: 15,
    effect: { stat: 'hunger', amount: 50 },
    description: 'Delicious cake. Restores 50 hunger.',
  },
  {
    id: 'steak',
    name: 'Steak',
    category: ItemCategory.Food,
    price: 20,
    effect: { stat: 'hunger', amount: 70 },
    description: 'Juicy steak. Restores 70 hunger.',
  },
  {
    id: 'golden-berry',
    name: 'Golden Berry',
    category: ItemCategory.Food,
    price: 30,
    effect: { stat: 'hunger', amount: 100 },
    description: 'Magical berry. Fully restores hunger.',
  },
  // Toys
  {
    id: 'ball',
    name: 'Ball',
    category: ItemCategory.Toy,
    price: 10,
    effect: { stat: 'happiness', amount: 25 },
    description: 'A bouncy ball. Restores 25 happiness.',
  },
  {
    id: 'kite',
    name: 'Kite',
    category: ItemCategory.Toy,
    price: 15,
    effect: { stat: 'happiness', amount: 40 },
    description: 'A colorful kite. Restores 40 happiness.',
  },
  {
    id: 'puzzle-box',
    name: 'Puzzle Box',
    category: ItemCategory.Toy,
    price: 25,
    effect: { stat: 'happiness', amount: 60 },
    description: 'A brain teaser. Restores 60 happiness.',
  },
  // Medicine
  {
    id: 'bandage',
    name: 'Bandage',
    category: ItemCategory.Medicine,
    price: 20,
    effect: { stat: 'health', amount: 30, curesSickness: true },
    description: 'Basic first aid. Cures sickness, restores 30 health.',
  },
  {
    id: 'tonic',
    name: 'Tonic',
    category: ItemCategory.Medicine,
    price: 30,
    effect: { stat: 'health', amount: 50, curesSickness: true },
    description: 'Herbal tonic. Cures sickness, restores 50 health.',
  },
  {
    id: 'antidote',
    name: 'Antidote',
    category: ItemCategory.Medicine,
    price: 40,
    effect: { stat: 'health', amount: 80, curesSickness: true },
    description: 'Potent cure. Cures sickness, restores 80 health.',
  },
  // Hygiene
  {
    id: 'soap',
    name: 'Soap',
    category: ItemCategory.Hygiene,
    price: 10,
    effect: { stat: 'hygiene', amount: 40 },
    description: 'Bar of soap. Restores 40 hygiene.',
  },
  {
    id: 'bubble-bath',
    name: 'Bubble Bath',
    category: ItemCategory.Hygiene,
    price: 15,
    effect: { stat: 'hygiene', amount: 70 },
    description: 'Luxury bath. Restores 70 hygiene.',
  },
  // Cosmetics
  {
    id: 'top-hat',
    name: 'Top Hat',
    category: ItemCategory.Cosmetic,
    price: 50,
    effect: { cosmeticId: 'top-hat' },
    description: 'A distinguished top hat.',
  },
  {
    id: 'bow',
    name: 'Bow',
    category: ItemCategory.Cosmetic,
    price: 60,
    effect: { cosmeticId: 'bow' },
    description: 'A cute bow.',
  },
  {
    id: 'glasses',
    name: 'Glasses',
    category: ItemCategory.Cosmetic,
    price: 75,
    effect: { cosmeticId: 'glasses' },
    description: 'Round spectacles.',
  },
  {
    id: 'crown',
    name: 'Crown',
    category: ItemCategory.Cosmetic,
    price: 100,
    effect: { cosmeticId: 'crown' },
    description: 'A golden crown. Fit for royalty.',
  },
]

export const TOY_COOLDOWN_MS = 5 * 60 * 1000 // 5 minutes
export const MAX_INVENTORY_SLOTS = 12
```

- [ ] **Step 3: Write achievement definitions**

```typescript
// src/data/achievements.ts
import type { AchievementDef } from '@/types/game'

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Hatch your first egg',
    persistsAcrossDeaths: false,
  },
  {
    id: 'survivor',
    name: 'Survivor',
    description: 'Reach adult stage',
    persistsAcrossDeaths: false,
  },
  {
    id: 'clean-freak',
    name: 'Clean Freak',
    description: 'Keep hygiene above 80 for 1 hour',
    persistsAcrossDeaths: false,
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Score 500+ in Snack Rain',
    persistsAcrossDeaths: false,
  },
  {
    id: 'echo-master',
    name: 'Echo Master',
    description: 'Reach round 10 in Echo',
    persistsAcrossDeaths: false,
  },
  {
    id: 'fashion-icon',
    name: 'Fashion Icon',
    description: 'Own all cosmetics',
    persistsAcrossDeaths: false,
  },
  {
    id: 'zen-master',
    name: 'Zen Master',
    description: 'Evolve into Zenblob',
    persistsAcrossDeaths: false,
  },
  {
    id: 'glitch-hunter',
    name: 'Glitch Hunter',
    description: 'Evolve into Glitchblob',
    persistsAcrossDeaths: false,
  },
  {
    id: 'full-album',
    name: 'Full Album',
    description: 'Discover all 6 adult forms',
    persistsAcrossDeaths: true,
  },
]

export const COSMETIC_IDS = ['top-hat', 'bow', 'glasses', 'crown']
```

- [ ] **Step 4: Verify files compile**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add src/data/
git commit -m "feat: add game data — evolution tree, shop items, achievements"
```

---

## Task 4: Pinia Game Store

**Files:**
- Create: `src/stores/game.ts`

- [ ] **Step 1: Write the game store**

```typescript
// src/stores/game.ts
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
    stats: {
      hunger: 80,
      happiness: 80,
      energy: 80,
      hygiene: 80,
      health: 100,
    },
    isSleeping: false,
    isSick: false,
    sickSince: null,
    poopCount: 0,
    lastPoopAt: now,
    stageStartedAt: now,
    stageAverages: {
      hunger: 80,
      happiness: 80,
      energy: 80,
      hygiene: 80,
      sampleCount: 1,
    },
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
  return {
    discoveredForms: [],
  }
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
```

- [ ] **Step 2: Register Pinia in main.ts**

```typescript
// src/main.ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
```

- [ ] **Step 3: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/stores/game.ts src/main.ts
git commit -m "feat: add Pinia game store with initial state factory"
```

---

## Task 5: Pet Stats Composable

**Files:**
- Create: `src/composables/usePetStats.ts`, `tests/composables/usePetStats.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/composables/usePetStats.test.ts
```

Expected: FAIL — `usePetStats` module not found.

- [ ] **Step 3: Implement usePetStats**

```typescript
// src/composables/usePetStats.ts
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { Mood, LifeStage } from '@/types/game'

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

    // Track near-death
    if (stats.health < 10 && stats.health > 0) {
      store.game.nearDeathCount++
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
    if (criticalCount >= 2 && Math.random() < SICKNESS_PROBABILITY) {
      store.game.isSick = true
      store.game.sickSince = Date.now()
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/composables/usePetStats.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/composables/usePetStats.ts tests/composables/usePetStats.test.ts
git commit -m "feat: add pet stats composable with decay, actions, mood, poop"
```

---

## Task 6: Evolution Composable

**Files:**
- Create: `src/composables/useEvolution.ts`, `tests/composables/useEvolution.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/composables/useEvolution.test.ts
```

Expected: FAIL — `useEvolution` module not found.

- [ ] **Step 3: Implement useEvolution**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/composables/useEvolution.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useEvolution.ts tests/composables/useEvolution.test.ts
git commit -m "feat: add evolution composable with stage transitions and branching"
```

---

## Task 7: Day/Night Composable

**Files:**
- Create: `src/composables/useDayNight.ts`

- [ ] **Step 1: Implement useDayNight**

```typescript
// src/composables/useDayNight.ts
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'

export type TimeOfDay = 'day' | 'dawn' | 'dusk' | 'night'

const DAY_START = 6    // 6am
const DUSK_START = 21.5 // 9:30pm
const NIGHT_START = 22 // 10pm
const DAWN_START = 5.5 // 5:30am

export function useDayNight() {
  const store = useGameStore()

  const currentHour = computed(() => {
    const now = new Date()
    return now.getHours() + now.getMinutes() / 60
  })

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
  }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/composables/useDayNight.ts
git commit -m "feat: add day/night cycle composable with auto-sleep"
```

---

## Task 8: Save/Load Composable

**Files:**
- Create: `src/composables/useSave.ts`, `tests/composables/useSave.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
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
    // 10 minutes * 2/min = 20 decay
    expect(store.game.stats.hunger).toBe(60)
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/composables/useSave.test.ts
```

Expected: FAIL — `useSave` module not found.

- [ ] **Step 3: Implement useSave**

```typescript
// src/composables/useSave.ts
import { useGameStore } from '@/stores/game'
import type { GameState, PersistentState } from '@/types/game'

const SAVE_KEY = 'tamagotchi-save'
const PERSISTENT_KEY = 'tamagotchi-persistent'

const DECAY_RATES = {
  hunger: 2,
  happiness: 1.5,
  energy: 1,
  hygiene: 0.5,
}
const HEALTH_DECAY_RATE = 3

export function useSave() {
  const store = useGameStore()

  function save() {
    store.game.lastSavedAt = Date.now()
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      game: store.game,
      persistent: store.persistent,
    }))
    localStorage.setItem(PERSISTENT_KEY, JSON.stringify(store.persistent))
  }

  function load(): boolean {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return false

    try {
      const parsed = JSON.parse(raw) as { game: GameState; persistent: PersistentState }
      // Also load persistent separately in case game save was wiped
      const persistentRaw = localStorage.getItem(PERSISTENT_KEY)
      const persistent = persistentRaw
        ? JSON.parse(persistentRaw) as PersistentState
        : parsed.persistent

      store.loadState(parsed.game, persistent)
      return true
    } catch {
      return false
    }
  }

  function loadPersistentOnly(): PersistentState | null {
    const raw = localStorage.getItem(PERSISTENT_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as PersistentState
    } catch {
      return null
    }
  }

  function applyOfflineTime() {
    const now = Date.now()
    const elapsed = (now - store.game.lastTickAt) / 1000 // seconds
    if (elapsed <= 0) return

    const minutes = elapsed / 60
    const stats = store.game.stats
    const wasSleeping = store.game.isSleeping
    const sleepMul = wasSleeping ? 0.25 : 1

    stats.hunger = Math.max(0, stats.hunger - DECAY_RATES.hunger * minutes * sleepMul)
    stats.happiness = Math.max(0, stats.happiness - DECAY_RATES.happiness * minutes * sleepMul)
    stats.hygiene = Math.max(0, stats.hygiene - DECAY_RATES.hygiene * minutes * sleepMul)

    if (wasSleeping) {
      stats.energy = Math.min(100, stats.energy + 3 * minutes)
    } else {
      stats.energy = Math.max(0, stats.energy - DECAY_RATES.energy * minutes)
    }

    // Check if health should decay (2+ stats critically low after decay)
    const criticalCount = [stats.hunger, stats.happiness, stats.energy, stats.hygiene]
      .filter(s => s < 20).length
    if (criticalCount >= 2) {
      stats.health = Math.max(0, stats.health - HEALTH_DECAY_RATE * minutes)
    }

    // Poop accumulation
    const poopsToAdd = Math.floor(minutes / 10)
    if (store.game.stage !== 'egg') {
      store.game.poopCount += poopsToAdd
    }

    store.game.lastTickAt = now
  }

  function wipeSave() {
    // Preserve persistent state
    localStorage.setItem(PERSISTENT_KEY, JSON.stringify(store.persistent))
    localStorage.removeItem(SAVE_KEY)
  }

  function hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null
  }

  return {
    save,
    load,
    loadPersistentOnly,
    applyOfflineTime,
    wipeSave,
    hasSave,
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/composables/useSave.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useSave.ts tests/composables/useSave.test.ts
git commit -m "feat: add save/load composable with offline time calculation"
```

---

## Task 9: Shop & Inventory Composable

**Files:**
- Create: `src/composables/useShop.ts`, `tests/composables/useShop.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
// tests/composables/useShop.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useShop } from '@/composables/useShop'
import { ItemCategory } from '@/types/game'

describe('useShop', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const store = useGameStore()
    store.startNewGame('Test')
  })

  describe('buyItem', () => {
    it('buys an item when player has enough coins', () => {
      const store = useGameStore()
      store.game.coins = 50
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(true)
      expect(store.game.coins).toBe(45)
      expect(store.game.inventory).toHaveLength(1)
      expect(store.game.inventory[0].itemId).toBe('apple')
    })

    it('fails when not enough coins', () => {
      const store = useGameStore()
      store.game.coins = 2
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(false)
      expect(store.game.coins).toBe(2)
    })

    it('stacks same items in one slot', () => {
      const store = useGameStore()
      store.game.coins = 100
      const { buyItem } = useShop()
      buyItem('apple')
      buyItem('apple')
      expect(store.game.inventory).toHaveLength(1)
      expect(store.game.inventory[0].quantity).toBe(2)
    })

    it('fails when inventory is full with unique items', () => {
      const store = useGameStore()
      store.game.coins = 9999
      store.game.inventory = Array.from({ length: 12 }, (_, i) => ({
        itemId: `fake-${i}`,
        quantity: 1,
      }))
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(false)
    })

    it('adds cosmetic to equippedCosmetics instead of inventory', () => {
      const store = useGameStore()
      store.game.coins = 200
      const { buyItem } = useShop()
      const result = buyItem('top-hat')
      expect(result).toBe(true)
      expect(store.game.equippedCosmetics).not.toContain('top-hat')
      // Cosmetics go to inventory as permanent unlocks
      expect(store.game.inventory.find(i => i.itemId === 'top-hat')).toBeTruthy()
    })
  })

  describe('useItem', () => {
    it('uses a food item and removes it', () => {
      const store = useGameStore()
      store.game.stats.hunger = 50
      store.game.inventory = [{ itemId: 'apple', quantity: 2 }]
      const { useItem } = useShop()
      const result = useItem('apple')
      expect(result).toBe(true)
      expect(store.game.stats.hunger).toBe(70)
      expect(store.game.inventory[0].quantity).toBe(1)
    })

    it('removes slot when quantity reaches 0', () => {
      const store = useGameStore()
      store.game.stats.hunger = 50
      store.game.inventory = [{ itemId: 'apple', quantity: 1 }]
      const { useItem } = useShop()
      useItem('apple')
      expect(store.game.inventory).toHaveLength(0)
    })

    it('respects toy cooldown', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'ball', quantity: 1, lastUsedAt: Date.now() }]
      const { useItem } = useShop()
      const result = useItem('ball')
      expect(result).toBe(false)
    })
  })

  describe('toggleCosmetic', () => {
    it('equips a cosmetic', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'top-hat', quantity: 1 }]
      const { toggleCosmetic } = useShop()
      toggleCosmetic('top-hat')
      expect(store.game.equippedCosmetics).toContain('top-hat')
    })

    it('unequips a cosmetic', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'top-hat', quantity: 1 }]
      store.game.equippedCosmetics = ['top-hat']
      const { toggleCosmetic } = useShop()
      toggleCosmetic('top-hat')
      expect(store.game.equippedCosmetics).not.toContain('top-hat')
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/composables/useShop.test.ts
```

Expected: FAIL — `useShop` module not found.

- [ ] **Step 3: Implement useShop**

```typescript
// src/composables/useShop.ts
import { useGameStore } from '@/stores/game'
import { ItemCategory } from '@/types/game'
import { SHOP_ITEMS, TOY_COOLDOWN_MS, MAX_INVENTORY_SLOTS } from '@/data/shopItems'
import { usePetStats } from './usePetStats'

export function useShop() {
  const store = useGameStore()
  const { feed, play, bathe, heal } = usePetStats()

  function getItem(itemId: string) {
    return SHOP_ITEMS.find(i => i.id === itemId)
  }

  function buyItem(itemId: string): boolean {
    const item = getItem(itemId)
    if (!item) return false
    if (store.game.coins < item.price) return false

    // Check inventory capacity
    const existingSlot = store.game.inventory.find(s => s.itemId === itemId)
    if (!existingSlot && store.game.inventory.length >= MAX_INVENTORY_SLOTS) {
      return false
    }

    store.game.coins -= item.price

    if (existingSlot) {
      existingSlot.quantity++
    } else {
      store.game.inventory.push({ itemId, quantity: 1 })
    }

    return true
  }

  function useItem(itemId: string): boolean {
    const item = getItem(itemId)
    if (!item) return false

    const slot = store.game.inventory.find(s => s.itemId === itemId)
    if (!slot) return false

    // Check toy cooldown
    if (item.category === ItemCategory.Toy && slot.lastUsedAt) {
      if (Date.now() - slot.lastUsedAt < TOY_COOLDOWN_MS) return false
    }

    // Apply effect
    const effect = item.effect
    if (effect.stat && effect.amount) {
      switch (item.category) {
        case ItemCategory.Food:
          feed(effect.amount)
          break
        case ItemCategory.Toy:
          play(effect.amount)
          slot.lastUsedAt = Date.now()
          return true // Toys don't get consumed
        case ItemCategory.Medicine:
          heal(effect.amount, effect.curesSickness ?? false)
          break
        case ItemCategory.Hygiene:
          bathe(effect.amount)
          break
      }
    }

    // Consume item (except toys and cosmetics)
    if (item.category !== ItemCategory.Toy && item.category !== ItemCategory.Cosmetic) {
      slot.quantity--
      if (slot.quantity <= 0) {
        const idx = store.game.inventory.indexOf(slot)
        store.game.inventory.splice(idx, 1)
      }
    }

    return true
  }

  function toggleCosmetic(cosmeticId: string) {
    const idx = store.game.equippedCosmetics.indexOf(cosmeticId)
    if (idx >= 0) {
      store.game.equippedCosmetics.splice(idx, 1)
    } else {
      store.game.equippedCosmetics.push(cosmeticId)
    }
  }

  function ownsCosmetic(cosmeticId: string): boolean {
    return store.game.inventory.some(s => s.itemId === cosmeticId)
  }

  return {
    buyItem,
    useItem,
    toggleCosmetic,
    ownsCosmetic,
    getItem,
    shopItems: SHOP_ITEMS,
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/composables/useShop.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useShop.ts tests/composables/useShop.test.ts
git commit -m "feat: add shop and inventory composable with buy, use, equip"
```

---

## Task 10: Achievements Composable

**Files:**
- Create: `src/composables/useAchievements.ts`, `tests/composables/useAchievements.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/composables/useAchievements.test.ts
```

Expected: FAIL — `useAchievements` module not found.

- [ ] **Step 3: Implement useAchievements**

```typescript
// src/composables/useAchievements.ts
import { useGameStore } from '@/stores/game'
import { LifeStage, AdultForm } from '@/types/game'
import { COSMETIC_IDS } from '@/data/achievements'

export function useAchievements() {
  const store = useGameStore()

  function award(id: string) {
    if (!store.game.achievements.includes(id)) {
      store.game.achievements.push(id)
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
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/composables/useAchievements.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useAchievements.ts tests/composables/useAchievements.test.ts
git commit -m "feat: add achievements composable with all 9 conditions"
```

---

## Task 11: Sound Composable

**Files:**
- Create: `src/composables/useSound.ts`

- [ ] **Step 1: Implement useSound**

```typescript
// src/composables/useSound.ts
import { ref } from 'vue'
import type { SoundName } from '@/types/game'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  return audioCtx
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'square', volume = 0.15) {
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

function playNoise(duration: number, volume = 0.1) {
  const ctx = getCtx()
  const bufferSize = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const gain = ctx.createGain()
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  source.connect(gain)
  gain.connect(ctx.destination)
  source.start()
}

const SOUNDS: Record<SoundName, () => void> = {
  feed: () => {
    playTone(200, 0.1, 'square', 0.12)
    setTimeout(() => playTone(300, 0.1, 'square', 0.12), 100)
    setTimeout(() => playTone(200, 0.1, 'square', 0.12), 200)
  },
  clean: () => {
    playNoise(0.3, 0.08)
    playTone(800, 0.15, 'sine', 0.08)
  },
  play: () => {
    playTone(400, 0.1, 'triangle')
    setTimeout(() => playTone(500, 0.1, 'triangle'), 120)
    setTimeout(() => playTone(600, 0.1, 'triangle'), 240)
  },
  sleep: () => {
    playTone(440, 0.4, 'sine', 0.08)
    setTimeout(() => playTone(330, 0.5, 'sine', 0.06), 400)
  },
  catch: () => playTone(600, 0.08, 'square', 0.1),
  miss: () => playTone(150, 0.2, 'sawtooth', 0.1),
  tone1: () => playTone(262, 0.3, 'sine', 0.15), // C4
  tone2: () => playTone(330, 0.3, 'sine', 0.15), // E4
  tone3: () => playTone(392, 0.3, 'sine', 0.15), // G4
  tone4: () => playTone(523, 0.3, 'sine', 0.15), // C5
  hatch: () => {
    playNoise(0.1, 0.15)
    setTimeout(() => playNoise(0.1, 0.12), 150)
    setTimeout(() => playTone(500, 0.2, 'triangle'), 300)
  },
  evolve: () => {
    [400, 500, 600, 700, 800].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.15, 'triangle', 0.12), i * 100)
    })
  },
  sick: () => {
    playTone(200, 0.3, 'sawtooth', 0.08)
    setTimeout(() => playTone(150, 0.4, 'sawtooth', 0.06), 300)
  },
  death: () => {
    [400, 350, 300, 250, 200].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.3, 'sine', 0.1), i * 250)
    })
  },
}

export function useSound() {
  const muted = ref(false)

  function playSound(name: SoundName) {
    if (muted.value) return
    try {
      SOUNDS[name]()
    } catch {
      // AudioContext may not be available
    }
  }

  function toggleMute() {
    muted.value = !muted.value
  }

  return {
    playSound,
    muted,
    toggleMute,
  }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/composables/useSound.ts
git commit -m "feat: add Web Audio API sound composable with all synthesized effects"
```

---

## Task 12: Game Loop Composable

**Files:**
- Create: `src/composables/useGameLoop.ts`

- [ ] **Step 1: Implement useGameLoop**

```typescript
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
      }
      saveSystem.save()
      return
    }

    // 1. Decay stats
    stats.decayStats(elapsed)

    // 2. Check poop
    stats.checkPoop()

    // 3. Check sickness
    stats.checkSickness()

    // 4. Check death
    if (stats.isDead.value) {
      store.isAlive = false
      sound.playSound('death')
      saveSystem.wipeSave()
      return
    }

    // 5. Day/night auto-sleep
    dayNight.checkAutoSleep()

    // 6. Record stat sample for evolution
    evolution.recordStatSample()

    // 7. Check stage transition
    const evolved = evolution.checkStageTransition()
    if (evolved) {
      sound.playSound('evolve')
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
    stats,
    evolution,
    dayNight,
    saveSystem,
    achievements,
    sound,
  }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/composables/useGameLoop.ts
git commit -m "feat: add game loop composable orchestrating all systems"
```

---

## Task 13: Pet Sprite Component

**Files:**
- Create: `src/components/PetSprite.vue`

This is the most visually complex component. Each pet form has a unique SVG with CSS idle animation.

- [ ] **Step 1: Create PetSprite.vue with all form SVGs**

```vue
<!-- src/components/PetSprite.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { LifeStage, type TeenForm, type AdultForm, Mood } from '@/types/game'

const props = defineProps<{
  stage: LifeStage
  teenForm: TeenForm | null
  adultForm: AdultForm | null
  mood: Mood
  isSleeping: boolean
  isSick: boolean
  equippedCosmetics: string[]
}>()

const formId = computed(() => {
  if (props.stage === LifeStage.Adult && props.adultForm) return props.adultForm
  if (props.stage === LifeStage.Teen && props.teenForm) return props.teenForm
  return props.stage
})

const eyeExpression = computed(() => {
  if (props.isSleeping) return 'sleeping'
  if (props.isSick) return 'sick'
  switch (props.mood) {
    case Mood.Ecstatic: return 'ecstatic'
    case Mood.Happy: return 'happy'
    case Mood.Neutral: return 'neutral'
    case Mood.Sad: return 'sad'
    case Mood.Miserable: return 'miserable'
    default: return 'neutral'
  }
})

const bodyColor = computed(() => {
  const colors: Record<string, string> = {
    egg: '#F5E6CA',
    baby: '#FFB6C1',
    child: '#87CEEB',
    teenA: '#FFD700',
    teenB: '#90EE90',
    teenC: '#DDA0DD',
    sunblob: '#FFD700',
    dreamblob: '#B19CD9',
    megablob: '#4CAF50',
    grimblob: '#607D8B',
    zenblob: '#E0F7FA',
    glitchblob: '#FF5722',
  }
  return colors[formId.value] || '#FFB6C1'
})

const accentColor = computed(() => {
  const accents: Record<string, string> = {
    egg: '#E8D5B7',
    baby: '#FF9AAE',
    child: '#6BB5E0',
    teenA: '#FFC107',
    teenB: '#66BB6A',
    teenC: '#CE93D8',
    sunblob: '#FF8F00',
    dreamblob: '#9575CD',
    megablob: '#2E7D32',
    grimblob: '#455A64',
    zenblob: '#80DEEA',
    glitchblob: '#E64A19',
  }
  return accents[formId.value] || '#FF9AAE'
})
</script>

<template>
  <div class="pet-sprite" :class="[`form-${formId}`, `expression-${eyeExpression}`]">
    <!-- Egg -->
    <svg v-if="stage === 'egg'" viewBox="0 0 100 120" class="sprite egg-wobble">
      <ellipse cx="50" cy="65" rx="35" ry="45" :fill="bodyColor" stroke="#333" stroke-width="2"/>
      <path d="M25 50 Q50 40 75 50" fill="none" :stroke="accentColor" stroke-width="2" stroke-dasharray="5,5"/>
      <circle cx="40" cy="55" r="2" fill="#333" class="egg-dot"/>
      <circle cx="60" cy="55" r="2" fill="#333" class="egg-dot"/>
    </svg>

    <!-- Baby -->
    <svg v-else-if="stage === 'baby'" viewBox="0 0 100 100" class="sprite idle-bounce">
      <circle cx="50" cy="55" r="30" :fill="bodyColor" stroke="#333" stroke-width="2"/>
      <!-- Eyes -->
      <g v-if="isSleeping">
        <line x1="35" y1="48" x2="43" y2="48" stroke="#333" stroke-width="2" stroke-linecap="round"/>
        <line x1="57" y1="48" x2="65" y2="48" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g v-else>
        <circle cx="40" cy="48" r="4" fill="#333"/>
        <circle cx="60" cy="48" r="4" fill="#333"/>
        <circle cx="41" cy="47" r="1.5" fill="white"/>
        <circle cx="61" cy="47" r="1.5" fill="white"/>
      </g>
      <!-- Mouth -->
      <path v-if="mood === 'ecstatic' || mood === 'happy'" d="M42 60 Q50 68 58 60" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <line v-else-if="mood === 'neutral'" x1="43" y1="62" x2="57" y2="62" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <path v-else d="M42 65 Q50 58 58 65" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <!-- Cheeks -->
      <circle cx="30" cy="58" r="5" fill="#FF9999" opacity="0.4"/>
      <circle cx="70" cy="58" r="5" fill="#FF9999" opacity="0.4"/>
      <!-- Sick indicator -->
      <g v-if="isSick" class="sick-swirl">
        <text x="70" y="35" font-size="14" fill="#8BC34A">~</text>
        <text x="75" y="28" font-size="10" fill="#8BC34A">~</text>
      </g>
    </svg>

    <!-- Child -->
    <svg v-else-if="stage === 'child'" viewBox="0 0 100 110" class="sprite idle-bounce">
      <ellipse cx="50" cy="52" rx="32" ry="28" :fill="bodyColor" stroke="#333" stroke-width="2"/>
      <!-- Small arms -->
      <ellipse cx="20" cy="58" rx="8" ry="5" :fill="bodyColor" stroke="#333" stroke-width="1.5" transform="rotate(-20 20 58)"/>
      <ellipse cx="80" cy="58" rx="8" ry="5" :fill="bodyColor" stroke="#333" stroke-width="1.5" transform="rotate(20 80 58)"/>
      <!-- Small feet -->
      <ellipse cx="38" cy="80" rx="10" ry="6" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
      <ellipse cx="62" cy="80" rx="10" ry="6" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
      <!-- Eyes -->
      <g v-if="isSleeping">
        <line x1="35" y1="46" x2="43" y2="46" stroke="#333" stroke-width="2" stroke-linecap="round"/>
        <line x1="57" y1="46" x2="65" y2="46" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g v-else>
        <circle cx="40" cy="46" r="5" fill="white" stroke="#333" stroke-width="1"/>
        <circle cx="60" cy="46" r="5" fill="white" stroke="#333" stroke-width="1"/>
        <circle cx="41" cy="46" r="3" fill="#333"/>
        <circle cx="61" cy="46" r="3" fill="#333"/>
      </g>
      <!-- Mouth -->
      <path v-if="mood === 'ecstatic' || mood === 'happy'" d="M42 58 Q50 66 58 58" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <line v-else-if="mood === 'neutral'" x1="43" y1="60" x2="57" y2="60" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <path v-else d="M42 63 Q50 56 58 63" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <circle cx="28" cy="55" r="5" fill="#FF9999" opacity="0.4"/>
      <circle cx="72" cy="55" r="5" fill="#FF9999" opacity="0.4"/>
      <g v-if="isSick" class="sick-swirl">
        <text x="72" y="30" font-size="14" fill="#8BC34A">~</text>
      </g>
    </svg>

    <!-- Teen forms -->
    <svg v-else-if="stage === 'teen'" viewBox="0 0 100 120" class="sprite idle-bounce">
      <!-- Teen A: round, bubbly -->
      <g v-if="teenForm === 'teenA'">
        <ellipse cx="50" cy="55" rx="30" ry="32" :fill="bodyColor" stroke="#333" stroke-width="2"/>
        <ellipse cx="25" cy="60" rx="10" ry="7" :fill="bodyColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="75" cy="60" rx="10" ry="7" :fill="bodyColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="38" cy="88" rx="11" ry="7" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="62" cy="88" rx="11" ry="7" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
        <!-- Antenna -->
        <line x1="42" y1="25" x2="38" y2="12" stroke="#333" stroke-width="2"/>
        <circle cx="38" cy="10" r="4" :fill="accentColor" stroke="#333" stroke-width="1"/>
      </g>
      <!-- Teen B: stocky, square-ish -->
      <g v-else-if="teenForm === 'teenB'">
        <rect x="22" y="30" width="56" height="50" rx="12" :fill="bodyColor" stroke="#333" stroke-width="2"/>
        <ellipse cx="20" cy="55" rx="8" ry="12" :fill="bodyColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="80" cy="55" rx="8" ry="12" :fill="bodyColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="38" cy="85" rx="12" ry="8" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="62" cy="85" rx="12" ry="8" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
      </g>
      <!-- Teen C: wispy, irregular -->
      <g v-else>
        <ellipse cx="50" cy="55" rx="28" ry="35" :fill="bodyColor" stroke="#333" stroke-width="2"/>
        <ellipse cx="30" cy="40" rx="6" ry="4" :fill="accentColor" stroke="#333" stroke-width="1" opacity="0.6"/>
        <ellipse cx="65" cy="35" rx="5" ry="3" :fill="accentColor" stroke="#333" stroke-width="1" opacity="0.6"/>
        <ellipse cx="38" cy="90" rx="10" ry="6" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="62" cy="90" rx="10" ry="6" :fill="accentColor" stroke="#333" stroke-width="1.5"/>
      </g>
      <!-- Shared teen eyes/mouth -->
      <g v-if="isSleeping">
        <line x1="35" y1="50" x2="45" y2="50" stroke="#333" stroke-width="2" stroke-linecap="round"/>
        <line x1="55" y1="50" x2="65" y2="50" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g v-else>
        <circle cx="40" cy="50" r="5" fill="white" stroke="#333" stroke-width="1"/>
        <circle cx="60" cy="50" r="5" fill="white" stroke="#333" stroke-width="1"/>
        <circle cx="41" cy="50" r="3" fill="#333"/>
        <circle cx="61" cy="50" r="3" fill="#333"/>
      </g>
      <path v-if="mood === 'ecstatic' || mood === 'happy'" d="M42 62 Q50 70 58 62" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <line v-else-if="mood === 'neutral'" x1="43" y1="64" x2="57" y2="64" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <path v-else d="M42 67 Q50 60 58 67" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
      <g v-if="isSick" class="sick-swirl">
        <text x="72" y="30" font-size="14" fill="#8BC34A">~</text>
      </g>
    </svg>

    <!-- Adult forms -->
    <svg v-else-if="stage === 'adult'" viewBox="0 0 120 130" class="sprite" :class="`idle-${adultForm}`">
      <!-- Sunblob: radiant, round with rays -->
      <g v-if="adultForm === 'sunblob'">
        <g class="sun-rays">
          <line v-for="i in 8" :key="i"
            :x1="60" :y1="60"
            :x2="60 + 45 * Math.cos(i * Math.PI / 4)" :y2="60 + 45 * Math.sin(i * Math.PI / 4)"
            stroke="#FFD700" stroke-width="3" opacity="0.4"/>
        </g>
        <circle cx="60" cy="60" r="32" fill="#FFD700" stroke="#333" stroke-width="2"/>
        <ellipse cx="35" cy="65" rx="10" ry="7" fill="#FFD700" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="85" cy="65" rx="10" ry="7" fill="#FFD700" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="48" cy="95" rx="11" ry="7" fill="#FF8F00" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="72" cy="95" rx="11" ry="7" fill="#FF8F00" stroke="#333" stroke-width="1.5"/>
      </g>
      <!-- Dreamblob: wispy, floaty with zzz -->
      <g v-else-if="adultForm === 'dreamblob'">
        <ellipse cx="60" cy="62" rx="30" ry="34" fill="#B19CD9" stroke="#333" stroke-width="2"/>
        <ellipse cx="60" cy="90" rx="22" ry="8" fill="#9575CD" opacity="0.3"/>
        <ellipse cx="35" cy="65" rx="9" ry="6" fill="#B19CD9" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="85" cy="65" rx="9" ry="6" fill="#B19CD9" stroke="#333" stroke-width="1.5"/>
        <text x="82" y="38" font-size="12" fill="#9575CD" opacity="0.7" class="zzz">z</text>
        <text x="90" y="28" font-size="10" fill="#9575CD" opacity="0.5" class="zzz-2">z</text>
      </g>
      <!-- Megablob: big, muscular looking -->
      <g v-else-if="adultForm === 'megablob'">
        <ellipse cx="60" cy="58" rx="35" ry="38" fill="#4CAF50" stroke="#333" stroke-width="2.5"/>
        <ellipse cx="28" cy="58" rx="14" ry="10" fill="#4CAF50" stroke="#333" stroke-width="2"/>
        <ellipse cx="92" cy="58" rx="14" ry="10" fill="#4CAF50" stroke="#333" stroke-width="2"/>
        <ellipse cx="46" cy="98" rx="14" ry="9" fill="#2E7D32" stroke="#333" stroke-width="2"/>
        <ellipse cx="74" cy="98" rx="14" ry="9" fill="#2E7D32" stroke="#333" stroke-width="2"/>
      </g>
      <!-- Grimblob: angular, tough looking -->
      <g v-else-if="adultForm === 'grimblob'">
        <polygon points="60,20 95,55 85,100 35,100 25,55" fill="#607D8B" stroke="#333" stroke-width="2"/>
        <ellipse cx="30" cy="60" rx="10" ry="8" fill="#607D8B" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="90" cy="60" rx="10" ry="8" fill="#607D8B" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="46" cy="100" rx="12" ry="7" fill="#455A64" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="74" cy="100" rx="12" ry="7" fill="#455A64" stroke="#333" stroke-width="1.5"/>
        <!-- Scar -->
        <line x1="72" y1="45" x2="80" y2="55" stroke="#455A64" stroke-width="2"/>
      </g>
      <!-- Zenblob: serene, perfectly round, with halo -->
      <g v-else-if="adultForm === 'zenblob'">
        <ellipse cx="60" cy="22" rx="20" ry="4" fill="none" stroke="#80DEEA" stroke-width="1.5" opacity="0.6"/>
        <circle cx="60" cy="62" r="32" fill="#E0F7FA" stroke="#333" stroke-width="2"/>
        <ellipse cx="35" cy="68" rx="9" ry="6" fill="#E0F7FA" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="85" cy="68" rx="9" ry="6" fill="#E0F7FA" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="48" cy="98" rx="11" ry="7" fill="#80DEEA" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="72" cy="98" rx="11" ry="7" fill="#80DEEA" stroke="#333" stroke-width="1.5"/>
        <!-- Lotus -->
        <circle cx="60" cy="30" r="3" fill="#80DEEA" opacity="0.5"/>
      </g>
      <!-- Glitchblob: chaotic, jagged, multicolor -->
      <g v-else-if="adultForm === 'glitchblob'">
        <polygon points="60,18 88,35 98,65 82,95 38,95 22,65 32,35" fill="#FF5722" stroke="#333" stroke-width="2" class="glitch-jitter"/>
        <rect x="40" y="40" width="8" height="8" fill="#E64A19" opacity="0.6" class="glitch-block"/>
        <rect x="70" y="55" width="6" height="6" fill="#FF9800" opacity="0.5" class="glitch-block-2"/>
        <ellipse cx="30" cy="60" rx="10" ry="8" fill="#FF5722" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="90" cy="60" rx="10" ry="8" fill="#FF5722" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="46" cy="98" rx="11" ry="7" fill="#E64A19" stroke="#333" stroke-width="1.5"/>
        <ellipse cx="74" cy="98" rx="11" ry="7" fill="#E64A19" stroke="#333" stroke-width="1.5"/>
      </g>

      <!-- Shared adult eyes/mouth -->
      <g v-if="isSleeping">
        <line x1="47" y1="55" x2="55" y2="55" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="65" y1="55" x2="73" y2="55" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <g v-else>
        <circle cx="50" cy="54" r="6" fill="white" stroke="#333" stroke-width="1.5"/>
        <circle cx="70" cy="54" r="6" fill="white" stroke="#333" stroke-width="1.5"/>
        <circle cx="51" cy="54" r="3.5" fill="#333"/>
        <circle cx="71" cy="54" r="3.5" fill="#333"/>
        <circle cx="52" cy="53" r="1.5" fill="white"/>
        <circle cx="72" cy="53" r="1.5" fill="white"/>
      </g>
      <path v-if="mood === 'ecstatic' || mood === 'happy'" d="M52 68 Q60 78 68 68" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
      <line v-else-if="mood === 'neutral'" x1="53" y1="70" x2="67" y2="70" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
      <path v-else d="M52 73 Q60 65 68 73" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
      <g v-if="isSick" class="sick-swirl">
        <text x="88" y="35" font-size="16" fill="#8BC34A">~</text>
      </g>
    </svg>

    <!-- Cosmetics overlay -->
    <svg v-if="stage !== 'egg'" class="cosmetics-layer" :viewBox="stage === 'adult' ? '0 0 120 130' : '0 0 100 ' + (stage === 'child' || stage === 'teen' ? '120' : '100')">
      <!-- Top Hat -->
      <g v-if="equippedCosmetics.includes('top-hat')">
        <rect :x="stage === 'adult' ? 42 : 33" :y="stage === 'adult' ? 15 : 12" width="26" height="20" rx="2" fill="#333"/>
        <rect :x="stage === 'adult' ? 36 : 27" :y="stage === 'adult' ? 32 : 28" width="38" height="5" rx="2" fill="#333"/>
      </g>
      <!-- Bow -->
      <g v-if="equippedCosmetics.includes('bow')">
        <polygon :points="stage === 'adult' ? '50,25 60,20 60,30' : '40,18 50,13 50,23'" fill="#FF69B4"/>
        <polygon :points="stage === 'adult' ? '70,25 60,20 60,30' : '60,18 50,13 50,23'" fill="#FF1493"/>
        <circle :cx="stage === 'adult' ? 60 : 50" :cy="stage === 'adult' ? 25 : 18" r="3" fill="#FF69B4"/>
      </g>
      <!-- Glasses -->
      <g v-if="equippedCosmetics.includes('glasses')">
        <circle :cx="stage === 'adult' ? 50 : 40" :cy="stage === 'adult' ? 54 : 48" r="8" fill="none" stroke="#333" stroke-width="2"/>
        <circle :cx="stage === 'adult' ? 70 : 60" :cy="stage === 'adult' ? 54 : 48" r="8" fill="none" stroke="#333" stroke-width="2"/>
        <line :x1="stage === 'adult' ? 58 : 48" :y1="stage === 'adult' ? 54 : 48" :x2="stage === 'adult' ? 62 : 52" :y2="stage === 'adult' ? 54 : 48" stroke="#333" stroke-width="2"/>
      </g>
      <!-- Crown -->
      <g v-if="equippedCosmetics.includes('crown')">
        <polygon :points="stage === 'adult' ? '40,30 45,18 50,26 55,14 60,26 65,18 70,30' : '30,22 35,10 40,18 45,6 50,18 55,10 60,22'" fill="#FFD700" stroke="#B8860B" stroke-width="1.5"/>
      </g>
    </svg>

    <!-- Sleep zzz -->
    <div v-if="isSleeping" class="sleep-indicator">
      <span class="zzz-1">z</span>
      <span class="zzz-2">z</span>
      <span class="zzz-3">Z</span>
    </div>
  </div>
</template>

<style scoped>
.pet-sprite {
  position: relative;
  width: 160px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sprite {
  width: 140px;
  height: 140px;
}

.cosmetics-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* Idle animations */
.egg-wobble {
  animation: wobble 2s ease-in-out infinite;
}

.idle-bounce {
  animation: bounce 1.5s ease-in-out infinite;
}

.idle-sunblob { animation: bounce 1.2s ease-in-out infinite; }
.idle-dreamblob { animation: float 3s ease-in-out infinite; }
.idle-megablob { animation: bounce 2s ease-in-out infinite; }
.idle-grimblob { animation: sway 2.5s ease-in-out infinite; }
.idle-zenblob { animation: float 4s ease-in-out infinite; }
.idle-glitchblob { animation: glitch 0.5s steps(2) infinite; }

@keyframes wobble {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

@keyframes sway {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(5px); }
}

@keyframes glitch {
  0% { transform: translate(0, 0); }
  25% { transform: translate(-2px, 1px); }
  50% { transform: translate(2px, -1px); }
  75% { transform: translate(-1px, -1px); }
  100% { transform: translate(0, 0); }
}

/* Sick indicator */
.sick-swirl {
  animation: sick-float 1.5s ease-in-out infinite;
}

@keyframes sick-float {
  0%, 100% { opacity: 0.6; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-3px); }
}

/* Glitch blocks */
.glitch-block {
  animation: glitch-fade 0.8s steps(1) infinite;
}
.glitch-block-2 {
  animation: glitch-fade 1.1s steps(1) infinite reverse;
}

@keyframes glitch-fade {
  0%, 49% { opacity: 0.6; }
  50%, 100% { opacity: 0.1; }
}

/* Sun rays rotation */
.sun-rays {
  animation: spin-slow 10s linear infinite;
  transform-origin: 60px 60px;
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Zzz dream text */
.zzz, .zzz-2 {
  animation: float 2s ease-in-out infinite;
}
.zzz-2 {
  animation-delay: 0.5s;
}

/* Sleep indicator */
.sleep-indicator {
  position: absolute;
  top: 5px;
  right: 10px;
  font-family: 'Courier New', monospace;
  color: #B19CD9;
}

.sleep-indicator span {
  position: absolute;
  animation: zzz-rise 2s ease-in-out infinite;
}

.zzz-1 { font-size: 12px; right: 0; animation-delay: 0s; }
.zzz-2 { font-size: 16px; right: 8px; animation-delay: 0.6s; }
.zzz-3 { font-size: 20px; right: 16px; animation-delay: 1.2s; }

@keyframes zzz-rise {
  0% { opacity: 0; transform: translateY(0); }
  50% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-20px); }
}
</style>
```

- [ ] **Step 2: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/PetSprite.vue
git commit -m "feat: add PetSprite with SVG sprites for all 12 forms + animations"
```

---

## Task 14: TopBar Component

**Files:**
- Create: `src/components/TopBar.vue`

- [ ] **Step 1: Create TopBar.vue**

```vue
<!-- src/components/TopBar.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { PetStats } from '@/types/game'

const props = defineProps<{
  stats: PetStats
  coins: number
  muted: boolean
  petName: string
}>()

const emit = defineEmits<{
  toggleMute: []
  showAchievements: []
}>()

const clock = computed(() => {
  const now = new Date()
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
})

const statList = computed(() => [
  { key: 'hunger', label: '🍖', value: props.stats.hunger, color: '#FF6B6B' },
  { key: 'happiness', label: '😊', value: props.stats.happiness, color: '#FFD93D' },
  { key: 'energy', label: '⚡', value: props.stats.energy, color: '#6BCB77' },
  { key: 'hygiene', label: '🫧', value: props.stats.hygiene, color: '#4D96FF' },
  { key: 'health', label: '❤️', value: props.stats.health, color: '#FF4D6D' },
])

function barClass(value: number): string {
  if (value < 20) return 'critical'
  if (value < 40) return 'low'
  return ''
}
</script>

<template>
  <div class="top-bar">
    <div class="top-row">
      <span class="pet-name">{{ petName }}</span>
      <span class="clock">{{ clock }}</span>
      <div class="top-actions">
        <button class="icon-btn" @click="emit('showAchievements')" title="Achievements">🏆</button>
        <button class="icon-btn" @click="emit('toggleMute')" :title="muted ? 'Unmute' : 'Mute'">
          {{ muted ? '🔇' : '🔊' }}
        </button>
        <span class="coins">🪙 {{ coins }}</span>
      </div>
    </div>
    <div class="stat-bars">
      <div v-for="stat in statList" :key="stat.key" class="stat-row">
        <span class="stat-icon">{{ stat.label }}</span>
        <div class="bar-bg">
          <div
            class="bar-fill"
            :class="barClass(stat.value)"
            :style="{ width: stat.value + '%', backgroundColor: stat.color }"
          />
        </div>
        <span class="stat-value">{{ Math.round(stat.value) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.top-bar {
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

.top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 13px;
}

.pet-name {
  font-weight: bold;
  color: #FFD700;
}

.clock {
  color: #aaa;
  font-size: 12px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 2px;
}

.coins {
  font-size: 13px;
  color: #FFD700;
  font-weight: bold;
}

.stat-bars {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stat-icon {
  font-size: 12px;
  width: 20px;
  text-align: center;
}

.bar-bg {
  flex: 1;
  height: 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.5s ease;
}

.bar-fill.critical {
  animation: pulse-bar 0.8s ease-in-out infinite;
}

.bar-fill.low {
  animation: pulse-bar 1.5s ease-in-out infinite;
}

.stat-value {
  font-size: 11px;
  width: 24px;
  text-align: right;
  color: #ccc;
}

@keyframes pulse-bar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TopBar.vue
git commit -m "feat: add TopBar component with stat bars, clock, coins"
```

---

## Task 15: PetDisplay & ActionBar Components

**Files:**
- Create: `src/components/PetDisplay.vue`, `src/components/ActionBar.vue`

- [ ] **Step 1: Create PetDisplay.vue**

```vue
<!-- src/components/PetDisplay.vue -->
<script setup lang="ts">
import PetSprite from './PetSprite.vue'
import { LifeStage, type TeenForm, type AdultForm, type Mood } from '@/types/game'

defineProps<{
  stage: LifeStage
  teenForm: TeenForm | null
  adultForm: AdultForm | null
  mood: Mood
  isSleeping: boolean
  isSick: boolean
  poopCount: number
  equippedCosmetics: string[]
  nightProgress: number
}>()

defineEmits<{
  cleanPoop: []
}>()
</script>

<template>
  <div
    class="pet-display"
    :style="{
      background: `linear-gradient(180deg,
        hsl(220, ${40 - nightProgress * 20}%, ${75 - nightProgress * 55}%) 0%,
        hsl(200, ${50 - nightProgress * 30}%, ${60 - nightProgress * 45}%) 100%)`
    }"
  >
    <!-- Stars at night -->
    <div v-if="nightProgress > 0.3" class="stars" :style="{ opacity: nightProgress }">
      <span v-for="i in 12" :key="i" class="star" :style="{
        left: (7 + (i * 31) % 90) + '%',
        top: (5 + (i * 17) % 40) + '%',
        animationDelay: (i * 0.3) + 's',
        fontSize: (i % 3 === 0 ? 10 : 7) + 'px'
      }">*</span>
    </div>

    <!-- Ground -->
    <div class="ground"></div>

    <!-- Pet -->
    <div class="pet-container">
      <PetSprite
        :stage="stage"
        :teen-form="teenForm"
        :adult-form="adultForm"
        :mood="mood"
        :is-sleeping="isSleeping"
        :is-sick="isSick"
        :equipped-cosmetics="equippedCosmetics"
      />
    </div>

    <!-- Poop -->
    <div v-if="poopCount > 0" class="poop-area" @click="$emit('cleanPoop')">
      <span
        v-for="i in Math.min(poopCount, 5)"
        :key="i"
        class="poop"
        :style="{ left: (15 + i * 15) + '%' }"
      >💩</span>
    </div>

    <!-- Mood text -->
    <div class="mood-label" v-if="stage !== 'egg'">
      {{ mood }}
    </div>
  </div>
</template>

<style scoped>
.pet-display {
  position: relative;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: background 2s ease;
}

.stars {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transition: opacity 2s ease;
}

.star {
  position: absolute;
  color: #FFD700;
  animation: twinkle 2s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.ground {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 50px;
  background: linear-gradient(180deg, #2d5016 0%, #1a3a0a 100%);
  border-top: 2px solid #3d6b1e;
}

.pet-container {
  position: relative;
  z-index: 2;
  margin-bottom: 20px;
}

.poop-area {
  position: absolute;
  bottom: 50px;
  left: 0;
  width: 100%;
  height: 40px;
  z-index: 1;
  cursor: pointer;
}

.poop {
  position: absolute;
  bottom: 5px;
  font-size: 22px;
  animation: poop-wiggle 2s ease-in-out infinite;
}

@keyframes poop-wiggle {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}

.mood-label {
  position: absolute;
  bottom: 55px;
  right: 12px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: capitalize;
  font-style: italic;
}
</style>
```

- [ ] **Step 2: Create ActionBar.vue**

```vue
<!-- src/components/ActionBar.vue -->
<script setup lang="ts">
import { LifeStage } from '@/types/game'

defineProps<{
  stage: LifeStage
  isSleeping: boolean
  isSick: boolean
  canPlayMiniGame: boolean
}>()

defineEmits<{
  feed: []
  play: []
  clean: []
  sleep: []
  shop: []
  miniGame: [game: string]
}>()
</script>

<template>
  <div class="action-bar">
    <button
      class="action-btn"
      :disabled="stage === 'egg' || isSleeping"
      @click="$emit('feed')"
      title="Feed"
    >
      <span class="btn-icon">🍖</span>
      <span class="btn-label">Feed</span>
    </button>

    <button
      class="action-btn"
      :disabled="stage === 'egg' || isSleeping || isSick"
      @click="$emit('play')"
      title="Play"
    >
      <span class="btn-icon">🎾</span>
      <span class="btn-label">Play</span>
    </button>

    <button
      class="action-btn"
      :disabled="stage === 'egg'"
      @click="$emit('clean')"
      title="Clean"
    >
      <span class="btn-icon">🧹</span>
      <span class="btn-label">Clean</span>
    </button>

    <button
      class="action-btn"
      :disabled="stage === 'egg'"
      @click="$emit('sleep')"
      title="Sleep"
    >
      <span class="btn-icon">{{ isSleeping ? '☀️' : '🌙' }}</span>
      <span class="btn-label">{{ isSleeping ? 'Wake' : 'Sleep' }}</span>
    </button>

    <button
      class="action-btn"
      :disabled="stage === 'egg'"
      @click="$emit('shop')"
      title="Shop"
    >
      <span class="btn-icon">🛒</span>
      <span class="btn-label">Shop</span>
    </button>

    <button
      class="action-btn"
      :disabled="!canPlayMiniGame"
      @click="$emit('miniGame', 'select')"
      title="Mini-Games"
    >
      <span class="btn-icon">🎮</span>
      <span class="btn-label">Games</span>
    </button>
  </div>
</template>

<style scoped>
.action-bar {
  display: flex;
  justify-content: space-around;
  padding: 10px 8px;
  background: rgba(0, 0, 0, 0.4);
  border-top: 2px solid rgba(255, 255, 255, 0.1);
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 8px 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 52px;
  color: #eee;
}

.action-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.action-btn:active:not(:disabled) {
  transform: translateY(0);
}

.action-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 20px;
}

.btn-label {
  font-size: 10px;
  font-family: 'Courier New', monospace;
}
</style>
```

- [ ] **Step 3: Commit**

```bash
git add src/components/PetDisplay.vue src/components/ActionBar.vue
git commit -m "feat: add PetDisplay and ActionBar components"
```

---

## Task 16: Shop & Inventory UI

**Files:**
- Create: `src/components/ShopOverlay.vue`, `src/components/InventoryOverlay.vue`

- [ ] **Step 1: Create ShopOverlay.vue**

```vue
<!-- src/components/ShopOverlay.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { SHOP_ITEMS } from '@/data/shopItems'
import { ItemCategory } from '@/types/game'

const props = defineProps<{
  coins: number
}>()

const emit = defineEmits<{
  buy: [itemId: string]
  close: []
  showInventory: []
}>()

const selectedCategory = ref<ItemCategory>(ItemCategory.Food)

const categories = [
  { value: ItemCategory.Food, label: '🍖 Food' },
  { value: ItemCategory.Toy, label: '🎾 Toys' },
  { value: ItemCategory.Medicine, label: '💊 Medicine' },
  { value: ItemCategory.Hygiene, label: '🫧 Hygiene' },
  { value: ItemCategory.Cosmetic, label: '👑 Cosmetics' },
]

const filteredItems = computed(() =>
  SHOP_ITEMS.filter(item => item.category === selectedCategory.value)
)
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="shop-panel">
      <div class="shop-header">
        <h2>Shop</h2>
        <div class="header-actions">
          <button class="inv-btn" @click="emit('showInventory')">📦 Inventory</button>
          <span class="shop-coins">🪙 {{ coins }}</span>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>
      </div>

      <div class="category-tabs">
        <button
          v-for="cat in categories"
          :key="cat.value"
          class="tab"
          :class="{ active: selectedCategory === cat.value }"
          @click="selectedCategory = cat.value"
        >{{ cat.label }}</button>
      </div>

      <div class="items-grid">
        <div
          v-for="item in filteredItems"
          :key="item.id"
          class="item-card"
          :class="{ unaffordable: coins < item.price }"
        >
          <div class="item-name">{{ item.name }}</div>
          <div class="item-desc">{{ item.description }}</div>
          <button
            class="buy-btn"
            :disabled="coins < item.price"
            @click="emit('buy', item.id)"
          >
            🪙 {{ item.price }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-panel {
  background: #1a1a2e;
  border: 2px solid #333;
  border-radius: 12px;
  width: 90%;
  max-height: 80%;
  overflow-y: auto;
  padding: 16px;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.shop-header h2 {
  font-size: 18px;
  color: #FFD700;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inv-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #eee;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
}

.shop-coins {
  color: #FFD700;
  font-weight: bold;
  font-size: 14px;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 18px;
  cursor: pointer;
}

.category-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.tab {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #aaa;
  padding: 5px 10px;
  font-size: 11px;
  cursor: pointer;
}

.tab.active {
  background: rgba(255, 215, 0, 0.2);
  border-color: #FFD700;
  color: #FFD700;
}

.items-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.item-card.unaffordable {
  opacity: 0.5;
}

.item-name {
  font-weight: bold;
  font-size: 14px;
  min-width: 100px;
}

.item-desc {
  flex: 1;
  font-size: 11px;
  color: #aaa;
  min-width: 120px;
}

.buy-btn {
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid #FFD700;
  border-radius: 6px;
  color: #FFD700;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;
  font-weight: bold;
}

.buy-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
```

- [ ] **Step 2: Create InventoryOverlay.vue**

```vue
<!-- src/components/InventoryOverlay.vue -->
<script setup lang="ts">
import { SHOP_ITEMS, TOY_COOLDOWN_MS } from '@/data/shopItems'
import { ItemCategory, type InventorySlot } from '@/types/game'

defineProps<{
  inventory: InventorySlot[]
  equippedCosmetics: string[]
}>()

const emit = defineEmits<{
  useItem: [itemId: string]
  toggleCosmetic: [cosmeticId: string]
  close: []
}>()

function getItemDef(itemId: string) {
  return SHOP_ITEMS.find(i => i.id === itemId)
}

function isOnCooldown(slot: InventorySlot): boolean {
  const item = getItemDef(slot.itemId)
  if (item?.category !== ItemCategory.Toy) return false
  if (!slot.lastUsedAt) return false
  return Date.now() - slot.lastUsedAt < TOY_COOLDOWN_MS
}

function cooldownRemaining(slot: InventorySlot): string {
  if (!slot.lastUsedAt) return ''
  const remaining = TOY_COOLDOWN_MS - (Date.now() - slot.lastUsedAt)
  if (remaining <= 0) return ''
  const mins = Math.ceil(remaining / 60000)
  return `${mins}m`
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="inv-panel">
      <div class="inv-header">
        <h2>Inventory</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <div v-if="inventory.length === 0" class="empty">
        Your inventory is empty. Visit the shop!
      </div>

      <div class="inv-grid">
        <div
          v-for="slot in inventory"
          :key="slot.itemId"
          class="inv-slot"
          :class="{ cosmetic: getItemDef(slot.itemId)?.category === 'cosmetic' }"
        >
          <div class="slot-name">{{ getItemDef(slot.itemId)?.name }}</div>
          <div class="slot-qty" v-if="getItemDef(slot.itemId)?.category !== 'cosmetic'">
            x{{ slot.quantity }}
          </div>
          <div class="slot-cooldown" v-if="isOnCooldown(slot)">
            ⏱ {{ cooldownRemaining(slot) }}
          </div>
          <button
            v-if="getItemDef(slot.itemId)?.category === 'cosmetic'"
            class="use-btn"
            :class="{ equipped: equippedCosmetics.includes(slot.itemId) }"
            @click="emit('toggleCosmetic', slot.itemId)"
          >
            {{ equippedCosmetics.includes(slot.itemId) ? 'Unequip' : 'Equip' }}
          </button>
          <button
            v-else
            class="use-btn"
            :disabled="isOnCooldown(slot)"
            @click="emit('useItem', slot.itemId)"
          >
            Use
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inv-panel {
  background: #1a1a2e;
  border: 2px solid #333;
  border-radius: 12px;
  width: 90%;
  max-height: 70%;
  overflow-y: auto;
  padding: 16px;
}

.inv-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.inv-header h2 {
  font-size: 18px;
  color: #FFD700;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 18px;
  cursor: pointer;
}

.empty {
  color: #666;
  text-align: center;
  padding: 20px;
  font-size: 14px;
}

.inv-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.inv-slot {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px;
  text-align: center;
  font-size: 12px;
}

.slot-name {
  font-weight: bold;
  margin-bottom: 4px;
  font-size: 11px;
}

.slot-qty {
  color: #aaa;
  font-size: 11px;
  margin-bottom: 4px;
}

.slot-cooldown {
  color: #FF6B6B;
  font-size: 10px;
  margin-bottom: 4px;
}

.use-btn {
  background: rgba(100, 200, 100, 0.2);
  border: 1px solid rgba(100, 200, 100, 0.4);
  border-radius: 4px;
  color: #6BCB77;
  padding: 3px 8px;
  font-size: 11px;
  cursor: pointer;
}

.use-btn.equipped {
  background: rgba(255, 215, 0, 0.2);
  border-color: #FFD700;
  color: #FFD700;
}

.use-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ShopOverlay.vue src/components/InventoryOverlay.vue
git commit -m "feat: add shop and inventory overlay components"
```

---

## Task 17: Mini-Game — Snack Rain

**Files:**
- Create: `src/components/MiniGameSnackRain.vue`

- [ ] **Step 1: Create MiniGameSnackRain.vue**

```vue
<!-- src/components/MiniGameSnackRain.vue -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'

const emit = defineEmits<{
  complete: [score: number]
  close: []
}>()

const GAME_DURATION = 30_000
const SPAWN_INTERVAL_BASE = 800
const ITEM_SPEED_BASE = 2
const PLAYER_SPEED = 8
const CATCH_RADIUS = 30
const AREA_WIDTH = 340
const AREA_HEIGHT = 400

interface FallingItem {
  id: number
  x: number
  y: number
  type: 'good' | 'bad'
  emoji: string
  speed: number
}

const GOOD_ITEMS = ['🍎', '🍰', '🍇', '🍊', '🍓']
const BAD_ITEMS = ['🪨', '💀', '🗑️']

const playerX = ref(AREA_WIDTH / 2)
const score = ref(0)
const timeLeft = ref(GAME_DURATION)
const items = ref<FallingItem[]>([])
const gameState = ref<'tutorial' | 'playing' | 'done'>('tutorial')
const highScore = ref(0)
let nextId = 0
let animFrame = 0
let spawnTimer = 0
let gameStartTime = 0
let lastFrame = 0
let keysDown = new Set<string>()

const timeDisplay = computed(() => Math.ceil(timeLeft.value / 1000))

function startGame() {
  gameState.value = 'playing'
  score.value = 0
  items.value = []
  playerX.value = AREA_WIDTH / 2
  gameStartTime = Date.now()
  lastFrame = Date.now()
  keysDown.clear()
  gameLoop()
  spawnLoop()
}

function spawnItem() {
  const elapsed = Date.now() - gameStartTime
  const difficulty = Math.min(elapsed / GAME_DURATION, 1)
  const isBad = Math.random() < 0.2 + difficulty * 0.2

  const item: FallingItem = {
    id: nextId++,
    x: Math.random() * (AREA_WIDTH - 40) + 20,
    y: -20,
    type: isBad ? 'bad' : 'good',
    emoji: isBad
      ? BAD_ITEMS[Math.floor(Math.random() * BAD_ITEMS.length)]
      : GOOD_ITEMS[Math.floor(Math.random() * GOOD_ITEMS.length)],
    speed: ITEM_SPEED_BASE + difficulty * 3 + Math.random() * 1.5,
  }
  items.value.push(item)
}

function spawnLoop() {
  if (gameState.value !== 'playing') return
  spawnItem()
  const elapsed = Date.now() - gameStartTime
  const difficulty = Math.min(elapsed / GAME_DURATION, 1)
  const interval = SPAWN_INTERVAL_BASE - difficulty * 400
  spawnTimer = window.setTimeout(spawnLoop, Math.max(200, interval))
}

function gameLoop() {
  if (gameState.value !== 'playing') return

  const now = Date.now()
  const delta = (now - lastFrame) / 16
  lastFrame = now

  // Update time
  timeLeft.value = Math.max(0, GAME_DURATION - (now - gameStartTime))
  if (timeLeft.value <= 0) {
    endGame()
    return
  }

  // Move player
  if (keysDown.has('ArrowLeft') || keysDown.has('a')) {
    playerX.value = Math.max(20, playerX.value - PLAYER_SPEED * delta)
  }
  if (keysDown.has('ArrowRight') || keysDown.has('d')) {
    playerX.value = Math.min(AREA_WIDTH - 20, playerX.value + PLAYER_SPEED * delta)
  }

  // Move items and check catches
  const remaining: FallingItem[] = []
  for (const item of items.value) {
    item.y += item.speed * delta

    // Check if caught
    if (item.y > AREA_HEIGHT - 60 && Math.abs(item.x - playerX.value) < CATCH_RADIUS) {
      if (item.type === 'good') {
        score.value += 10
      } else {
        score.value = Math.max(0, score.value - 15)
      }
      continue
    }

    // Remove if off screen
    if (item.y > AREA_HEIGHT + 20) continue

    remaining.push(item)
  }
  items.value = remaining

  animFrame = requestAnimationFrame(gameLoop)
}

function endGame() {
  gameState.value = 'done'
  clearTimeout(spawnTimer)
  cancelAnimationFrame(animFrame)
  highScore.value = Math.max(highScore.value, score.value)
  emit('complete', score.value)
}

function handleKeyDown(e: KeyboardEvent) {
  keysDown.add(e.key)
}

function handleKeyUp(e: KeyboardEvent) {
  keysDown.delete(e.key)
}

// Touch controls
let touchStartX = 0
function handleTouchStart(e: TouchEvent) {
  touchStartX = e.touches[0].clientX
}

function handleTouchMove(e: TouchEvent) {
  e.preventDefault()
  const diff = e.touches[0].clientX - touchStartX
  playerX.value = Math.max(20, Math.min(AREA_WIDTH - 20, playerX.value + diff * 0.5))
  touchStartX = e.touches[0].clientX
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  clearTimeout(spawnTimer)
  cancelAnimationFrame(animFrame)
})
</script>

<template>
  <div class="overlay">
    <div class="game-panel">
      <div class="game-header">
        <h2>🌧️ Snack Rain</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <!-- Tutorial -->
      <div v-if="gameState === 'tutorial'" class="tutorial">
        <p>Catch the falling food! Avoid the bad stuff.</p>
        <p>⬅️ ➡️ Arrow keys or swipe to move</p>
        <p>🍎 Good = +10 pts | 🪨 Bad = -15 pts</p>
        <button class="start-btn" @click="startGame">Start!</button>
      </div>

      <!-- Game area -->
      <div
        v-else
        class="game-area"
        @touchstart="handleTouchStart"
        @touchmove.prevent="handleTouchMove"
      >
        <div class="hud">
          <span>Score: {{ score }}</span>
          <span>⏱ {{ timeDisplay }}s</span>
        </div>

        <div class="play-field" :style="{ width: AREA_WIDTH + 'px', height: AREA_HEIGHT + 'px' }">
          <!-- Falling items -->
          <span
            v-for="item in items"
            :key="item.id"
            class="falling-item"
            :style="{ left: item.x + 'px', top: item.y + 'px' }"
          >{{ item.emoji }}</span>

          <!-- Player -->
          <div
            class="player"
            :style="{ left: playerX + 'px' }"
          >🧺</div>
        </div>

        <!-- Game over -->
        <div v-if="gameState === 'done'" class="game-over">
          <h3>Time's Up!</h3>
          <p>Score: {{ score }}</p>
          <p>Coins earned: {{ Math.floor(score / 5) }}</p>
          <button class="start-btn" @click="emit('close')">Done</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.game-panel {
  background: #1a1a2e;
  border: 2px solid #FFD700;
  border-radius: 12px;
  width: 95%;
  max-width: 400px;
  padding: 12px;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.game-header h2 { font-size: 16px; color: #FFD700; }
.close-btn { background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer; }

.tutorial {
  text-align: center;
  padding: 20px 10px;
  font-size: 14px;
  line-height: 2;
}

.start-btn {
  margin-top: 12px;
  background: #FFD700;
  color: #1a1a2e;
  border: none;
  border-radius: 8px;
  padding: 10px 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.game-area { position: relative; }

.hud {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  padding: 4px 8px;
  color: #FFD700;
  font-weight: bold;
}

.play-field {
  position: relative;
  margin: 0 auto;
  background: linear-gradient(180deg, #0a0a1e 0%, #1a1a3e 100%);
  border-radius: 8px;
  overflow: hidden;
}

.falling-item {
  position: absolute;
  font-size: 24px;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.player {
  position: absolute;
  bottom: 10px;
  font-size: 32px;
  transform: translateX(-50%);
}

.game-over {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: #FFD700;
}

.game-over h3 { font-size: 24px; margin-bottom: 8px; }
.game-over p { font-size: 16px; margin: 4px 0; }
</style>
```

- [ ] **Step 2: Verify it compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/MiniGameSnackRain.vue
git commit -m "feat: add Snack Rain mini-game with touch support"
```

---

## Task 18: Mini-Game — Echo

**Files:**
- Create: `src/components/MiniGameEcho.vue`

- [ ] **Step 1: Create MiniGameEcho.vue**

```vue
<!-- src/components/MiniGameEcho.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSound } from '@/composables/useSound'
import type { SoundName } from '@/types/game'

const emit = defineEmits<{
  complete: [rounds: number]
  close: []
}>()

const { playSound } = useSound()

const PANELS = [
  { id: 0, color: '#FF6B6B', activeColor: '#FF4444', tone: 'tone1' as SoundName },
  { id: 1, color: '#4D96FF', activeColor: '#2979FF', tone: 'tone2' as SoundName },
  { id: 2, color: '#6BCB77', activeColor: '#43A047', tone: 'tone3' as SoundName },
  { id: 3, color: '#FFD93D', activeColor: '#FFC107', tone: 'tone4' as SoundName },
]

const gameState = ref<'tutorial' | 'showing' | 'input' | 'done'>('tutorial')
const sequence = ref<number[]>([])
const playerInput = ref<number[]>([])
const activePanel = ref<number | null>(null)
const round = ref(0)
const isShowingSequence = ref(false)

function startGame() {
  sequence.value = []
  round.value = 0
  nextRound()
}

function nextRound() {
  round.value++
  playerInput.value = []
  // Add random panel to sequence
  sequence.value.push(Math.floor(Math.random() * 4))
  showSequence()
}

async function showSequence() {
  gameState.value = 'showing'
  isShowingSequence.value = true

  await sleep(500)

  for (const panelId of sequence.value) {
    activePanel.value = panelId
    playSound(PANELS[panelId].tone)
    await sleep(500)
    activePanel.value = null
    await sleep(200)
  }

  isShowingSequence.value = false
  gameState.value = 'input'
}

function handlePanelClick(panelId: number) {
  if (gameState.value !== 'input') return

  activePanel.value = panelId
  playSound(PANELS[panelId].tone)
  setTimeout(() => { activePanel.value = null }, 200)

  playerInput.value.push(panelId)

  // Check if wrong
  const idx = playerInput.value.length - 1
  if (playerInput.value[idx] !== sequence.value[idx]) {
    gameOver()
    return
  }

  // Check if sequence complete
  if (playerInput.value.length === sequence.value.length) {
    setTimeout(nextRound, 600)
  }
}

function gameOver() {
  gameState.value = 'done'
  playSound('miss')
  emit('complete', round.value - 1) // Completed rounds (not the failed one)
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

const coinsEarned = computed(() => {
  const r = round.value - 1
  let coins = r * 3
  if (r >= 5) coins += 5
  if (r >= 10) coins += 10
  if (r >= 15) coins += 15
  return coins
})
</script>

<template>
  <div class="overlay">
    <div class="game-panel">
      <div class="game-header">
        <h2>🔔 Echo</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <!-- Tutorial -->
      <div v-if="gameState === 'tutorial'" class="tutorial">
        <p>Watch the pattern, then repeat it!</p>
        <p>Each round adds one more step.</p>
        <p>Bonus coins at rounds 5, 10, and 15!</p>
        <button class="start-btn" @click="startGame">Start!</button>
      </div>

      <!-- Game -->
      <div v-else class="game-area">
        <div class="round-display">
          Round: {{ round }}
          <span v-if="gameState === 'showing'" class="watching">Watch...</span>
          <span v-else-if="gameState === 'input'" class="your-turn">Your turn! ({{ playerInput.length }}/{{ sequence.length }})</span>
        </div>

        <div class="panels">
          <button
            v-for="panel in PANELS"
            :key="panel.id"
            class="panel"
            :class="{ active: activePanel === panel.id }"
            :style="{
              backgroundColor: activePanel === panel.id ? panel.activeColor : panel.color,
              opacity: activePanel === panel.id ? 1 : 0.6,
            }"
            :disabled="gameState !== 'input'"
            @click="handlePanelClick(panel.id)"
          />
        </div>

        <!-- Game over -->
        <div v-if="gameState === 'done'" class="game-over-info">
          <h3>Game Over!</h3>
          <p>You reached round {{ round }}</p>
          <p>Completed {{ round - 1 }} rounds</p>
          <p>Coins earned: {{ coinsEarned }}</p>
          <button class="start-btn" @click="emit('close')">Done</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.game-panel {
  background: #1a1a2e;
  border: 2px solid #FFD700;
  border-radius: 12px;
  width: 95%;
  max-width: 400px;
  padding: 12px;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.game-header h2 { font-size: 16px; color: #FFD700; }
.close-btn { background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer; }

.tutorial {
  text-align: center;
  padding: 20px 10px;
  font-size: 14px;
  line-height: 2;
}

.start-btn {
  margin-top: 12px;
  background: #FFD700;
  color: #1a1a2e;
  border: none;
  border-radius: 8px;
  padding: 10px 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.round-display {
  text-align: center;
  font-size: 16px;
  color: #FFD700;
  padding: 8px;
  font-weight: bold;
}

.watching { color: #FF6B6B; margin-left: 8px; }
.your-turn { color: #6BCB77; margin-left: 8px; }

.panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 16px;
  max-width: 280px;
  margin: 0 auto;
}

.panel {
  aspect-ratio: 1;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.panel.active {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
}

.panel:disabled {
  cursor: not-allowed;
}

.game-over-info {
  text-align: center;
  padding: 16px;
  color: #FFD700;
}

.game-over-info h3 { font-size: 20px; margin-bottom: 8px; }
.game-over-info p { font-size: 14px; margin: 4px 0; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/MiniGameEcho.vue
git commit -m "feat: add Echo pattern memory mini-game"
```

---

## Task 19: Memorial Screen, Achievement Overlay & Tutorial

**Files:**
- Create: `src/components/MemorialScreen.vue`, `src/components/AchievementOverlay.vue`, `src/components/TutorialOverlay.vue`

- [ ] **Step 1: Create MemorialScreen.vue**

```vue
<!-- src/components/MemorialScreen.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { ACHIEVEMENTS } from '@/data/achievements'

const props = defineProps<{
  petName: string
  bornAt: number
  achievements: string[]
}>()

const emit = defineEmits<{
  restart: []
}>()

const lifespan = computed(() => {
  const ms = Date.now() - props.bornAt
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
})

const earnedAchievements = computed(() =>
  ACHIEVEMENTS.filter(a => props.achievements.includes(a.id))
)
</script>

<template>
  <div class="memorial">
    <div class="memorial-content">
      <div class="ghost">👻</div>
      <h2>In Memory of {{ petName }}</h2>
      <p class="lifespan">Lived for {{ lifespan }}</p>

      <div v-if="earnedAchievements.length > 0" class="achievements-earned">
        <h3>Achievements</h3>
        <div v-for="a in earnedAchievements" :key="a.id" class="achievement">
          🏆 {{ a.name }}
        </div>
      </div>

      <p class="farewell">May they rest in peace...</p>
      <button class="restart-btn" @click="emit('restart')">Start New Life</button>
    </div>
  </div>
</template>

<style scoped>
.memorial {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 100%);
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
}

.memorial-content {
  text-align: center;
  padding: 30px;
  animation: fadeIn 2s ease;
}

.ghost {
  font-size: 60px;
  animation: ghost-rise 3s ease-in-out infinite;
}

@keyframes ghost-rise {
  0%, 100% { transform: translateY(0); opacity: 0.7; }
  50% { transform: translateY(-20px); opacity: 1; }
}

h2 { color: #B19CD9; margin: 16px 0 8px; font-size: 20px; }
.lifespan { color: #888; font-size: 14px; margin-bottom: 16px; }

.achievements-earned {
  margin: 16px 0;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.achievements-earned h3 { color: #FFD700; font-size: 14px; margin-bottom: 8px; }
.achievement { font-size: 13px; color: #ccc; margin: 4px 0; }

.farewell { color: #666; font-style: italic; margin: 20px 0; font-size: 13px; }

.restart-btn {
  background: #FFD700;
  color: #1a1a2e;
  border: none;
  border-radius: 8px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>
```

- [ ] **Step 2: Create AchievementOverlay.vue**

```vue
<!-- src/components/AchievementOverlay.vue -->
<script setup lang="ts">
import { ACHIEVEMENTS } from '@/data/achievements'
import type { AdultForm } from '@/types/game'

defineProps<{
  earned: string[]
  discoveredForms: AdultForm[]
}>()

defineEmits<{ close: [] }>()
</script>

<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="ach-panel">
      <div class="ach-header">
        <h2>🏆 Achievements</h2>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="ach-list">
        <div
          v-for="ach in ACHIEVEMENTS"
          :key="ach.id"
          class="ach-item"
          :class="{ unlocked: earned.includes(ach.id) }"
        >
          <span class="ach-icon">{{ earned.includes(ach.id) ? '🏆' : '🔒' }}</span>
          <div>
            <div class="ach-name">{{ ach.name }}</div>
            <div class="ach-desc">{{ ach.description }}</div>
          </div>
        </div>
      </div>
      <div class="album">
        <h3>Form Album ({{ discoveredForms.length }}/6)</h3>
        <div class="form-grid">
          <span v-for="form in ['sunblob','dreamblob','megablob','grimblob','zenblob','glitchblob']" :key="form"
            class="form-slot" :class="{ discovered: discoveredForms.includes(form as AdultForm) }">
            {{ discoveredForms.includes(form as AdultForm) ? form : '???' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.7); z-index: 100; display: flex; align-items: center; justify-content: center; }
.ach-panel { background: #1a1a2e; border: 2px solid #333; border-radius: 12px; width: 90%; max-height: 80%; overflow-y: auto; padding: 16px; }
.ach-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.ach-header h2 { font-size: 18px; color: #FFD700; }
.close-btn { background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer; }
.ach-list { display: flex; flex-direction: column; gap: 8px; }
.ach-item { display: flex; gap: 8px; align-items: center; padding: 8px; background: rgba(255,255,255,0.03); border-radius: 6px; opacity: 0.4; }
.ach-item.unlocked { opacity: 1; background: rgba(255,215,0,0.08); }
.ach-icon { font-size: 20px; }
.ach-name { font-size: 13px; font-weight: bold; }
.ach-desc { font-size: 11px; color: #aaa; }
.album { margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); }
.album h3 { font-size: 14px; color: #FFD700; margin-bottom: 8px; }
.form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.form-slot { text-align: center; font-size: 11px; padding: 6px; background: rgba(255,255,255,0.03); border-radius: 4px; color: #555; text-transform: capitalize; }
.form-slot.discovered { color: #FFD700; background: rgba(255,215,0,0.1); }
</style>
```

- [ ] **Step 3: Create TutorialOverlay.vue**

```vue
<!-- src/components/TutorialOverlay.vue -->
<script setup lang="ts">
import { ref } from 'vue'

defineEmits<{ close: [] }>()

const step = ref(0)

const steps = [
  { title: 'Welcome!', text: 'This is your egg. It will hatch soon!', emoji: '🥚' },
  { title: 'Pet Needs', text: 'Keep hunger, happiness, energy, and hygiene high. If they drop too low, your pet gets sick!', emoji: '📊' },
  { title: 'Have Fun!', text: 'Feed, play, clean, and care for your pet. Watch it grow and evolve!', emoji: '❤️' },
]
</script>

<template>
  <div class="overlay">
    <div class="tutorial-panel">
      <div class="step-emoji">{{ steps[step].emoji }}</div>
      <h2>{{ steps[step].title }}</h2>
      <p>{{ steps[step].text }}</p>
      <div class="dots">
        <span v-for="(_, i) in steps" :key="i" class="dot" :class="{ active: i === step }"/>
      </div>
      <button v-if="step < steps.length - 1" class="next-btn" @click="step++">Next</button>
      <button v-else class="next-btn" @click="$emit('close')">Let's Go!</button>
    </div>
  </div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.8); z-index: 400; display: flex; align-items: center; justify-content: center; }
.tutorial-panel { background: #1a1a2e; border: 2px solid #FFD700; border-radius: 16px; padding: 30px; text-align: center; width: 85%; max-width: 320px; }
.step-emoji { font-size: 48px; margin-bottom: 12px; }
h2 { color: #FFD700; font-size: 20px; margin-bottom: 8px; }
p { color: #ccc; font-size: 14px; line-height: 1.5; margin-bottom: 16px; }
.dots { display: flex; justify-content: center; gap: 6px; margin-bottom: 16px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #333; }
.dot.active { background: #FFD700; }
.next-btn { background: #FFD700; color: #1a1a2e; border: none; border-radius: 8px; padding: 10px 30px; font-size: 16px; font-weight: bold; cursor: pointer; }
</style>
```

- [ ] **Step 4: Commit**

```bash
git add src/components/MemorialScreen.vue src/components/AchievementOverlay.vue src/components/TutorialOverlay.vue
git commit -m "feat: add memorial, achievement, and tutorial overlay components"
```

---

## Task 20: App.vue — Full Integration

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: Write the complete App.vue wiring everything together**

```vue
<!-- src/App.vue -->
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useGameStore } from './stores/game'
import { useGameLoop } from './composables/useGameLoop'
import { useSave } from './composables/useSave'
import { useShop } from './composables/useShop'
import { LifeStage, ItemCategory } from './types/game'
import { SHOP_ITEMS } from './data/shopItems'

import TopBar from './components/TopBar.vue'
import PetDisplay from './components/PetDisplay.vue'
import ActionBar from './components/ActionBar.vue'
import ShopOverlay from './components/ShopOverlay.vue'
import InventoryOverlay from './components/InventoryOverlay.vue'
import MiniGameSnackRain from './components/MiniGameSnackRain.vue'
import MiniGameEcho from './components/MiniGameEcho.vue'
import AchievementOverlay from './components/AchievementOverlay.vue'
import MemorialScreen from './components/MemorialScreen.vue'
import TutorialOverlay from './components/TutorialOverlay.vue'

const store = useGameStore()
const gameLoop = useGameLoop()
const saveSystem = useSave()
const shop = useShop()

// UI state
const showShop = ref(false)
const showInventory = ref(false)
const showAchievements = ref(false)
const showMiniGameSelect = ref(false)
const activeMiniGame = ref<'snackRain' | 'echo' | null>(null)
const showNameInput = ref(false)
const petNameInput = ref('')
const showTutorial = ref(false)

// Mini-game eligibility
const canPlayMiniGame = computed(() => {
  return store.gameStarted
    && store.isAlive
    && store.game.stage !== LifeStage.Egg
    && !store.game.isSleeping
    && !store.game.isSick
    && store.game.stats.energy >= 10
})

// Initialize
onMounted(() => {
  const loaded = saveSystem.load()
  if (loaded) {
    saveSystem.applyOfflineTime()
    // Check if pet died while offline
    if (store.game.stats.health <= 0) {
      store.isAlive = false
      return
    }
    gameLoop.start()
  } else {
    // Check for persistent state
    const persistent = saveSystem.loadPersistentOnly()
    if (persistent) {
      store.persistent = persistent
    }
    showNameInput.value = true
  }
})

function startNewGame() {
  if (!petNameInput.value.trim()) return
  store.startNewGame(petNameInput.value.trim())
  showNameInput.value = false
  if (!store.game.tutorialSeen) {
    showTutorial.value = true
  }
  gameLoop.start()
}

function handleTutorialClose() {
  showTutorial.value = false
  store.game.tutorialSeen = true
}

function handleRestart() {
  store.isAlive = true
  petNameInput.value = ''
  showNameInput.value = true
}

// Actions
function handleFeed() {
  // Try to use food from inventory, or use a default small feed
  const foodItem = store.game.inventory.find(s => {
    const item = SHOP_ITEMS.find(i => i.id === s.itemId)
    return item?.category === ItemCategory.Food
  })
  if (foodItem) {
    shop.useItem(foodItem.itemId)
    gameLoop.sound.playSound('feed')
  } else {
    // Small default feed (foraging)
    gameLoop.stats.feed(10)
    gameLoop.sound.playSound('feed')
  }
}

function handlePlay() {
  const toyItem = store.game.inventory.find(s => {
    const item = SHOP_ITEMS.find(i => i.id === s.itemId)
    return item?.category === ItemCategory.Toy
  })
  if (toyItem) {
    const used = shop.useItem(toyItem.itemId)
    if (used) {
      gameLoop.sound.playSound('play')
      return
    }
  }
  // Default small play
  gameLoop.stats.play(10)
  gameLoop.sound.playSound('play')
}

function handleClean() {
  gameLoop.stats.clean()
  gameLoop.sound.playSound('clean')
}

function handleSleep() {
  gameLoop.stats.toggleSleep()
  gameLoop.sound.playSound('sleep')
}

function handleCleanPoop() {
  handleClean()
}

// Shop
function handleBuy(itemId: string) {
  const success = shop.buyItem(itemId)
  if (success) {
    gameLoop.sound.playSound('catch')
  }
}

function handleUseItem(itemId: string) {
  const item = SHOP_ITEMS.find(i => i.id === itemId)
  if (!item) return
  const success = shop.useItem(itemId)
  if (success) {
    if (item.category === ItemCategory.Food) gameLoop.sound.playSound('feed')
    else if (item.category === ItemCategory.Toy) gameLoop.sound.playSound('play')
    else if (item.category === ItemCategory.Medicine) gameLoop.sound.playSound('clean')
    else if (item.category === ItemCategory.Hygiene) gameLoop.sound.playSound('clean')
  }
}

function handleToggleCosmetic(cosmeticId: string) {
  shop.toggleCosmetic(cosmeticId)
}

// Mini-games
function handleMiniGameSelect() {
  showMiniGameSelect.value = true
}

function startMiniGame(game: 'snackRain' | 'echo') {
  showMiniGameSelect.value = false
  store.game.stats.energy -= 5
  activeMiniGame.value = game
}

function handleSnackRainComplete(score: number) {
  const coins = Math.floor(score / 5)
  store.game.coins += coins
  if (score > store.game.highScores.snackRain) {
    store.game.highScores.snackRain = score
  }
  activeMiniGame.value = null
}

function handleEchoComplete(rounds: number) {
  let coins = rounds * 3
  if (rounds >= 5) coins += 5
  if (rounds >= 10) coins += 10
  if (rounds >= 15) coins += 15
  store.game.coins += coins
  if (rounds > store.game.highScores.echo) {
    store.game.highScores.echo = rounds
  }
  activeMiniGame.value = null
}
</script>

<template>
  <div id="game">
    <!-- Name input screen -->
    <div v-if="showNameInput" class="name-screen">
      <div class="name-content">
        <h1>🥚 Tamagotchi</h1>
        <p>Name your new pet:</p>
        <input
          v-model="petNameInput"
          class="name-input"
          placeholder="Enter name..."
          maxlength="16"
          @keyup.enter="startNewGame"
        />
        <button class="start-btn" :disabled="!petNameInput.trim()" @click="startNewGame">
          Hatch!
        </button>
      </div>
    </div>

    <!-- Memorial Screen -->
    <MemorialScreen
      v-else-if="!store.isAlive"
      :pet-name="store.game.petName"
      :born-at="store.game.bornAt"
      :achievements="store.game.achievements"
      @restart="handleRestart"
    />

    <!-- Main Game -->
    <template v-else-if="store.gameStarted">
      <TopBar
        :stats="store.game.stats"
        :coins="store.game.coins"
        :muted="gameLoop.sound.muted.value"
        :pet-name="store.game.petName"
        @toggle-mute="gameLoop.sound.toggleMute"
        @show-achievements="showAchievements = true"
      />

      <PetDisplay
        :stage="store.game.stage"
        :teen-form="store.game.teenForm"
        :adult-form="store.game.adultForm"
        :mood="gameLoop.stats.mood.value"
        :is-sleeping="store.game.isSleeping"
        :is-sick="store.game.isSick"
        :poop-count="store.game.poopCount"
        :equipped-cosmetics="store.game.equippedCosmetics"
        :night-progress="gameLoop.dayNight.nightProgress.value"
        @clean-poop="handleCleanPoop"
      />

      <ActionBar
        :stage="store.game.stage"
        :is-sleeping="store.game.isSleeping"
        :is-sick="store.game.isSick"
        :can-play-mini-game="canPlayMiniGame"
        @feed="handleFeed"
        @play="handlePlay"
        @clean="handleClean"
        @sleep="handleSleep"
        @shop="showShop = true"
        @mini-game="handleMiniGameSelect"
      />

      <!-- Overlays -->
      <ShopOverlay
        v-if="showShop"
        :coins="store.game.coins"
        @buy="handleBuy"
        @close="showShop = false"
        @show-inventory="showShop = false; showInventory = true"
      />

      <InventoryOverlay
        v-if="showInventory"
        :inventory="store.game.inventory"
        :equipped-cosmetics="store.game.equippedCosmetics"
        @use-item="handleUseItem"
        @toggle-cosmetic="handleToggleCosmetic"
        @close="showInventory = false"
      />

      <AchievementOverlay
        v-if="showAchievements"
        :earned="store.game.achievements"
        :discovered-forms="store.persistent.discoveredForms"
        @close="showAchievements = false"
      />

      <!-- Mini-game select -->
      <div v-if="showMiniGameSelect" class="overlay" @click.self="showMiniGameSelect = false">
        <div class="mini-select-panel">
          <h2>Choose a Game</h2>
          <button class="game-option" @click="startMiniGame('snackRain')">
            🌧️ Snack Rain
            <span class="game-desc">Catch falling food!</span>
          </button>
          <button class="game-option" @click="startMiniGame('echo')">
            🔔 Echo
            <span class="game-desc">Repeat the pattern!</span>
          </button>
          <button class="cancel-btn" @click="showMiniGameSelect = false">Cancel</button>
        </div>
      </div>

      <MiniGameSnackRain
        v-if="activeMiniGame === 'snackRain'"
        @complete="handleSnackRainComplete"
        @close="activeMiniGame = null"
      />

      <MiniGameEcho
        v-if="activeMiniGame === 'echo'"
        @complete="handleEchoComplete"
        @close="activeMiniGame = null"
      />

      <TutorialOverlay
        v-if="showTutorial"
        @close="handleTutorialClose"
      />
    </template>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Courier New', monospace;
  background: #0a0a1a;
  color: #eee;
  min-height: 100vh;
  display: flex;
  justify-content: center;
}

#game {
  width: 100%;
  max-width: 420px;
  min-height: 100vh;
  background: #16213e;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>

<style scoped>
.name-screen {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.name-content {
  text-align: center;
  padding: 30px;
}

.name-content h1 {
  font-size: 28px;
  color: #FFD700;
  margin-bottom: 16px;
}

.name-content p {
  color: #aaa;
  margin-bottom: 12px;
  font-size: 14px;
}

.name-input {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 18px;
  color: #eee;
  font-family: 'Courier New', monospace;
  width: 100%;
  max-width: 250px;
  text-align: center;
  outline: none;
}

.name-input:focus {
  border-color: #FFD700;
}

.start-btn {
  display: block;
  margin: 16px auto 0;
  background: #FFD700;
  color: #1a1a2e;
  border: none;
  border-radius: 8px;
  padding: 12px 30px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  font-family: 'Courier New', monospace;
}

.start-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-select-panel {
  background: #1a1a2e;
  border: 2px solid #FFD700;
  border-radius: 12px;
  padding: 20px;
  width: 85%;
  max-width: 300px;
  text-align: center;
}

.mini-select-panel h2 {
  color: #FFD700;
  font-size: 18px;
  margin-bottom: 16px;
}

.game-option {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 8px;
  color: #eee;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  font-family: 'Courier New', monospace;
}

.game-option:hover {
  background: rgba(255, 215, 0, 0.1);
  border-color: #FFD700;
}

.game-desc {
  font-size: 11px;
  color: #aaa;
  font-weight: normal;
  margin-top: 4px;
}

.cancel-btn {
  background: none;
  border: none;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  margin-top: 8px;
  font-family: 'Courier New', monospace;
}
</style>
```

- [ ] **Step 2: Verify the app compiles**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Run the dev server and verify visually**

```bash
vp dev
```

Open browser. Verify:
- Name input screen appears
- Enter a name, click "Hatch!" — tutorial overlay shows
- After tutorial, egg appears with wobble animation
- Top bar shows stats, clock, coins
- Action buttons are disabled during egg stage
- After 5 minutes (or adjust `STAGE_DURATIONS.egg` to 0.1 for testing), egg hatches

- [ ] **Step 4: Commit**

```bash
git add src/App.vue
git commit -m "feat: integrate all components in App.vue — game is playable"
```

---

## Task 21: Responsive Design & Mobile Polish

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: Add responsive styles to App.vue**

Add this to the global `<style>` block in `App.vue`:

```css
@media (max-width: 420px) {
  #game {
    max-width: 100%;
  }
}

@media (min-height: 700px) {
  .pet-display {
    height: 360px;
  }
}

@media (max-height: 600px) {
  .pet-display {
    height: 250px;
  }
}

/* Prevent text selection on buttons during gameplay */
button {
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

/* Prevent pull-to-refresh on mobile */
html {
  overscroll-behavior: none;
}
```

- [ ] **Step 2: Add viewport meta in index.html**

Ensure `index.html` has:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

- [ ] **Step 3: Verify on mobile viewport**

Open dev tools, toggle device toolbar, test on iPhone and Android viewports. Verify:
- Layout fits without horizontal scroll
- Action buttons are tappable
- Mini-games work with touch
- Overlays are scrollable

- [ ] **Step 4: Commit**

```bash
git add src/App.vue index.html
git commit -m "feat: add responsive design and mobile touch support"
```

---

## Task 22: End-to-End Verification & Final Polish

**Files:**
- Modify: various, based on bugs found

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```

Expected: All tests PASS.

- [ ] **Step 2: Full manual playtest**

Test each mechanic:

1. Start new game — name input, tutorial, egg appears
2. Wait for egg to hatch (5 min or temporarily set to 10 seconds)
3. Verify stats decay visually in the bars
4. Feed pet — hunger bar increases
5. Play with pet — happiness increases, energy decreases
6. Clean — poop removed, hygiene increases
7. Sleep/wake — energy recovers during sleep, happiness cost on wake
8. Buy items from shop — coins decrease, item appears in inventory
9. Use items from inventory — stat effect applies, consumable removed
10. Play Snack Rain — score, coins awarded
11. Play Echo — rounds tracked, coins awarded
12. Check achievements list — unlocked achievements visible
13. Buy and equip a cosmetic — shows on pet
14. Close browser, reopen — save loaded, offline decay applied
15. Let pet die (set health low) — memorial screen shows, restart works
16. Verify day/night background changes (change system clock or wait)

- [ ] **Step 3: Fix any bugs found during playtest**

Address issues as they come up. Common things to check:
- Stats don't go below 0 or above 100
- Evolution transitions fire correctly
- Save/load preserves all state
- Poop spawns on schedule
- Sickness triggers when conditions met
- Cosmetics render at correct positions per form

- [ ] **Step 4: Run type check one final time**

```bash
npx vue-tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: final polish and bug fixes after playtest"
```

---

## Summary

**22 tasks** covering:
- Project scaffolding (Task 1)
- Type system and data definitions (Tasks 2-3)
- Pinia store (Task 4)
- Game logic composables with tests (Tasks 5-12)
- All visual components (Tasks 13-19)
- Full integration (Task 20)
- Mobile responsive (Task 21)
- End-to-end verification (Task 22)

**Test coverage:** 5 composable test suites (usePetStats, useEvolution, useShop, useAchievements, useSave) covering core game logic.

**Commit cadence:** One commit per task = 22 commits with clear history.
