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
          <span
            v-for="form in ['sunblob','dreamblob','megablob','grimblob','zenblob','glitchblob']"
            :key="form"
            class="form-slot"
            :class="{ discovered: discoveredForms.includes(form as AdultForm) }"
          >
            {{ discoveredForms.includes(form as AdultForm) ? form : '???' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.7); z-index: 100; display: flex; align-items: center; justify-content: center; }
.ach-panel { background: #1a1a2e; border: 2px solid #333; border-radius: 12px; width: 90%; max-width: 600px; max-height: 80%; overflow-y: auto; padding: 16px; }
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
