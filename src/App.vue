<!-- src/App.vue -->
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useGameStore } from './stores/game'
import { useGameLoop } from './composables/useGameLoop'
import { useSave } from './composables/useSave'
import { useShop } from './composables/useShop'
import { LifeStage, ItemCategory } from './types/game'
import { SHOP_ITEMS } from './data/shopItems'
import { COSMETIC_IDS } from './data/achievements'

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
const showOfflineSummary = ref(false)
const offlineSummaryText = ref('')

// Action feedback toast
const toastMessage = ref('')
const toastVisible = ref(false)
let toastTimeout: ReturnType<typeof setTimeout> | null = null

function showToast(msg: string) {
  toastMessage.value = msg
  toastVisible.value = true
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => { toastVisible.value = false }, 1500)
}

// Evolution announcement
const showEvolution = ref(false)
const evolutionText = ref('')

const STAGE_NAMES: Record<string, string> = {
  baby: 'Baby', child: 'Child', teen: 'Teen', adult: 'Adult',
}

const FORM_NAMES: Record<string, string> = {
  teenA: 'Spark Form', teenB: 'Guard Form', teenC: 'Mystic Form',
  sunblob: 'Sunblob', dreamblob: 'Dreamblob', megablob: 'Megablob',
  grimblob: 'Grimblob', zenblob: 'Zenblob', glitchblob: 'Glitchblob',
}

watch(() => gameLoop.lastEvolution.value, (evo) => {
  if (!evo) return
  const stageName = STAGE_NAMES[evo.stage] || evo.stage
  const formName = evo.form ? FORM_NAMES[evo.form] : null
  evolutionText.value = formName
    ? `Evolved to ${stageName} — ${formName}!`
    : `Evolved to ${stageName}!`
  showEvolution.value = true
  setTimeout(() => { showEvolution.value = false }, 4000)
  gameLoop.lastEvolution.value = null
})

// Sickness alert
watch(() => gameLoop.lastSicknessAlert.value, (alert) => {
  if (!alert) return
  showToast('Your pet is sick! Buy medicine!')
  gameLoop.lastSicknessAlert.value = false
})

// Achievement unlock notification
watch(() => gameLoop.achievements.lastUnlocked.value, (name) => {
  if (!name) return
  showToast(`🏆 Achievement: ${name}!`)
  gameLoop.achievements.lastUnlocked.value = null
})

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
    const summary = saveSystem.applyOfflineTime()
    // Check if pet died while offline
    if (store.game.stats.health <= 0) {
      store.isAlive = false
      return
    }
    gameLoop.start()
    // Show offline summary for significant absences
    if (summary) {
      const mins = Math.floor(summary.elapsedMinutes)
      const timeStr = mins >= 60
        ? `${Math.floor(mins / 60)}h ${mins % 60}m`
        : `${mins}m`
      let text = `You were away for ${timeStr}.`
      if (summary.poopsAdded > 0) text += ` 💩 x${summary.poopsAdded} appeared.`
      if (summary.stageChanged) text += ` Your pet evolved!`
      offlineSummaryText.value = text
      showOfflineSummary.value = true
      setTimeout(() => { showOfflineSummary.value = false }, 5000)
    }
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
    const used = shop.useItem(foodItem.itemId)
    if (used) {
      const name = SHOP_ITEMS.find(i => i.id === foodItem.itemId)?.name
      showToast(`Fed ${name}!`)
      gameLoop.sound.playSound('feed')
      return
    }
  }
  // Small default feed (foraging)
  gameLoop.stats.feed(10)
  showToast('Foraged a snack!')
  gameLoop.sound.playSound('feed')
}

function handlePlay() {
  const toyItem = store.game.inventory.find(s => {
    const item = SHOP_ITEMS.find(i => i.id === s.itemId)
    return item?.category === ItemCategory.Toy
  })
  if (toyItem) {
    const used = shop.useItem(toyItem.itemId)
    if (used) {
      const name = SHOP_ITEMS.find(i => i.id === toyItem.itemId)?.name
      showToast(`Played with ${name}!`)
      gameLoop.sound.playSound('play')
      return
    }
  }
  // Default small play
  gameLoop.stats.play(10)
  showToast('Played a bit!')
  gameLoop.sound.playSound('play')
}

function handleClean() {
  const hadPoop = store.game.poopCount > 0
  gameLoop.stats.clean()
  showToast(hadPoop ? 'Cleaned up!' : 'Scrubbed clean!')
  gameLoop.sound.playSound('clean')
}

function handleSleep() {
  const wasSleeping = store.game.isSleeping
  gameLoop.stats.toggleSleep()
  showToast(wasSleeping ? 'Woke up!' : 'Going to sleep...')
  gameLoop.sound.playSound('sleep')
}

function handleCleanPoop() {
  handleClean()
}

// Shop
function handleBuy(itemId: string) {
  const item = SHOP_ITEMS.find(i => i.id === itemId)
  if (!item) return

  const success = shop.buyItem(itemId)
  if (success) {
    showToast(`Bought ${item.name}!`)
    gameLoop.sound.playSound('catch')
  } else if (store.game.coins < item.price) {
    showToast('Not enough coins!')
  } else if (item.category === ItemCategory.Cosmetic && store.game.inventory.some(s => s.itemId === itemId)) {
    showToast('Already owned!')
  } else {
    showToast('Inventory full!')
  }
}

