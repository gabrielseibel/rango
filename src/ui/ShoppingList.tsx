import { useState } from 'react'
import { findMarket } from '../engine/catalog'
import { formatBRL } from '../engine/format'
import { deliveryEstimate } from '../engine/planner'
import { groupByAisle, type ListItem } from '../engine/shopping'
import { useStore } from '../state/store'
import { BudgetBar, Icon, useToast } from './common'
import { usePlanTotals } from './PlanView'

export function ShoppingList() {
  const { state, dispatch } = useStore()
  const { items, total, have } = usePlanTotals()
  const toast = useToast()
  const [openItem, setOpenItem] = useState<string | null>(null)
  const profile = state.profile!
  if (!state.plan || !have) return null

  const toBuy = items.filter((it) => !have(it.ingredient.id))
  const owned = items.filter((it) => have(it.ingredient.id))
  const boughtCount = toBuy.filter((it) => state.bought[it.ingredient.id]).length
  const left = profile.budget - total
  const savings = deliveryEstimate(state.plan, profile) - total
  const market = findMarket(profile.market)
  const realCount = items.filter((it) => it.ingredient.priceSource).length

  const share = async () => {
    const lines = groupByAisle(toBuy, state.aisleOrder).flatMap((g) => [
      `*${g.aisle.name}*`,
      ...g.items.map((it) => `▫️ ${it.ingredient.name}: ${it.purchase.label}`),
      '',
    ])
    const text = `🛒 Lista do Rango (${formatBRL(total)} estimado)\n\n${lines.join('\n')}`
    try {
      if (navigator.share) await navigator.share({ title: 'Lista do mercado', text })
      else {
        await navigator.clipboard.writeText(text)
        toast.show('Lista copiada. Cole no WhatsApp.')
      }
    } catch {
      /* compartilhamento cancelado */
    }
  }

  const renderItem = (it: ListItem, isOwned: boolean) => {
    const id = it.ingredient.id
    const done = !!state.bought[id]
    const unknownPrice = it.ingredient.unknown && it.purchase.cost === 0
    return (
      <div key={id} className={`item${done && !isOwned ? ' done' : ''}${isOwned ? ' have' : ''}`}>
        {!isOwned && (
          <button className="check" role="checkbox" aria-checked={done} aria-label={`${it.ingredient.name} comprado`} onClick={() => dispatch({ type: 'toggleBought', id })}>✓</button>
        )}
        <button className="what" onClick={() => setOpenItem(openItem === id ? null : id)} aria-expanded={openItem === id}>
          <strong>{it.ingredient.name}</strong>
          <span className="small muted">
            {it.purchase.label}{it.purchase.detail ? ` · ${it.purchase.detail}` : ''}
            {market?.real && !it.ingredient.priceSource && !it.ingredient.unknown && <span className="est"> · estimado</span>}
          </span>
          {openItem === id && (
            <span className="tiny" style={{ display: 'block', marginTop: 4 }}>
              Para: {it.recipes.join(', ')}
              {it.ingredient.priceSource && <><br />Referência no {market?.name}: {it.ingredient.priceSource.product}</>}
            </span>
          )}
        </button>
        <span className="cost">{unknownPrice ? '—' : formatBRL(it.purchase.cost)}</span>
        <button className="have-btn" aria-pressed={isOwned} onClick={() => dispatch({ type: 'toggleHave', id, value: !isOwned })}>
          {isOwned ? 'Tenho ✓' : 'Já tenho'}
        </button>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="stack tight">
          <span className="eyebrow">{toBuy.length} itens · {boughtCount} no carrinho</span>
          <h1>Lista do mercado</h1>
        </div>
        <button className="icon-btn" aria-label="Compartilhar lista" onClick={share}><Icon.share /></button>
      </div>

      <div className="list-head">
        <div className="row between">
          <span><b className="num" style={{ fontFamily: 'var(--display)', fontSize: 26 }}>{formatBRL(total)}</b> <span className="muted small">de {formatBRL(profile.budget)}</span></span>
          <span className={`small ${left >= 0 ? 'delta-down' : 'delta-up'}`}>{left >= 0 ? `sobram ${formatBRL(left)}` : `${formatBRL(-left)} acima`}</span>
        </div>
        <BudgetBar total={total} budget={profile.budget} />
      </div>

      {savings > 0 && (
        <div className="banner ok">💸<span>Pedindo as mesmas refeições por delivery, a semana sairia por uns <b>{formatBRL(savings + total)}</b>.</span></div>
      )}

      {toBuy.length === 0 && (
        <div className="empty"><span className="big">🧺</span><p className="muted">Nada para comprar. Você já tem tudo!</p></div>
      )}

      {groupByAisle(toBuy, state.aisleOrder).map((g) => (
        <section key={g.aisle.id} className="aisle">
          <h3><span>{g.aisle.emoji}</span>{g.aisle.name}<span className="count">{g.items.length}</span></h3>
          <div className="items">{g.items.map((it) => renderItem(it, false))}</div>
        </section>
      ))}

      {owned.length > 0 && (
        <section className="aisle">
          <h3><span>🏠</span>Já tenho em casa<span className="count">não entram no total</span></h3>
          <div className="items">{owned.map((it) => renderItem(it, true))}</div>
        </section>
      )}

      {boughtCount > 0 && <button className="btn ghost block" onClick={() => dispatch({ type: 'clearBought' })}>Desmarcar itens do carrinho</button>}
      <p className="demo-note">
        Quantidades arredondadas para embalagens reais.{' '}
        {market?.real ? (
          <>
            {realCount} de {items.length} preços lidos do site do <a href={market.real.site} target="_blank" rel="noreferrer">{market.name}</a> ({market.real.store}, {market.real.city}) em {new Date(market.real.collectedAt + 'T12:00').toLocaleDateString('pt-BR')}; os marcados “estimado” usam a média. Promoções e preços de clube ficam de fora.
          </>
        ) : (
          'Preços médios estimados, que podem variar na sua região.'
        )}
      </p>
      {toast.node}
    </div>
  )
}
