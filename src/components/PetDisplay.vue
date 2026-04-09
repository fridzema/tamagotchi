<!-- src/components/PetDisplay.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import PetSprite from './PetSprite.vue'
import { LifeStage, type TeenForm, type AdultForm, type Mood } from '@/types/game'

const props = defineProps<{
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

const STAGE_LABELS: Record<string, string> = {
  egg: 'Egg', baby: 'Baby', child: 'Child', teen: 'Teen', adult: 'Adult',
}

const FORM_LABELS: Record<string, string> = {
  teenA: 'Spark', teenB: 'Guard', teenC: 'Mystic',
  sunblob: 'Sunblob', dreamblob: 'Dreamblob', megablob: 'Megablob',
  grimblob: 'Grimblob', zenblob: 'Zenblob', glitchblob: 'Glitchblob',
}

const stageLabel = computed(() => {
  const base = STAGE_LABELS[props.stage] || props.stage
  const form = props.adultForm
    ? FORM_LABELS[props.adultForm]
    : props.teenForm
      ? FORM_LABELS[props.teenForm]
      : null
  return form ? `${base} · ${form}` : base
})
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

    <!-- Stage label -->
    <div class="stage-label">{{ stageLabel }}</div>

    <!-- Mood text -->
    <div class="mood-label" v-if="stage !== 'egg'">
      {{ mood }}
    </div>
  </div>
</template>

<style scoped>
.pet-display {
  position: relative;
  flex: 1;
  min-height: 250px;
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
  height: 60px;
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
  font-size: 28px;
  animation: poop-wiggle 2s ease-in-out infinite;
}

@keyframes poop-wiggle {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}

.stage-label {
  position: absolute;
  bottom: 55px;
  left: 16px;
  font-size: 14px;
  color: rgba(255, 215, 0, 0.6);
  font-weight: bold;
}

.mood-label {
  position: absolute;
  bottom: 55px;
  right: 16px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: capitalize;
  font-style: italic;
}
</style>
