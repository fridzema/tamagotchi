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
