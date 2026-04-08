import type { AchievementDef } from '@/types/game'

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-steps', name: 'First Steps', description: 'Hatch your first egg', persistsAcrossDeaths: false },
  { id: 'survivor', name: 'Survivor', description: 'Reach adult stage', persistsAcrossDeaths: false },
  { id: 'clean-freak', name: 'Clean Freak', description: 'Keep hygiene above 80 for 1 hour', persistsAcrossDeaths: false },
  { id: 'speed-demon', name: 'Speed Demon', description: 'Score 500+ in Snack Rain', persistsAcrossDeaths: false },
  { id: 'echo-master', name: 'Echo Master', description: 'Reach round 10 in Echo', persistsAcrossDeaths: false },
  { id: 'fashion-icon', name: 'Fashion Icon', description: 'Own all cosmetics', persistsAcrossDeaths: false },
  { id: 'zen-master', name: 'Zen Master', description: 'Evolve into Zenblob', persistsAcrossDeaths: false },
  { id: 'glitch-hunter', name: 'Glitch Hunter', description: 'Evolve into Glitchblob', persistsAcrossDeaths: false },
  { id: 'full-album', name: 'Full Album', description: 'Discover all 6 adult forms', persistsAcrossDeaths: true },
]

export const COSMETIC_IDS = ['top-hat', 'bow', 'glasses', 'crown']
