import { recipeStats, type Catalog } from './catalog'
import { eligibleRecipes, goalScore } from './filters'
import { formatBRL } from './format'
import { MAX_COVERS, MAX_COVERS_FREEZER, maxCoversFor, peopleEquivalent } from './portions'
import { buildList, defaultHave, listTotal } from './shopping'
import type { MealKind, Plan, Profile, Recipe, Slot } from './types'

export { MAX_COVERS, MAX_COVERS_FREEZER, maxCoversFor, peopleEquivalent, scaleFor } from './portions'

export const MEAL_ORDER: MealKind[] = ['almoco', 'jantar']
export const MEAL_NAME: Record<MealKind, string> = { almoco: 'Almoço', jantar: 'Jantar' }
export const DAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const DAYS_LONG = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
/** Preço médio estimado de uma refeição por delivery, para a comparação de economia. */
export const DELIVERY_MEAL = 32

export type Rng = () => number

/** PRNG determinístico (mulberry32), para testes reproduzíveis. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function slotInfo(plan: Plan, i: number) {
  const day = Math.floor(i / plan.meals.length)
  const date = new Date(plan.weekStart + 'T12:00:00')
  date.setDate(date.getDate() + day)
  return { day, date, meal: plan.meals[i % plan.meals.length] }
}

/** Posições de cozinha na semana: quem cozinha e quantas refeições cada preparo cobre. */
export function layoutChunks(totalSlots: number, sessions: number, leftovers: boolean, maxCovers = MAX_COVERS) {
  const K = Math.max(1, Math.min(totalSlots, sessions))
  const covered = leftovers ? Math.min(totalSlots, K * maxCovers) : K
  const free = totalSlots - covered
  const chunks: { start: number; covers: number }[] = []
  let pos = 0
  for (let i = 0; i < K; i++) {
    const covers = Math.floor(covered / K) + (i < covered % K ? 1 : 0)
    chunks.push({ start: pos, covers })
    pos += covers + Math.floor(free / K) + (i < free % K ? 1 : 0)
  }
  return chunks
}

/** Garante a consistência: cada preparo "reivindica" as sobras seguintes; sobras órfãs viram livres. */
export function normalize(slots: Slot[]): Slot[] {
  const out: Slot[] = slots.map((s) => ({ ...s }))
  let i = 0
  while (i < out.length) {
    const s = out[i]
    if (s.kind === 'cook') {
      const n = Math.max(1, Math.min(s.covers, MAX_COVERS_FREEZER, out.length - i))
      out[i] = { ...s, covers: n }
      for (let k = 1; k < n; k++) out[i + k] = { kind: 'leftover', of: i }
      i += n
    } else {
      if (s.kind === 'leftover') out[i] = { kind: 'free' }
      i++
    }
  }
  return out
}

const withSlots = (plan: Plan, slots: Slot[]): Plan => ({ ...plan, slots: normalize(slots) })

export function setCovers(plan: Plan, i: number, covers: number): Plan {
  const s = plan.slots[i]
  if (s.kind !== 'cook') return plan
  const slots = [...plan.slots]
  slots[i] = { ...s, covers }
  return withSlots(plan, slots)
}

/** Índice do preparo responsável pelo slot (o próprio, ou o de origem da sobra). */
export const cookIndex = (plan: Plan, i: number) => {
  const s = plan.slots[i]
  return s.kind === 'leftover' ? s.of : s.kind === 'cook' ? i : -1
}

export function setRecipe(plan: Plan, i: number, recipeId: string): Plan {
  const slots = [...plan.slots]
  const ci = cookIndex(plan, i)
  if (ci >= 0) {
    const s = slots[ci] as Extract<Slot, { kind: 'cook' }>
    slots[ci] = { ...s, recipeId }
  } else {
    slots[i] = { kind: 'cook', recipeId, covers: 1 }
  }
  return withSlots(plan, slots)
}

/** Coloca uma receita exatamente no slot `i` (encurtando o preparo anterior se ali era sobra). */
export function placeAt(plan: Plan, i: number, recipeId: string, maxCovers = MAX_COVERS_FREEZER): Plan {
  const slots = [...plan.slots]
  const s = slots[i]
  if (s.kind === 'cook') slots[i] = { ...s, recipeId, covers: Math.min(s.covers, maxCovers) }
  else {
    if (s.kind === 'leftover') {
      const o = slots[s.of] as Extract<Slot, { kind: 'cook' }>
      slots[s.of] = { ...o, covers: i - s.of }
    }
    slots[i] = { kind: 'cook', recipeId, covers: 1 }
  }
  return withSlots(plan, slots)
}

