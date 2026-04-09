<!-- src/components/TopBar.vue -->
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { PetStats } from '@/types/game'

const props = defineProps<{
  stats: PetStats
  coins: number
  muted: boolean
  petName: string
  isSick: boolean
}>()

const emit = defineEmits<{
  toggleMute: []
  showAchievements: []
}>()

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const clock = ref(formatTime())
let clockInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  clockInterval = setInterval(() => { clock.value = formatTime() }, 10000)
})

onUnmounted(() => {
  if (clockInterval) clearInterval(clockInterval)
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
      <span v-if="isSick" class="sick-badge">🤒 SICK</span>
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
  padding: 12px 20px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

.top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 15px;
}

.pet-name {
  font-weight: bold;
  color: #FFD700;
}

.sick-badge {
  font-size: 11px;
  color: #FF4D6D;
  font-weight: bold;
  animation: sick-pulse 1s ease-in-out infinite;
}

@keyframes sick-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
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
  font-size: 14px;
  width: 24px;
  text-align: center;
}

.bar-bg {
  flex: 1;
  height: 14px;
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
  font-size: 13px;
  width: 28px;
  text-align: right;
  color: #ccc;
}

@keyframes pulse-bar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
