import { ItemCategory, type ShopItem } from '@/types/game'

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'apple', name: 'Apple', category: ItemCategory.Food, price: 5, effect: { stat: 'hunger', amount: 20 }, description: 'A fresh apple. Restores 20 hunger.' },
  { id: 'cake', name: 'Cake', category: ItemCategory.Food, price: 15, effect: { stat: 'hunger', amount: 50 }, description: 'Delicious cake. Restores 50 hunger.' },
  { id: 'steak', name: 'Steak', category: ItemCategory.Food, price: 20, effect: { stat: 'hunger', amount: 70 }, description: 'Juicy steak. Restores 70 hunger.' },
  { id: 'golden-berry', name: 'Golden Berry', category: ItemCategory.Food, price: 30, effect: { stat: 'hunger', amount: 100 }, description: 'Magical berry. Fully restores hunger.' },
  { id: 'ball', name: 'Ball', category: ItemCategory.Toy, price: 10, effect: { stat: 'happiness', amount: 25 }, description: 'A bouncy ball. Restores 25 happiness.' },
  { id: 'kite', name: 'Kite', category: ItemCategory.Toy, price: 15, effect: { stat: 'happiness', amount: 40 }, description: 'A colorful kite. Restores 40 happiness.' },
  { id: 'puzzle-box', name: 'Puzzle Box', category: ItemCategory.Toy, price: 25, effect: { stat: 'happiness', amount: 60 }, description: 'A brain teaser. Restores 60 happiness.' },
  { id: 'bandage', name: 'Bandage', category: ItemCategory.Medicine, price: 20, effect: { stat: 'health', amount: 30, curesSickness: true }, description: 'Basic first aid. Cures sickness, restores 30 health.' },
  { id: 'tonic', name: 'Tonic', category: ItemCategory.Medicine, price: 30, effect: { stat: 'health', amount: 50, curesSickness: true }, description: 'Herbal tonic. Cures sickness, restores 50 health.' },
  { id: 'antidote', name: 'Antidote', category: ItemCategory.Medicine, price: 40, effect: { stat: 'health', amount: 80, curesSickness: true }, description: 'Potent cure. Cures sickness, restores 80 health.' },
  { id: 'soap', name: 'Soap', category: ItemCategory.Hygiene, price: 10, effect: { stat: 'hygiene', amount: 40 }, description: 'Bar of soap. Restores 40 hygiene.' },
  { id: 'bubble-bath', name: 'Bubble Bath', category: ItemCategory.Hygiene, price: 15, effect: { stat: 'hygiene', amount: 70 }, description: 'Luxury bath. Restores 70 hygiene.' },
  { id: 'top-hat', name: 'Top Hat', category: ItemCategory.Cosmetic, price: 50, effect: { cosmeticId: 'top-hat' }, description: 'A distinguished top hat.' },
  { id: 'bow', name: 'Bow', category: ItemCategory.Cosmetic, price: 60, effect: { cosmeticId: 'bow' }, description: 'A cute bow.' },
  { id: 'glasses', name: 'Glasses', category: ItemCategory.Cosmetic, price: 75, effect: { cosmeticId: 'glasses' }, description: 'Round spectacles.' },
  { id: 'crown', name: 'Crown', category: ItemCategory.Cosmetic, price: 100, effect: { cosmeticId: 'crown' }, description: 'A golden crown. Fit for royalty.' },
]

export const TOY_COOLDOWN_MS = 5 * 60 * 1000
export const MAX_INVENTORY_SLOTS = 12
