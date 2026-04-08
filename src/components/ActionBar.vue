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
