<!-- src/components/InventoryOverlay.vue -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { SHOP_ITEMS, TOY_COOLDOWN_MS } from '@/data/shopItems'
import { ItemCategory, type InventorySlot } from '@/types/game'

defineProps<{
  inventory: InventorySlot[]
  equippedCosmetics: string[]
}>()

const emit = defineEmits<{
  useItem: [itemId: string]
  toggleCosmetic: [cosmeticId: string]
  close: []
}>()

// Reactive tick to force cooldown re-evaluation every second
const now = ref(Date.now())
let tickInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  tickInterval = setInterval(() => { now.value = Date.now() }, 1000)
})

onUnmounted(() => {
  if (tickInterval) clearInterval(tickInterval)
})

function getItemDef(itemId: string) {
  return SHOP_ITEMS.find(i => i.id === itemId)
}

function isOnCooldown(slot: InventorySlot): boolean {
  const item = getItemDef(slot.itemId)
  if (item?.category !== ItemCategory.Toy) return false
  if (!slot.lastUsedAt) return false
  return now.value - slot.lastUsedAt < TOY_COOLDOWN_MS
}

function cooldownRemaining(slot: InventorySlot): string {
  if (!slot.lastUsedAt) return ''
  const remaining = TOY_COOLDOWN_MS - (now.value - slot.lastUsedAt)
  if (remaining <= 0) return ''
  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="inv-panel">
      <div class="inv-header">
        <h2>Inventory</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>

      <div v-if="inventory.length === 0" class="empty">
        Your inventory is empty. Visit the shop!
      </div>

      <div class="inv-grid">
        <div
          v-for="slot in inventory"
          :key="slot.itemId"
          class="inv-slot"
          :class="{ cosmetic: getItemDef(slot.itemId)?.category === 'cosmetic' }"
        >
          <div class="slot-name">{{ getItemDef(slot.itemId)?.name }}</div>
          <div class="slot-qty" v-if="getItemDef(slot.itemId)?.category !== 'cosmetic'">
            x{{ slot.quantity }}
          </div>
          <div class="slot-cooldown" v-if="isOnCooldown(slot)">
            ⏱ {{ cooldownRemaining(slot) }}
          </div>
          <button
            v-if="getItemDef(slot.itemId)?.category === 'cosmetic'"
            class="use-btn"
            :class="{ equipped: equippedCosmetics.includes(slot.itemId) }"
            @click="emit('toggleCosmetic', slot.itemId)"
          >
            {{ equippedCosmetics.includes(slot.itemId) ? 'Unequip' : 'Equip' }}
          </button>
          <button
            v-else
            class="use-btn"
            :disabled="isOnCooldown(slot)"
            @click="emit('useItem', slot.itemId)"
          >
            Use
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inv-panel {
  background: #1a1a2e;
  border: 2px solid #333;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 70%;
  overflow-y: auto;
  padding: 16px;
}

.inv-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.inv-header h2 {
  font-size: 18px;
  color: #FFD700;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 18px;
  cursor: pointer;
}

.empty {
  color: #666;
  text-align: center;
  padding: 20px;
  font-size: 14px;
}

.inv-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.inv-slot {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px;
  text-align: center;
  font-size: 12px;
}

.slot-name {
  font-weight: bold;
  margin-bottom: 4px;
  font-size: 11px;
}

.slot-qty {
  color: #aaa;
  font-size: 11px;
  margin-bottom: 4px;
}

.slot-cooldown {
  color: #FF6B6B;
  font-size: 10px;
  margin-bottom: 4px;
}

.use-btn {
  background: rgba(100, 200, 100, 0.2);
  border: 1px solid rgba(100, 200, 100, 0.4);
  border-radius: 4px;
  color: #6BCB77;
  padding: 3px 8px;
  font-size: 11px;
  cursor: pointer;
}

.use-btn.equipped {
  background: rgba(255, 215, 0, 0.2);
  border-color: #FFD700;
  color: #FFD700;
}

.use-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
