import { useMemo, useState } from 'react'
import { recipeStats } from '../engine/catalog'
import { formatBRL } from '../engine/format'
import * as P from '../engine/planner'
import { buildList, defaultHave, listTotal } from '../engine/shopping'
import type { Plan, Slot } from '../engine/types'
import { useStore } from '../state/store'
import { BudgetBar, Icon, Sheet, Stepper } from './common'

export function usePlanTotals() {
  const { state, cat, factor } = useStore()
  return useMemo(() => {
    if (!state.plan || !state.profile) return { items: [], total: 0 }
    const items = buildList(state.plan, state.profile, cat, factor)
    const have = (id: string) => state.have[id] ?? defaultHave(cat.ingredients[id])
    return { items, total: listTotal(items, have), have }
  }, [state.plan, state.profile, state.have, cat, factor])
}

export function PlanView({ openRecipe, goList }: { openRecipe: (id: string, slot?: number) => void; goList: () => void }) {
  const { state, dispatch, cat, factor, regenerate } = useStore()
  const { plan, profile } = state
  const { total } = usePlanTotals()
  const [swapAt, setSwapAt] = useState<number | null>(null)
  const [confirmNew, setConfirmNew] = useState(false)
  if (!plan || !profile) return null

  const people = P.peopleEquivalent(profile)
  const setPlan = (p: Plan) => dispatch({ type: 'setPlan', plan: p })
  const days = Array.from({ length: 7 }, (_, d) => plan.meals.map((_, m) => d * plan.meals.length + m))
  const todayIso = P.todayISO()
  const isPlanDay = new Date().getDay() === profile.planDay
  const first = P.slotInfo(plan, 0).date, last = P.slotInfo(plan, plan.slots.length - 1).date
  const fmtDay = (d: Date) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')

  return (
    <div className="page">
      <div className="page-head">
        <div className="stack tight">
          <span className="eyebrow">{fmtDay(first)} – {fmtDay(last)}</span>
          <h1>Sua semana</h1>
        </div>
        <button className="btn sm ghost" onClick={() => setConfirmNew(true)}>Nova semana</button>
      </div>

      <button className="budget-mini" onClick={goList} aria-label="Ver lista de compras">
        <div className="row between">
          <span className="small muted">Lista estimada</span>
          <span className="small"><b className="num">{formatBRL(total)}</b> <span className="muted">de {formatBRL(profile.budget)}</span></span>
        </div>
        <BudgetBar total={total} budget={profile.budget} />
      </button>

      {isPlanDay && (
        <div className="banner ok">🗓️<span>Hoje é seu dia de planejar. Revise a semana ou gere a próxima em <b>Nova semana</b>.</span></div>
      )}
      {state.warnings.map((w) => <div key={w} className="banner warn">⚠️<span>{w}</span></div>)}

      {days.map((slotIdx, d) => {
        const { date } = P.slotInfo(plan, slotIdx[0])
        const today = P.todayISO(date) === todayIso
        return (
          <section key={d} className="day">
            <div className={`day-head${today ? ' today' : ''}`}>
              <h3>{P.DAYS_LONG[date.getDay()]}</h3>
              <span className="tiny">{fmtDay(date)}</span>
            </div>
            {slotIdx.map((i) => (
              <MealRow
                key={i}
                plan={plan}
                i={i}
                slot={plan.slots[i]}
                people={people}
                onOpen={(id) => openRecipe(id, P.cookIndex(plan, i))}
                onSwap={() => setSwapAt(i)}
                onCovers={(n) => setPlan(P.setCovers(plan, i, n))}
              />
            ))}
          </section>
        )
      })}

      {swapAt !== null && (
        <SwapSheet
          plan={plan}
          i={swapAt}
          onClose={() => setSwapAt(null)}
          onPick={(id) => { setPlan(P.placeAt(plan, P.cookIndex(plan, swapAt) >= 0 ? P.cookIndex(plan, swapAt) : swapAt, id, P.maxCoversFor(cat.recipes[id]))); setSwapAt(null) }}
          onClear={() => { setPlan(P.clearSlot(plan, swapAt)); setSwapAt(null) }}
          factor={factor}
        />
      )}

      {confirmNew && (
        <Sheet label="Gerar nova semana" onClose={() => setConfirmNew(false)}>
          <div className="stack">
            <h2>Gerar uma semana nova?</h2>
            <p className="muted">O cardápio atual e as marcações de “comprado” serão substituídos. O que você marcou como “já tenho” continua.</p>
            <button className="btn primary block" onClick={() => { regenerate(); setConfirmNew(false) }}>Gerar nova semana</button>
            <button className="btn ghost block" onClick={() => setConfirmNew(false)}>Cancelar</button>
          </div>
        </Sheet>
      )}

      <p className="demo-note">Custos estimados com preços médios da sua rede. Toque num prato para ver a receita.</p>
    </div>
  )
}

