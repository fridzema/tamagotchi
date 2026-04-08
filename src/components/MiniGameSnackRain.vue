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
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd'].includes(e.key)) {
    e.preventDefault()
  }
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
