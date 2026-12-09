import { recipeStats, type Catalog } from './catalog'
import type { Equipment, Profile, Recipe } from './types'

export const LOW_CARB_MAX = 30
export const HIGH_PROTEIN_MIN = 30

/** "Fit": proteína alta, calorias controladas e ao menos 27% das calorias vindas da proteína. */
export const isFit = (st: { protein: number; kcal: number }) =>
  st.protein >= HIGH_PROTEIN_MIN && st.kcal <= 650 && (st.protein * 4) / Math.max(st.kcal, 1) >= 0.27

export function hasEquipment(recipe: Recipe, owned: Equipment[]): boolean {
  return recipe.equip.every((req) => (Array.isArray(req) ? req.some((e) => owned.includes(e)) : owned.includes(req)))
}

/** Motivo pelo qual a receita não serve para o perfil, ou null se serve. */
export function whyNot(recipe: Recipe, profile: Profile, cat: Catalog): string | null {
  if (!hasEquipment(recipe, profile.equipment)) return 'precisa de um aparelho que você não marcou'
  const st = recipeStats(recipe, cat)
  if (profile.diet === 'vegano' && !st.vegan) return 'não é vegana'
  if (profile.diet === 'vegetariano' && !st.vegetarian) return 'leva carne ou peixe'
  const blocked = profile.allergens.find((a) => st.allergens.has(a))
  if (blocked) return `contém ${blocked}`
  if (profile.goals.includes('sem_gluten') && st.allergens.has('gluten')) return 'contém glúten'
  const banned = recipe.items.find((it) => profile.banned.includes(it.id))
  if (banned) return `leva ${cat.ingredients[banned.id]?.name.toLowerCase() ?? 'um ingrediente que você evita'}`
  return null
}

export const isEligible = (recipe: Recipe, profile: Profile, cat: Catalog) => whyNot(recipe, profile, cat) === null

export function eligibleRecipes(profile: Profile, cat: Catalog): Recipe[] {
  return Object.values(cat.recipes).filter((r) => isEligible(r, profile, cat))
}

/** Preferências suaves (low carb, proteico): bônus de 0 a 2. */
export function goalScore(recipe: Recipe, profile: Profile, cat: Catalog): number {
  const st = recipeStats(recipe, cat)
  let s = 0
  if (profile.goals.includes('low_carb')) s += st.carbs <= LOW_CARB_MAX ? 1 : st.carbs <= 50 ? 0.3 : 0
  if (profile.goals.includes('proteico')) s += st.protein >= HIGH_PROTEIN_MIN ? 1 : st.protein >= 22 ? 0.4 : 0
  return s
}