function MealRow({ plan, i, slot, people, onOpen, onSwap, onCovers }: { plan: Plan; i: number; slot: Slot; people: number; onOpen: (id: string) => void; onSwap: () => void; onCovers: (n: number) => void }) {
  const { cat, factor } = useStore()
  const meal = P.MEAL_NAME[P.slotInfo(plan, i).meal]
  if (slot.kind === 'free') {
    return (
      <button className="meal free" onClick={onSwap} style={{ width: '100%', textAlign: 'left' }}>
        <span className="emo" style={{ background: 'transparent' }}><Icon.plus /></span>
        <span className="info"><span className="name" style={{ fontWeight: 550 }}>{meal} livre</span><span className="meta">Comer fora, improvisar, ou toque para adicionar um prato</span></span>
      </button>
    )
  }
  const ci = slot.kind === 'cook' ? i : slot.of
  const src = plan.slots[ci] as Extract<Slot, { kind: 'cook' }>
  const r = cat.recipes[src.recipeId]
  if (!r) return null
  if (slot.kind === 'leftover') {
    const from = P.slotInfo(plan, ci)
    return (
      <div className="meal leftover">
        <span className="emo">{r.emoji}</span>
        <button className="info" onClick={() => onOpen(r.id)}>
          <span className="name">{r.name}</span>
          <span className="meta"><span className="tag t-left">Sobra</span>{meal} · de {P.DAYS_SHORT[from.date.getDay()].toLowerCase()} ({P.MEAL_NAME[from.meal].toLowerCase()}), é só esquentar</span>
        </button>
      </div>
    )
  }
  const st = recipeStats(r, cat, factor)
  const maxCovers = Math.min(P.maxCoversFor(r), plan.slots.length - i)
  return (
    <div className="meal">
      <span className="emo">{r.emoji}</span>
      <button className="info" onClick={() => onOpen(r.id)}>
        <span className="name">{r.name}</span>
        <span className="meta">
          <span className="tag t-cook">Cozinhar</span>
          {meal} · {r.minutes} min · {formatBRL(st.cost * people * slot.covers)}
        </span>
      </button>
      <div className="meal-actions">
        <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={`Trocar ${r.name}`} onClick={onSwap}><Icon.swap /></button>
        {maxCovers > 1 && (
          <div className="stack tight" style={{ alignItems: 'center', gap: 2 }}>
            <Stepper small label="refeições que rende" value={slot.covers} min={1} max={maxCovers} onChange={onCovers} />
            <span className="rende">rende {slot.covers}×{slot.covers > P.MAX_COVERS ? ` · 🧊 ${slot.covers - P.MAX_COVERS} no freezer` : ''}</span>
          </div>
        )}
      </div>
    </div>
  )
}

function SwapSheet({ plan, i, onClose, onPick, onClear, factor }: { plan: Plan; i: number; onClose: () => void; onPick: (id: string) => void; onClear: () => void; factor: number }) {
  const { state, cat } = useStore()
  const profile = state.profile!
  const [all, setAll] = useState(false)
  const options = useMemo(() => P.swapOptions(plan, i, profile, cat, factor, all ? 40 : 6), [plan, i, profile, cat, factor, all])
  const ci = P.cookIndex(plan, i)
  const current = ci >= 0 ? cat.recipes[(plan.slots[ci] as Extract<Slot, { kind: 'cook' }>).recipeId] : undefined
  const people = P.peopleEquivalent(profile)
  return (
    <Sheet label="Trocar prato" onClose={onClose}>
      <div className="stack">
        <div className="stack tight">
          <h2>{current ? 'Trocar por…' : 'Adicionar prato'}</h2>
          {current && <p className="small muted">Pratos parecidos em custo e nutrientes com <b>{current.name}</b>.</p>}
        </div>
        {options.length === 0 && <p className="muted">Não há outras receitas compatíveis com o seu perfil. Importe receitas suas para ter mais opções.</p>}
        {options.map((o) => {
          const st = recipeStats(o.recipe, cat, factor)
          const delta = o.costDelta * people
          return (
            <button key={o.recipe.id} className="option" onClick={() => onPick(o.recipe.id)}>
              <span className="emo">{o.recipe.emoji}</span>
              <span className="stack tight" style={{ flex: 1, minWidth: 0 }}>
                <strong>{o.recipe.name}</strong>
                <span className="small muted">{Math.round(st.kcal)} kcal · {Math.round(st.protein)} g proteína · {o.recipe.minutes} min</span>
              </span>
              {current ? (
                <span className={`small num ${delta <= 0 ? 'delta-down' : 'delta-up'}`}>{delta <= 0 ? '−' : '+'}{formatBRL(Math.abs(delta))}</span>
              ) : (
                <span className="small num muted">{formatBRL(st.cost)}/porção</span>
              )}
            </button>
          )
        })}
        {!all && options.length >= 6 && <button className="btn ghost block" onClick={() => setAll(true)}>Ver mais opções</button>}
        {current && <button className="btn ghost block" onClick={onClear}>Deixar essa refeição livre</button>}
      </div>
    </Sheet>
  )
}
