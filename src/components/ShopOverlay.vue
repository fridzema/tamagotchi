<!-- src/components/ShopOverlay.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { SHOP_ITEMS } from '@/data/shopItems'
import { ItemCategory } from '@/types/game'

const props = defineProps<{
  coins: number
  ownedCosmetics: string[]
}>()

const emit = defineEmits<{
  buy: [itemId: string]
  close: []
  showInventory: []
}>()

const selectedCategory = ref<ItemCategory>(ItemCategory.Food)

const categories = [
  { value: ItemCategory.Food, label: '🍖 Food' },
  { value: ItemCategory.Toy, label: '🎾 Toys' },
  { value: ItemCategory.Medicine, label: '💊 Medicine' },
  { value: ItemCategory.Hygiene, label: '🫧 Hygiene' },
  { value: ItemCategory.Cosmetic, label: '👑 Cosmetics' },
]

const filteredItems = computed(() =>
  SHOP_ITEMS.filter(item => item.category === selectedCategory.value)
)
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="shop-panel">
      <div class="shop-header">
        <h2>Shop</h2>
        <div class="header-actions">
          <button class="inv-btn" @click="emit('showInventory')">📦 Inventory</button>
          <span class="shop-coins">🪙 {{ coins }}</span>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>
      </div>

      <div class="category-tabs">
        <button
          v-for="cat in categories"
          :key="cat.value"
          class="tab"
          :class="{ active: selectedCategory === cat.value }"
          @click="selectedCategory = cat.value"
        >{{ cat.label }}</button>
      </div>

      <div class="items-grid">
        <div
          v-for="item in filteredItems"
          :key="item.id"
          class="item-card"
          :class="{ unaffordable: coins < item.price && !ownedCosmetics.includes(item.id) }"
        >
          <div class="item-name">{{ item.name }}</div>
          <div class="item-desc">{{ item.description }}</div>
          <button
            v-if="ownedCosmetics.includes(item.id)"
            class="buy-btn owned"
            disabled
          >
            Owned
          </button>
          <button
            v-else
            class="buy-btn"
            :disabled="coins < item.price"
            @click="emit('buy', item.id)"
          >
            🪙 {{ item.price }}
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

.shop-panel {
  background: #1a1a2e;
  border: 2px solid #333;
  border-radius: 12px;
  width: 90%;
  max-width: 700px;
  max-height: 80%;
  overflow-y: auto;
  padding: 16px;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.shop-header h2 {
  font-size: 18px;
  color: #FFD700;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inv-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #eee;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
}

.shop-coins {
  color: #FFD700;
  font-weight: bold;
  font-size: 14px;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 18px;
  cursor: pointer;
}

.category-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.tab {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #aaa;
  padding: 5px 10px;
  font-size: 11px;
  cursor: pointer;
}

.tab.active {
  background: rgba(255, 215, 0, 0.2);
  border-color: #FFD700;
  color: #FFD700;
}

.items-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.item-card.unaffordable {
  opacity: 0.5;
}

.item-name {
  font-weight: bold;
  font-size: 14px;
  min-width: 100px;
}

.item-desc {
  flex: 1;
  font-size: 11px;
  color: #aaa;
  min-width: 120px;
}

.buy-btn {
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid #FFD700;
  border-radius: 6px;
  color: #FFD700;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;
  font-weight: bold;
}

.buy-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.buy-btn.owned {
  background: rgba(100, 200, 100, 0.15);
  border-color: rgba(100, 200, 100, 0.4);
  color: #6BCB77;
  opacity: 0.8;
  cursor: default;
}
</style>