export function clearSlot(plan: Plan, i: number): Plan {
  const ci = cookIndex(plan, i)
  if (ci < 0) return plan
  const slots = [...plan.slots]
  slots[ci] = { kind: 'free' }
  return withSlots(plan, slots)
}

export const usedRecipeIds = (plan: Plan) =>
  new Set(plan.slots.flatMap((s) => (s.kind === 'cook' ? [s.recipeId] : [])))

export function planCost(plan: Plan, profile: Profile, cat: Catalog, factor: number) {
  return listTotal(buildList(plan, profile, cat, factor), (id) => defaultHave(cat.ingredients[id]))
}

function pickWeighted<T>(items: T[], weight: (t: T) => number, rng: Rng): T | undefined {
  const ws = items.map((t) => Math.max(0.0001, weight(t)))
  const total = ws.reduce((a, b) => a + b, 0)
  let r = rng() * total
  for (let i = 0; i < items.length; i++) {
    r -= ws[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}

export function todayISO(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export interface GenerateResult {
  plan: Plan
  cost: number
  warnings: string[]
}

export function generatePlan(
  profile: Profile,
  cat: Catalog,
  factor: number,
  opts: { rng?: Rng; weekStart?: string } = {},
): GenerateResult {
  const rng = opts.rng ?? Math.random
  const meals = MEAL_ORDER.filter((m) => profile.meals.includes(m))
  if (meals.length === 0) meals.push('jantar')
  const S = 7 * meals.length
  // Com sobras, cada dia de cozinha é um preparo (a janta vira a marmita); sem sobras, cozinha-se cada refeição.
  const mealPrep = !!profile.mealPrep
  const leftovers = profile.leftovers || mealPrep
  const sessions = leftovers ? profile.cookDays : profile.cookDays * meals.length
  // Modo marmita: um preparo pode render até 5 refeições (o excedente vai para o freezer).
  const chunks = layoutChunks(S, sessions, leftovers, mealPrep ? MAX_COVERS_FREEZER : MAX_COVERS)
  const pool = eligibleRecipes(profile, cat)
  const warnings: string[] = []
  const base: Plan = { createdAt: new Date().toISOString(), weekStart: opts.weekStart ?? todayISO(), meals, slots: Array.from({ length: S }, () => ({ kind: 'free' }) as Slot) }

  if (pool.length === 0) {
    warnings.push('Nenhuma receita do catálogo atende a todas as suas restrições. Revise aparelhos e alergias, ou importe receitas suas.')
    return { plan: base, cost: 0, warnings }
  }
  if (pool.length < chunks.length) warnings.push(`Só ${pool.length} receitas atendem ao seu perfil, então alguns pratos se repetem.`)

  // Comida brasileira do dia a dia primeiro; adaptações de bases estrangeiras entram com peso menor.
  // No modo marmita, pratos que aguentam geladeira/freezer dominam; com sobras, ganham um empurrão.
  const prepBoost = (r: Recipe) =>
    mealPrep ? (r.prep === 'congela' ? 3 : r.prep === 'marmita' ? 2 : 0.15) : leftovers && r.prep ? 1.3 : 1
  const weight = (r: Recipe) => (1 + 1.5 * goalScore(r, profile, cat)) * (r.source?.kind === 'dataset' ? 0.45 : 1) * prepBoost(r)
  // Preparo que cobre mais de 3 refeições precisa ir ao freezer.
  const fits = (r: Recipe, covers: number) => maxCoversFor(r) >= covers
  const chosen: Recipe[] = []
  for (let c = 0; c < chunks.length; c++) {
    const used = new Set(chosen.map((r) => r.id))
    const ok = pool.filter((r) => fits(r, chunks[c].covers))
    const base2 = ok.length ? ok : pool
    let options = base2.filter((r) => !used.has(r.id))
    if (options.length === 0) options = base2
    const prev = chosen[c - 1]
    const varied = options.filter((r) => !prev || r.protein !== prev.protein)
    chosen.push(pickWeighted(varied.length ? varied : options, weight, rng)!)
  }

  const build = (rs: Recipe[]): Plan => {
    const slots: Slot[] = base.slots.map(() => ({ kind: 'free' }))
    chunks.forEach((ch, idx) => (slots[ch.start] = { kind: 'cook', recipeId: rs[idx].id, covers: Math.min(ch.covers, maxCoversFor(rs[idx])) }))
    return withSlots(base, slots)
  }

  const people = peopleEquivalent(profile)
  const contribution = (r: Recipe, covers: number) => recipeStats(r, cat, factor).cost * people * covers
  let plan = build(chosen)
  let cost = planCost(plan, profile, cat, factor)

  // Busca local: troca o prato mais caro por um mais barato até caber no orçamento.
  for (let iter = 0, fails = 0; iter < 300 && cost > profile.budget && fails < 40; iter++) {
    const order = chunks
      .map((ch, idx) => ({ idx, c: contribution(chosen[idx], ch.covers) }))
      .sort((a, b) => b.c - a.c)
    const target = order[Math.min(order.length - 1, Math.floor(rng() * Math.min(3, order.length)))].idx
    const cur = chosen[target]
    const curCost = recipeStats(cur, cat, factor).cost
    const used = new Set(chosen.map((r) => r.id))
    const need = chunks[target].covers
    const allowed = pool.filter((r) => fits(r, need)).length ? pool.filter((r) => fits(r, need)) : pool
    let cheaper = allowed.filter((r) => !used.has(r.id) && recipeStats(r, cat, factor).cost < curCost)
    if (cheaper.length === 0) cheaper = allowed.filter((r) => r.id !== cur.id && recipeStats(r, cat, factor).cost < curCost)
    if (cheaper.length === 0) { fails++; continue }
    const cand = pickWeighted(cheaper, (r) => weight(r) / recipeStats(r, cat, factor).cost, rng)!
    const next = [...chosen]
    next[target] = cand
    const nextPlan = build(next)
    const nextCost = planCost(nextPlan, profile, cat, factor)
    if (nextCost < cost) {
      chosen.splice(0, chosen.length, ...next)
      plan = nextPlan
      cost = nextCost
      fails = 0
    } else fails++
  }

  if (cost > profile.budget) {
    warnings.push(`O cardápio mais barato que encontrei custa ${formatBRL(cost)}, acima do seu teto de ${formatBRL(profile.budget)}. Dá para cozinhar mais vezes com sobra, ou subir o teto.`)
  }
  return { plan, cost, warnings }
}

export interface SwapOption {
  recipe: Recipe
  costDelta: number
  kcalDelta: number
  proteinDelta: number
}

/** Pratos equivalentes em custo e macros para trocar o preparo do slot `i`. */
export function swapOptions(plan: Plan, i: number, profile: Profile, cat: Catalog, factor: number, limit = 6): SwapOption[] {
  const ci = cookIndex(plan, i)
  const pool = eligibleRecipes(profile, cat)
  const used = usedRecipeIds(plan)
  const cur = ci >= 0 ? cat.recipes[(plan.slots[ci] as Extract<Slot, { kind: 'cook' }>).recipeId] : undefined
  if (!cur) {
    return pool
      .filter((r) => !used.has(r.id))
      .map((recipe) => ({ recipe, costDelta: 0, kcalDelta: 0, proteinDelta: 0 }))
      .sort((a, b) => goalScore(b.recipe, profile, cat) - goalScore(a.recipe, profile, cat) || recipeStats(a.recipe, cat, factor).cost - recipeStats(b.recipe, cat, factor).cost)
      .slice(0, limit * 2)
  }
  const s0 = recipeStats(cur, cat, factor)
  return pool
    .filter((r) => r.id !== cur.id && !used.has(r.id))
    .map((recipe) => {
      const s = recipeStats(recipe, cat, factor)
      const score =
        Math.abs(s.cost - s0.cost) / Math.max(s0.cost, 1) +
        (0.5 * Math.abs(s.kcal - s0.kcal)) / Math.max(s0.kcal, 100) +
        (0.5 * Math.abs(s.protein - s0.protein)) / Math.max(s0.protein, 5) -
        0.15 * goalScore(recipe, profile, cat)
      return { recipe, score, costDelta: s.cost - s0.cost, kcalDelta: s.kcal - s0.kcal, proteinDelta: s.protein - s0.protein }
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
}

export function coveredMeals(plan: Plan) {
  return plan.slots.filter((s) => s.kind !== 'free').length
}

/** Quanto custaria pedir as mesmas refeições por delivery (estimativa). */
export function deliveryEstimate(plan: Plan, profile: Profile) {
  return coveredMeals(plan) * peopleEquivalent(profile) * DELIVERY_MEAL
}
