// src/composables/useShop.ts
import { useGameStore } from '@/stores/game'
import { ItemCategory } from '@/types/game'
import { SHOP_ITEMS, TOY_COOLDOWN_MS, MAX_INVENTORY_SLOTS } from '@/data/shopItems'
import { usePetStats } from './usePetStats'

export function useShop() {
  const store = useGameStore()
  const { feed, play, bathe, heal } = usePetStats()

  function getItem(itemId: string) {
    return SHOP_ITEMS.find(i => i.id === itemId)
  }

  function buyItem(itemId: string): boolean {
    const item = getItem(itemId)
    if (!item) return false
    if (store.game.coins < item.price) return false

    // Prevent buying cosmetics you already own
    if (item.category === ItemCategory.Cosmetic) {
      if (store.game.inventory.some(s => s.itemId === itemId)) return false
    }

    // Check inventory capacity
    const existingSlot = store.game.inventory.find(s => s.itemId === itemId)
    if (!existingSlot && store.game.inventory.length >= MAX_INVENTORY_SLOTS) {
      return false
    }

    store.game.coins -= item.price

    if (existingSlot) {
      existingSlot.quantity++
    } else {
      store.game.inventory.push({ itemId, quantity: 1 })
    }

    return true
  }

  function useItem(itemId: string): boolean {
    const item = getItem(itemId)
    if (!item) return false

    const slot = store.game.inventory.find(s => s.itemId === itemId)
    if (!slot) return false

    // Check toy cooldown
    if (item.category === ItemCategory.Toy && slot.lastUsedAt) {
      if (Date.now() - slot.lastUsedAt < TOY_COOLDOWN_MS) return false
    }

    // Apply effect
    const effect = item.effect
    if (effect.stat && effect.amount) {
      switch (item.category) {
        case ItemCategory.Food:
          feed(effect.amount)
          break
        case ItemCategory.Toy:
          play(effect.amount)
          slot.lastUsedAt = Date.now()
          return true // Toys don't get consumed
        case ItemCategory.Medicine:
          heal(effect.amount, effect.curesSickness ?? false)
          break
        case ItemCategory.Hygiene:
          bathe(effect.amount)
          break
      }
    }

    // Consume item (except toys and cosmetics)
    if (item.category !== ItemCategory.Toy && item.category !== ItemCategory.Cosmetic) {
      slot.quantity--
      if (slot.quantity <= 0) {
        const idx = store.game.inventory.indexOf(slot)
        store.game.inventory.splice(idx, 1)
      }
    }

    return true
  }

  function toggleCosmetic(cosmeticId: string) {
    const idx = store.game.equippedCosmetics.indexOf(cosmeticId)
    if (idx >= 0) {
      store.game.equippedCosmetics.splice(idx, 1)
    } else {
      store.game.equippedCosmetics.push(cosmeticId)
    }
  }

  function ownsCosmetic(cosmeticId: string): boolean {
    return store.game.inventory.some(s => s.itemId === cosmeticId)
  }

  return {
    buyItem,
    useItem,
    toggleCosmetic,
    ownsCosmetic,
    getItem,
    shopItems: SHOP_ITEMS,
  }
}
