import { pricePerGram, type Catalog } from './catalog'
import { formatG } from './format'
import { peopleEquivalent, scaleFor } from './portions'
import type { Aisle, Ingredient, Plan, Profile } from './types'

export const AISLES: { id: Aisle; name: string; emoji: string }[] = [
  { id: 'hortifruti', name: 'Hortifrúti', emoji: '🥬' },
  { id: 'padaria', name: 'Padaria', emoji: '🥖' },
  { id: 'acougue', name: 'Açougue e peixaria', emoji: '🥩' },
  { id: 'laticinios', name: 'Laticínios, frios e ovos', emoji: '🧀' },
  { id: 'mercearia', name: 'Mercearia', emoji: '🥫' },
  { id: 'congelados', name: 'Congelados', emoji: '🧊' },
  { id: 'outros', name: 'Outros', emoji: '🛒' },
]

export const DEFAULT_AISLE_ORDER: Aisle[] = AISLES.map((a) => a.id)

export interface Purchase {
  /** "2 × pacote 1 kg", "3 cebolas", "600 g". */
  label: string
  /** Detalhe opcional ("~450 g"). */
  detail?: string
  cost: number
}

/** Converte a necessidade em gramas para o que de fato se compra no mercado. */
export function purchaseFor(ing: Ingredient, g: number, factor = 1): Purchase {
  const b = ing.buy
  if (b.kind === 'pack') {
    // tolerância de 3%: 1.020 g de arroz ainda é 1 pacote de 1 kg
    const n = Math.max(1, Math.ceil(g / b.size - 0.03))
    return { label: n === 1 ? b.label : `${n} × ${b.label}`, cost: n * b.price * factor }
  }
  if (b.kind === 'unit') {
    const n = Math.max(1, Math.ceil(g / b.unitG - 0.1))
    return {
      label: `${n} ${n === 1 ? b.noun[0] : b.noun[1]}`,
      detail: `~${formatG(n * b.unitG)}`,
      cost: ((n * b.unitG) / 1000) * b.pricePerKg * factor,
    }
  }
  const w = Math.max(b.step, Math.ceil(g / b.step) * b.step)
  return { label: formatG(w), cost: (w / 1000) * b.pricePerKg * factor }
}

export interface ListItem {
  ingredient: Ingredient
  /** Total necessário na semana. */
  g: number
  purchase: Purchase
  /** Custo do que é efetivamente consumido (sem sobra de embalagem). */
  usedCost: number
  /** Receitas da semana que usam o item. */
  recipes: string[]
}

export function neededGrams(plan: Plan, profile: Profile, cat: Catalog): Map<string, { g: number; recipes: Set<string> }> {
  const need = new Map<string, { g: number; recipes: Set<string> }>()
  const people = peopleEquivalent(profile)
  for (const slot of plan.slots) {
    if (slot.kind !== 'cook') continue
    const recipe = cat.recipes[slot.recipeId]
    if (!recipe) continue
    const k = scaleFor(recipe, people, slot.covers)
    for (const it of recipe.items) {
      const cur = need.get(it.id) ?? { g: 0, recipes: new Set<string>() }
      cur.g += it.g * k
      cur.recipes.add(recipe.name)
      need.set(it.id, cur)
    }
  }
  return need
}

export function buildList(plan: Plan, profile: Profile, cat: Catalog, factor = 1): ListItem[] {
  const items: ListItem[] = []
  for (const [id, { g, recipes }] of neededGrams(plan, profile, cat)) {
    const ingredient = cat.ingredients[id]
    if (!ingredient) continue
    items.push({
      ingredient,
      g,
      purchase: purchaseFor(ingredient, g, factor),
      usedCost: g * pricePerGram(ingredient, factor),
      recipes: [...recipes],
    })
  }
  return items.sort((a, b) => a.ingredient.name.localeCompare(b.ingredient.name, 'pt-BR'))
}

/** Total de compra, ignorando o que o usuário já tem em casa. */
export function listTotal(items: ListItem[], have: (id: string) => boolean): number {
  return items.reduce((sum, it) => (have(it.ingredient.id) ? sum : sum + it.purchase.cost), 0)
}

/** Por padrão, só os básicos de despensa contam como "já tenho". */
export const defaultHave = (ing: Ingredient) => !!ing.staple

export function groupByAisle(items: ListItem[], order: Aisle[] = DEFAULT_AISLE_ORDER) {
  const rank = (a: Aisle) => {
    const i = order.indexOf(a)
    return i < 0 ? 99 : i
  }
  const groups = new Map<Aisle, ListItem[]>()
  for (const it of items) {
    const arr = groups.get(it.ingredient.aisle) ?? []
    arr.push(it)
    groups.set(it.ingredient.aisle, arr)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([aisle, list]) => ({ aisle: AISLES.find((x) => x.id === aisle)!, items: list }))
}
