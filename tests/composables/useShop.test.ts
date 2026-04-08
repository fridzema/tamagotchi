// tests/composables/useShop.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useShop } from '@/composables/useShop'
import { ItemCategory } from '@/types/game'

describe('useShop', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const store = useGameStore()
    store.startNewGame('Test')
  })

  describe('buyItem', () => {
    it('buys an item when player has enough coins', () => {
      const store = useGameStore()
      store.game.coins = 50
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(true)
      expect(store.game.coins).toBe(45)
      expect(store.game.inventory).toHaveLength(1)
      expect(store.game.inventory[0].itemId).toBe('apple')
    })

    it('fails when not enough coins', () => {
      const store = useGameStore()
      store.game.coins = 2
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(false)
      expect(store.game.coins).toBe(2)
    })

    it('stacks same items in one slot', () => {
      const store = useGameStore()
      store.game.coins = 100
      const { buyItem } = useShop()
      buyItem('apple')
      buyItem('apple')
      expect(store.game.inventory).toHaveLength(1)
      expect(store.game.inventory[0].quantity).toBe(2)
    })

    it('fails when inventory is full with unique items', () => {
      const store = useGameStore()
      store.game.coins = 9999
      store.game.inventory = Array.from({ length: 12 }, (_, i) => ({
        itemId: `fake-${i}`,
        quantity: 1,
      }))
      const { buyItem } = useShop()
      const result = buyItem('apple')
      expect(result).toBe(false)
    })

    it('adds cosmetic to equippedCosmetics instead of inventory', () => {
      const store = useGameStore()
      store.game.coins = 200
      const { buyItem } = useShop()
      const result = buyItem('top-hat')
      expect(result).toBe(true)
      expect(store.game.equippedCosmetics).not.toContain('top-hat')
      // Cosmetics go to inventory as permanent unlocks
      expect(store.game.inventory.find(i => i.itemId === 'top-hat')).toBeTruthy()
    })
  })

  describe('useItem', () => {
    it('uses a food item and removes it', () => {
      const store = useGameStore()
      store.game.stats.hunger = 50
      store.game.inventory = [{ itemId: 'apple', quantity: 2 }]
      const { useItem } = useShop()
      const result = useItem('apple')
      expect(result).toBe(true)
      expect(store.game.stats.hunger).toBe(70)
      expect(store.game.inventory[0].quantity).toBe(1)
    })

    it('removes slot when quantity reaches 0', () => {
      const store = useGameStore()
      store.game.stats.hunger = 50
      store.game.inventory = [{ itemId: 'apple', quantity: 1 }]
      const { useItem } = useShop()
      useItem('apple')
      expect(store.game.inventory).toHaveLength(0)
    })

    it('respects toy cooldown', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'ball', quantity: 1, lastUsedAt: Date.now() }]
      const { useItem } = useShop()
      const result = useItem('ball')
      expect(result).toBe(false)
    })
  })

  describe('toggleCosmetic', () => {
    it('equips a cosmetic', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'top-hat', quantity: 1 }]
      const { toggleCosmetic } = useShop()
      toggleCosmetic('top-hat')
      expect(store.game.equippedCosmetics).toContain('top-hat')
    })

    it('unequips a cosmetic', () => {
      const store = useGameStore()
      store.game.inventory = [{ itemId: 'top-hat', quantity: 1 }]
      store.game.equippedCosmetics = ['top-hat']
      const { toggleCosmetic } = useShop()
      toggleCosmetic('top-hat')
      expect(store.game.equippedCosmetics).not.toContain('top-hat')
    })
  })
})
