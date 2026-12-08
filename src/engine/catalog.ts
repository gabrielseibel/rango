import { INGREDIENT_MAP } from '../data/ingredients'
import { RECIPE_MAP } from '../data/recipes'
import type { Allergen, Ingredient, Recipe } from './types'

export interface Catalog {
  ingredients: Record<string, Ingredient>
  recipes: Record<string, Recipe>
}

export function makeCatalog(customIngredients: Ingredient[] = [], customRecipes: Recipe[] = []): Catalog {
  return {
    ingredients: { ...INGREDIENT_MAP, ...Object.fromEntries(customIngredients.map((i) => [i.id, i])) },
    recipes: { ...RECIPE_MAP, ...Object.fromEntries(customRecipes.map((r) => [r.id, r])) },
  }
}

export interface Market {
  id: string
  name: string
  /** Multiplicador sobre o preço médio. */
  factor: number
  hint: string
}

export const MARKETS: Market[] = [
  { id: 'atacadao', name: 'Atacadão', factor: 0.88, hint: 'atacarejo' },
  { id: 'assai', name: 'Assaí', factor: 0.88, hint: 'atacarejo' },
  { id: 'carrefour', name: 'Carrefour', factor: 1, hint: 'hipermercado' },
  { id: 'pao-de-acucar', name: 'Pão de Açúcar', factor: 1.18, hint: 'premium' },
  { id: 'bairro', name: 'Mercado do bairro', factor: 1.06, hint: 'perto de casa' },
  { id: 'outro', name: 'Outro / não sei', factor: 1, hint: 'preço médio' },
]

export const marketFactor = (id: string) => MARKETS.find((m) => m.id === id)?.factor ?? 1

/** Preço por grama, sem arredondar embalagem. */
export function pricePerGram(ing: Ingredient, factor = 1): number {
  const b = ing.buy
  const base = b.kind === 'pack' ? b.price / b.size : b.pricePerKg / 1000
  return base * factor
}

export interface RecipeStats {
  /** Por porção. */
  kcal: number
  protein: number
  carbs: number
  fat: number
  cost: number
  vegetarian: boolean
  vegan: boolean
  allergens: Set<Allergen>
  unknown: number
}

const statsCache = new WeakMap<Recipe, Map<string, RecipeStats>>()

export function recipeStats(recipe: Recipe, cat: Catalog, factor = 1): RecipeStats {
  let byFactor = statsCache.get(recipe)
  const key = factor.toFixed(3)
  const hit = byFactor?.get(key)
  if (hit) return hit

  let kcal = 0, protein = 0, carbs = 0, fat = 0, cost = 0, unknown = 0
  let vegetarian = true, vegan = true
  const allergens = new Set<Allergen>()
  for (const it of recipe.items) {
    const ing = cat.ingredients[it.id]
    if (!ing) { unknown++; continue }
    if (ing.unknown) unknown++
    const k = it.g / 100
    kcal += ing.per100[0] * k
    protein += ing.per100[1] * k
    carbs += ing.per100[2] * k
    fat += ing.per100[3] * k
    cost += it.g * pricePerGram(ing, factor)
    if (ing.origin === 'carne' || ing.origin === 'peixe') vegetarian = false
    if (ing.origin) vegan = false
    ing.allergens?.forEach((a) => allergens.add(a))
  }
  const s = recipe.servings || 1
  const out: RecipeStats = {
    kcal: kcal / s,
    protein: protein / s,
    carbs: carbs / s,
    fat: fat / s,
    cost: cost / s,
    vegetarian,
    vegan: vegan && vegetarian,
    allergens,
    unknown,
  }
  if (!byFactor) statsCache.set(recipe, (byFactor = new Map()))
  byFactor.set(key, out)
  return out
}
