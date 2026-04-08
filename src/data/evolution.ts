import { LifeStage, TeenForm, AdultForm } from '@/types/game'

export const STAGE_DURATIONS: Record<LifeStage, number> = {
  [LifeStage.Egg]: 5,
  [LifeStage.Baby]: 30,
  [LifeStage.Child]: 120,
  [LifeStage.Teen]: 240,
  [LifeStage.Adult]: Infinity,
}

export const STAGE_ORDER: LifeStage[] = [
  LifeStage.Egg,
  LifeStage.Baby,
  LifeStage.Child,
  LifeStage.Teen,
  LifeStage.Adult,
]

export function determineTeenForm(averages: {
  hunger: number
  happiness: number
  energy: number
  hygiene: number
}): TeenForm {
  const { hunger, happiness, energy, hygiene } = averages
  const happinessScore = happiness
  const healthScore = (hunger + hygiene) / 2
  if (happinessScore > healthScore) return TeenForm.A
  if (healthScore > happinessScore) return TeenForm.B
  return TeenForm.C
}

export function determineAdultForm(
  teenForm: TeenForm,
  averages: { hunger: number; happiness: number; energy: number; hygiene: number },
  nearDeathCount: number
): AdultForm {
  const { happiness, energy, hygiene } = averages
  const range = Math.max(averages.hunger, happiness, energy, hygiene)
    - Math.min(averages.hunger, happiness, energy, hygiene)

  switch (teenForm) {
    case TeenForm.A:
      return energy >= 50 ? AdultForm.Sunblob : AdultForm.Dreamblob
    case TeenForm.B:
      return hygiene >= 50 ? AdultForm.Megablob : AdultForm.Grimblob
    case TeenForm.C:
      if (nearDeathCount >= 2) return AdultForm.Glitchblob
      if (range <= 20) return AdultForm.Zenblob
      return nearDeathCount >= 2 ? AdultForm.Glitchblob : AdultForm.Zenblob
  }
}
