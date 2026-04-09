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

// Pre-computed sun ray positions to avoid Math in template
const sunRays = computed(() =>
  Array.from({ length: 8 }, (_, i) => ({
    i: i + 1,
    x2: 60 + 45 * Math.cos(i * Math.PI / 4),
    y2: 60 + 45 * Math.sin(i * Math.PI / 4),
  }))
)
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
          <line v-for="ray in sunRays" :key="ray.i"
            :x1="60" :y1="60"
            :x2="ray.x2" :y2="ray.y2"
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
  width: 280px;
  height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sprite {
  width: 260px;
  height: 260px;
}

@media (max-width: 600px) {
  .pet-sprite {
    width: 180px;
    height: 180px;
  }
  .sprite {
    width: 160px;
    height: 160px;
  }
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
