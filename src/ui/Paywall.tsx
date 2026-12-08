import { useMemo, useState } from 'react'
import { formatBRL } from '../engine/format'
import { DAYS_SHORT, MEAL_NAME, coveredMeals, deliveryEstimate, peopleEquivalent, planCost, slotInfo } from '../engine/planner'
import { useStore } from '../state/store'
import { Icon, Sheet } from './common'

export const PRICES = { mensal: 19.9, anual: 119.9, oferta: 89.9 }

export function Paywall({ onRedo }: { onRedo: () => void }) {
  const { state, dispatch, cat, factor } = useStore()
  const { plan, profile } = state
  const [choice, setChoice] = useState<'anual' | 'mensal'>('anual')
  const [offer, setOffer] = useState(false)

  const numbers = useMemo(() => {
    if (!plan || !profile) return null
    const cost = planCost(plan, profile, cat, factor)
    const delivery = deliveryEstimate(plan, profile)
    const meals = coveredMeals(plan)
    return { cost, delivery, meals, perPlate: cost / Math.max(1, meals * peopleEquivalent(profile)) }
  }, [plan, profile, cat, factor])

  if (!plan || !profile || !numbers) return null

  const start = (planKind: 'anual' | 'mensal', price: number) =>
    dispatch({ type: 'subscribe', sub: { status: 'trial', plan: planKind, since: new Date().toISOString(), price } })

  const close = () => {
    if (!state.exitOfferSeen) {
      setOffer(true)
      dispatch({ type: 'exitOfferSeen' })
    } else onRedo()
  }

  const cooks = plan.slots.map((s, i) => ({ s, i })).filter((x) => x.s.kind === 'cook')
  const visible = cooks.slice(0, 3)
  const hidden = cooks.slice(3, 7)
  const monthly = choice === 'anual' ? PRICES.anual / 12 : PRICES.mensal

  const row = (i: number, recipeId: string) => {
    const r = cat.recipes[recipeId]
    const { date, meal } = slotInfo(plan, i)
    return (
      <div key={i} className="meal">
        <span className="emo">{r?.emoji}</span>
        <span className="info">
          <span className="name">{r?.name}</span>
          <span className="meta">{DAYS_SHORT[date.getDay()]} · {MEAL_NAME[meal]}</span>
        </span>
      </div>
    )
  }

  return (
    <div className="pw">
      <div className="row between">
        <button className="icon-btn" aria-label="Fechar" onClick={close}><Icon.close /></button>
        <span className="logo"><i />Rango</span>
        <span style={{ width: 40 }} />
      </div>

      <div className="stack tight">
        <span className="eyebrow">Seu cardápio está pronto</span>
        <h1>Uma semana de comida por {formatBRL(numbers.cost)}</h1>
        <p className="muted">Pedindo as mesmas refeições no delivery, seriam uns {formatBRL(numbers.delivery)}*.</p>
      </div>

      <div className="stat-row">
        <div className="stat"><b>{numbers.meals}</b><span>refeições planejadas</span></div>
        {numbers.cost <= profile.budget ? (
          <div className="stat"><b>{formatBRL(profile.budget - numbers.cost).replace(/,\d\d$/, '')}</b><span>abaixo do seu teto</span></div>
        ) : (
          <div className="stat"><b>{formatBRL(numbers.cost - profile.budget).replace(/,\d\d$/, '')}</b><span>acima do teto: ajuste depois</span></div>
        )}
        <div className="stat hl"><b>{formatBRL(numbers.perPlate)}</b><span>por prato, por pessoa</span></div>
      </div>

      <div className="stack tight">
        {visible.map(({ s, i }) => s.kind === 'cook' && row(i, s.recipeId))}
        <div className="preview">
          <div className="locked stack tight" aria-hidden>
            {(hidden.length ? hidden : visible).map(({ s, i }) => s.kind === 'cook' && row(i, s.recipeId))}
          </div>
          <div className="lock-fade"><Icon.lock /> {hidden.length ? `Mais ${hidden.length} ${hidden.length > 1 ? 'pratos' : 'prato'} e a` : 'A'} lista do mercado</div>
        </div>
      </div>

      <div className="stack" style={{ marginTop: 6 }}>
        <button className="plan-opt" aria-pressed={choice === 'anual'} onClick={() => setChoice('anual')}>
          <span className="badge">Economize 50%</span>
          <span className="radio" />
          <span className="stack tight"><strong>Anual</strong><span className="small muted">{formatBRL(PRICES.anual)} por ano</span></span>
          <span className="price"><b>{formatBRL(PRICES.anual / 12)}</b><span className="tiny">por mês</span></span>
        </button>
        <button className="plan-opt" aria-pressed={choice === 'mensal'} onClick={() => setChoice('mensal')}>
          <span className="radio" />
          <span className="stack tight"><strong>Mensal</strong><span className="small muted">cobrado todo mês</span></span>
          <span className="price"><b>{formatBRL(PRICES.mensal)}</b><span className="tiny">por mês</span></span>
        </button>
      </div>

      <button className="btn primary block" onClick={() => start(choice, choice === 'anual' ? PRICES.anual : PRICES.mensal)}>Começar 7 dias grátis</button>
      <p className="small muted" style={{ textAlign: 'center' }}>
        Hoje você paga R$ 0,00. Depois, {formatBRL(monthly)}/mês{choice === 'anual' ? ' cobrados anualmente' : ''}. Cancele quando quiser; avisamos 2 dias antes do fim do teste.
      </p>
      <p className="demo-note">
        *Comparação: {numbers.meals} refeições × {profile.adults + profile.kids} pessoas a ~R$ 32 no delivery ({formatBRL(numbers.delivery)}/semana) contra a lista estimada. Os preços são estimativas.
        <br />Protótipo: nenhuma cobrança é feita. <button className="link" onClick={onRedo}>Refazer o questionário</button>
      </p>

      {offer && (
        <Sheet label="Oferta especial" onClose={() => setOffer(false)}>
          <div className="stack" style={{ textAlign: 'center', padding: '6px 4px 4px' }}>
            <span style={{ fontSize: 46 }}>🎁</span>
            <span className="eyebrow">Só agora</span>
            <h2>25% de desconto no plano anual</h2>
            <p className="muted">
              <span className="strike">{formatBRL(PRICES.anual)}</span>{' '}
              <b style={{ color: 'var(--ink)' }}>{formatBRL(PRICES.oferta)}/ano</b>, ou {formatBRL(PRICES.oferta / 12)} por mês. Menos que um pedido de delivery.
            </p>
            <button className="btn primary block" onClick={() => start('anual', PRICES.oferta)}>Quero o desconto, com 7 dias grátis</button>
            <button className="btn ghost block" onClick={() => setOffer(false)}>Agora não</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