function handleUseItem(itemId: string) {
  const item = SHOP_ITEMS.find(i => i.id === itemId)
  if (!item) return
  const wasSick = store.game.isSick
  const success = shop.useItem(itemId)
  if (success) {
    if (item.category === ItemCategory.Food) {
      showToast(`Used ${item.name}!`)
      gameLoop.sound.playSound('feed')
    } else if (item.category === ItemCategory.Toy) {
      showToast(`Played with ${item.name}!`)
      gameLoop.sound.playSound('play')
    } else if (item.category === ItemCategory.Medicine) {
      showToast(wasSick ? `Cured! Used ${item.name}` : `Used ${item.name}!`)
      gameLoop.sound.playSound('clean')
    } else if (item.category === ItemCategory.Hygiene) {
      showToast(`Used ${item.name}!`)
      gameLoop.sound.playSound('clean')
    }
  } else {
    showToast('On cooldown!')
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
  store.game.stats.energy = Math.max(0, store.game.stats.energy - 5)
  activeMiniGame.value = game
}

function handleSnackRainComplete(score: number) {
  const coins = Math.floor(score / 5)
  store.game.coins += coins
  if (score > store.game.highScores.snackRain) {
    store.game.highScores.snackRain = score
  }
  // Don't destroy component — let player see the game over screen and click Done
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
  // Don't destroy component — let player see the game over screen and click Done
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
        :is-sick="store.game.isSick"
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

      <!-- Action feedback toast -->
      <Transition name="toast">
        <div v-if="toastVisible" class="action-toast">{{ toastMessage }}</div>
      </Transition>

      <!-- Evolution announcement -->
      <Transition name="evolve">
        <div v-if="showEvolution" class="evolution-banner">
          <span class="evo-sparkle">✨</span>
          {{ evolutionText }}
          <span class="evo-sparkle">✨</span>
        </div>
      </Transition>

      <!-- Offline summary -->
      <Transition name="toast">
        <div v-if="showOfflineSummary" class="offline-summary" @click="showOfflineSummary = false">
          {{ offlineSummaryText }}
        </div>
      </Transition>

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
        :owned-cosmetics="store.game.inventory.filter(s => COSMETIC_IDS.includes(s.itemId)).map(s => s.itemId)"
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
          <p class="energy-cost">⚡ Costs 5 energy (you have {{ Math.round(store.game.stats.energy) }})</p>
          <button class="game-option" @click="startMiniGame('snackRain')">
            🌧️ Snack Rain
            <span class="game-desc">Catch falling food!</span>
            <span v-if="store.game.highScores.snackRain > 0" class="game-desc">Best: {{ store.game.highScores.snackRain }} pts</span>
          </button>
          <button class="game-option" @click="startMiniGame('echo')">
            🔔 Echo
            <span class="game-desc">Repeat the pattern!</span>
            <span v-if="store.game.highScores.echo > 0" class="game-desc">Best: round {{ store.game.highScores.echo }}</span>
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
  max-width: 800px;
  min-height: 100vh;
  background: #16213e;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

@media (max-width: 500px) {
  #game {
    max-width: 100%;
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
  font-size: 36px;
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
  padding: 12px 20px;
  font-size: 22px;
  color: #eee;
  font-family: 'Courier New', monospace;
  width: 100%;
  max-width: 320px;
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
  margin-bottom: 4px;
}

.energy-cost {
  color: #6BCB77;
  font-size: 12px;
  margin-bottom: 12px;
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

.action-toast {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.75);
  color: #FFD700;
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
  pointer-events: none;
  z-index: 50;
  white-space: nowrap;
}

.toast-enter-active { transition: all 0.2s ease; }
.toast-leave-active { transition: all 0.4s ease; }
.toast-enter-from { opacity: 0; transform: translate(-50%, -40%); }
.toast-leave-to { opacity: 0; transform: translate(-50%, -60%); }

.evolution-banner {
  position: absolute;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.9), rgba(255, 140, 0, 0.9));
  color: #1a1a2e;
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  z-index: 60;
  white-space: nowrap;
  text-align: center;
  box-shadow: 0 0 30px rgba(255, 215, 0, 0.5);
  pointer-events: none;
}

.evo-sparkle {
  font-size: 18px;
}

.evolve-enter-active { transition: all 0.4s ease; }
.evolve-leave-active { transition: all 0.8s ease; }
.evolve-enter-from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
.evolve-leave-to { opacity: 0; transform: translate(-50%, -60%) scale(1.1); }

.offline-summary {
  position: absolute;
  top: 35%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(22, 33, 62, 0.92);
  border: 1px solid rgba(255, 215, 0, 0.3);
  color: #ccc;
  padding: 12px 20px;
  border-radius: 10px;
  font-size: 13px;
  z-index: 55;
  text-align: center;
  max-width: 85%;
  line-height: 1.5;
  cursor: pointer;
}
</style>
