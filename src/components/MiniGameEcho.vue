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
  max-width: 500px;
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
  max-width: 360px;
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
