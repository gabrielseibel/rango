import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { makeCatalog, marketFactor, type Catalog } from '../engine/catalog'
import * as P from '../engine/planner'
import { DEFAULT_AISLE_ORDER } from '../engine/shopping'
import type { Aisle, Ingredient, Plan, Profile, Recipe } from '../engine/types'

export type Sub = { status: 'none' } | { status: 'trial' | 'active'; plan: 'anual' | 'mensal'; since: string; price: number }

export interface State {
  version: 1
  profile: Profile | null
  plan: Plan | null
  warnings: string[]
  sub: Sub
  /** Itens marcados como "já tenho" (true) ou explicitamente "não tenho" (false). */
  have: Record<string, boolean>
  bought: Record<string, boolean>
  customRecipes: Recipe[]
  customIngredients: Ingredient[]
  aisleOrder: Aisle[]
  /** Ofertas de saída já exibidas (para não repetir). */
  exitOfferSeen: boolean
}

const KEY = 'rango:v1'

export const initialState: State = {
  version: 1,
  profile: null,
  plan: null,
  warnings: [],
  sub: { status: 'none' },
  have: {},
  bought: {},
  customRecipes: [],
  customIngredients: [],
  aisleOrder: DEFAULT_AISLE_ORDER,
  exitOfferSeen: false,
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initialState, ...JSON.parse(raw) }
  } catch {
    /* armazenamento indisponível: começa do zero */
  }
  return initialState
}

export type Action =
  | { type: 'setProfile'; profile: Profile }
  | { type: 'setPlan'; plan: Plan; warnings?: string[]; resetList?: boolean }
  | { type: 'subscribe'; sub: Sub }
  | { type: 'exitOfferSeen' }
  | { type: 'toggleHave'; id: string; value: boolean }
  | { type: 'toggleBought'; id: string }
  | { type: 'clearBought' }
  | { type: 'addRecipe'; recipe: Recipe; ingredients: Ingredient[] }
  | { type: 'deleteRecipe'; id: string }
  | { type: 'setIngredientPrice'; id: string; price: number }
  | { type: 'setAisleOrder'; order: Aisle[] }
  | { type: 'reset' }

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'setProfile':
      return { ...s, profile: a.profile }
    case 'setPlan':
      return { ...s, plan: a.plan, warnings: a.warnings ?? s.warnings, ...(a.resetList ? { bought: {} } : {}) }
    case 'subscribe':
      return { ...s, sub: a.sub }
    case 'exitOfferSeen':
      return { ...s, exitOfferSeen: true }
    case 'toggleHave':
      return { ...s, have: { ...s.have, [a.id]: a.value } }
    case 'toggleBought':
      return { ...s, bought: { ...s.bought, [a.id]: !s.bought[a.id] } }
    case 'clearBought':
      return { ...s, bought: {} }
    case 'addRecipe': {
      const known = new Set(s.customIngredients.map((i) => i.id))
      return {
        ...s,
        customRecipes: [...s.customRecipes, a.recipe],
        customIngredients: [...s.customIngredients, ...a.ingredients.filter((i) => !known.has(i.id))],
      }
    }
    case 'deleteRecipe': {
      const plan = s.plan
        ? { ...s.plan, slots: P.normalize(s.plan.slots.map((sl) => (sl.kind === 'cook' && sl.recipeId === a.id ? { kind: 'free' as const } : sl))) }
        : null
      return { ...s, plan, customRecipes: s.customRecipes.filter((r) => r.id !== a.id) }
    }
    case 'setIngredientPrice':
      return {
        ...s,
        customIngredients: s.customIngredients.map((i) =>
          i.id === a.id && i.buy.kind === 'pack' ? { ...i, buy: { ...i.buy, price: a.price } } : i,
        ),
      }
    case 'setAisleOrder':
      return { ...s, aisleOrder: a.order }
    case 'reset':
      return initialState
  }
}

interface Ctx {
  state: State
  dispatch: (a: Action) => void
  cat: Catalog
  factor: number
  regenerate: (profile?: Profile) => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* sem armazenamento (aba privada): segue em memória */
    }
  }, [state])

  const market = state.profile?.market
  const cat = useMemo(() => makeCatalog(state.customIngredients, state.customRecipes, market), [state.customIngredients, state.customRecipes, market])
  const factor = marketFactor(state.profile?.market ?? 'outro')

  const regenerate = useCallback(
    (profile?: Profile) => {
      const p = profile ?? state.profile
      if (!p) return
      const c = p.market === cat.market ? cat : makeCatalog(state.customIngredients, state.customRecipes, p.market)
      const r = P.generatePlan(p, c, marketFactor(p.market))
      dispatch({ type: 'setPlan', plan: r.plan, warnings: r.warnings, resetList: true })
    },
    [state.profile, cat, state.customIngredients, state.customRecipes],
  )

  const value = useMemo(() => ({ state, dispatch, cat, factor, regenerate }), [state, cat, factor, regenerate])

  // Gancho de teste/depuração
  useEffect(() => {
    ;(window as unknown as { __rango: unknown }).__rango = { state, dispatch, cat, regenerate }
  }, [state, cat, regenerate])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore fora do StoreProvider')
  return ctx
}

export const hasAccess = (s: State) => s.sub.status !== 'none'
