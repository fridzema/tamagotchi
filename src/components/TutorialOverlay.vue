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
