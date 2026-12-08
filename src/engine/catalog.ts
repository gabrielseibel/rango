import { INGREDIENT_MAP } from '../data/ingredients'
import PRECOS from '../data/precos-chapeco.json'
import { RECIPE_MAP } from '../data/recipes'
import type { Allergen, Buy, Ingredient, Recipe } from './types'

export interface Catalog {
  ingredients: Record<string, Ingredient>
  recipes: Record<string, Recipe>
  /** Mercado cujos preços reais foram aplicados (se houver). */
  market?: string
}

export interface Market {
  id: string
  name: string
  /** Multiplicador sobre o preço médio estimado (só para mercados sem preço coletado). */
  factor: number
  hint: string
  /** Mercado com preços coletados do site. */
  real?: { city: string; store: string; site: string; collectedAt: string }
}

interface PriceEntry {
  produto: string
  preco: number
  url?: string
  opcoes?: number
  tamanho_g?: number
  preco_kg?: number
  unidades?: number
}

const TABLE = PRECOS as unknown as {
  cidade: string
  mercados: Record<string, { nome: string; loja: string; site: string; coletado_em: string }>
  precos: Record<string, Record<string, PriceEntry>>
}

const REAL_MARKETS: Market[] = Object.entries(TABLE.mercados).map(([id, m]) => ({
  id,
  name: m.nome,
  factor: 1,
  hint: `${TABLE.cidade.split('/')[0]} · ${m.loja}`,
  real: { city: TABLE.cidade, store: m.loja, site: m.site, collectedAt: m.coletado_em },
}))

export const MARKETS: Market[] = [
  ...REAL_MARKETS,
  { id: 'outro', name: 'Outra cidade', factor: 1, hint: 'preço médio estimado' },
]

/** Mercados antigos (perfis salvos antes dos preços de Chapecó) continuam funcionando. */
const LEGACY: Record<string, number> = { atacadao: 0.88, assai: 0.88, carrefour: 1, 'pao-de-acucar': 1.18, bairro: 1.06 }

export const findMarket = (id: string) => MARKETS.find((m) => m.id === id)
export const marketFactor = (id: string) => findMarket(id)?.factor ?? LEGACY[id] ?? 1

/** Quantos ingredientes da base têm preço coletado no mercado. */
export const realPriceCount = (id: string) => Object.keys(TABLE.precos[id] ?? {}).length

const packWord = (label: string) => label.split(' ')[0]

/** Troca o preço estimado pelo preço coletado no site do mercado. */
function applyPrice(ing: Ingredient, p: PriceEntry, marketId: string): Ingredient {
  const base = ing.buy
  let buy: Buy
  if (p.tamanho_g && base.kind === 'pack' && p.tamanho_g === base.size && !p.unidades) {
    // vendido por unidade (maço, pé): mantém o nome da embalagem
    buy = { ...base, price: p.preco }
  } else if (p.tamanho_g) {
    const label = p.unidades
      ? `cartela ${p.unidades} un`
      : `${base.kind === 'pack' ? packWord(base.label) : 'embalagem'} ${p.tamanho_g >= 1000 ? `${(p.tamanho_g / 1000).toLocaleString('pt-BR')} ${/oleo|azeite|leite|vinagre|shoyu/.test(ing.id) ? 'L' : 'kg'}` : `${p.tamanho_g} ${/oleo|azeite|leite|vinagre|shoyu|dende|leite-coco/.test(ing.id) ? 'ml' : 'g'}`}`
    buy = { kind: 'pack', size: p.tamanho_g, label, price: p.preco }
  } else {
    const perKg = p.preco_kg ?? p.preco
    buy = base.kind === 'unit' ? { ...base, pricePerKg: perKg } : { kind: 'weight', step: base.kind === 'weight' ? base.step : 100, pricePerKg: perKg }
  }
  return { ...ing, buy, priceSource: { market: marketId, product: p.produto, url: p.url } }
}

const catalogCache = new Map<string, Record<string, Ingredient>>()

function baseIngredients(marketId?: string): Record<string, Ingredient> {
  const key = marketId ?? ''
  const hit = catalogCache.get(key)
  if (hit) return hit
  const table = marketId ? TABLE.precos[marketId] : undefined
  const out = table
    ? Object.fromEntries(Object.entries(INGREDIENT_MAP).map(([id, ing]) => [id, table[id] ? applyPrice(ing, table[id], marketId!) : ing]))
    : INGREDIENT_MAP
  catalogCache.set(key, out)
  return out
}

export function makeCatalog(customIngredients: Ingredient[] = [], customRecipes: Recipe[] = [], marketId?: string): Catalog {
  return {
    ingredients: { ...baseIngredients(marketId), ...Object.fromEntries(customIngredients.map((i) => [i.id, i])) },
    recipes: { ...RECIPE_MAP, ...Object.fromEntries(customRecipes.map((r) => [r.id, r])) },
    market: marketId,
  }
}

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

// O custo depende dos preços do catálogo: cacheia por objeto de ingredientes → receita → fator.
const statsCache = new WeakMap<Record<string, Ingredient>, WeakMap<Recipe, Map<number, RecipeStats>>>()

export function recipeStats(recipe: Recipe, cat: Catalog, factor = 1): RecipeStats {
  let byRecipe = statsCache.get(cat.ingredients)
  if (!byRecipe) statsCache.set(cat.ingredients, (byRecipe = new WeakMap()))
  let byFactor = byRecipe.get(recipe)
  if (!byFactor) byRecipe.set(recipe, (byFactor = new Map()))
  const hit = byFactor.get(factor)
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
  byFactor.set(factor, out)
  return out
}
