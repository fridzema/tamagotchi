export enum LifeStage {
  Egg = 'egg',
  Baby = 'baby',
  Child = 'child',
  Teen = 'teen',
  Adult = 'adult',
}

export enum TeenForm {
  A = 'teenA',
  B = 'teenB',
  C = 'teenC',
}

export enum AdultForm {
  Sunblob = 'sunblob',
  Dreamblob = 'dreamblob',
  Megablob = 'megablob',
  Grimblob = 'grimblob',
  Zenblob = 'zenblob',
  Glitchblob = 'glitchblob',
}

export enum Mood {
  Ecstatic = 'ecstatic',
  Happy = 'happy',
  Neutral = 'neutral',
  Sad = 'sad',
  Miserable = 'miserable',
}

export enum ItemCategory {
  Food = 'food',
  Toy = 'toy',
  Medicine = 'medicine',
  Hygiene = 'hygiene',
  Cosmetic = 'cosmetic',
}

export interface PetStats {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
  health: number
}

export interface StageAverages {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
  sampleCount: number
}

export interface ShopItem {
  id: string
  name: string
  category: ItemCategory
  price: number
  effect: ItemEffect
  description: string
}

export interface ItemEffect {
  stat?: keyof PetStats
  amount?: number
  curesSickness?: boolean
  cosmeticId?: string
}

export interface InventorySlot {
  itemId: string
  quantity: number
  lastUsedAt?: number
}

export interface AchievementDef {
  id: string
  name: string
  description: string
  persistsAcrossDeaths: boolean
}

export interface GameState {
  petName: string
  bornAt: number
  stage: LifeStage
  teenForm: TeenForm | null
  adultForm: AdultForm | null
  stats: PetStats
  isSleeping: boolean
  isSick: boolean
  sickSince: number | null
  poopCount: number
  lastPoopAt: number
  stageStartedAt: number
  stageAverages: StageAverages
  nearDeathCount: number
  coins: number
  inventory: InventorySlot[]
  equippedCosmetics: string[]
  achievements: string[]
  highScores: { snackRain: number; echo: number }
  lastTickAt: number
  lastSavedAt: number
  tutorialSeen: boolean
  hygieneAbove80Since: number | null
}

export interface PersistentState {
  discoveredForms: AdultForm[]
}

export type SoundName =
  | 'feed' | 'clean' | 'play' | 'sleep'
  | 'catch' | 'miss' | 'tone1' | 'tone2' | 'tone3' | 'tone4'
  | 'hatch' | 'evolve' | 'sick' | 'death'
