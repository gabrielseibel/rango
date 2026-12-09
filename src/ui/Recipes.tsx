import { useEffect, useMemo, useState } from 'react'
import { recipeStats } from '../engine/catalog'
import { COMMUNITY_API, loadCommunity, type CommunityRecipe } from '../engine/community'
import { isFit, whyNot } from '../engine/filters'
import { formatAmount, formatBRL } from '../engine/format'
import * as P from '../engine/planner'
import type { Recipe, Slot } from '../engine/types'
import { useStore } from '../state/store'
import { EQUIPMENT, Icon, Sheet, Stepper, useToast, useWakeLock } from './common'

const hostOf = (u: string) => {
  try { return new URL(u).hostname.replace('www.', '') } catch { return 'link' }
}

type Filter = 'pra-mim' | 'fit' | 'marmita' | 'rapidas' | 'economicas' | 'todas' | 'importadas' | 'comunidade'

export function RecipeBook({ openRecipe, onImport }: { openRecipe: (id: string) => void; onImport: (p: { text: string; title: string; url: string }) => void }) {
  const { state, cat, factor } = useStore()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('pra-mim')
  const profile = state.profile!

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return Object.values(cat.recipes)
      .map((r) => ({ r, why: whyNot(r, profile, cat), st: recipeStats(r, cat, factor) }))
      .filter(({ r, why, st }) => {
        switch (filter) {
          case 'pra-mim': return !why
          case 'fit': return !why && isFit(st)
          case 'marmita': return !why && !!r.prep
          case 'rapidas': return !why && r.minutes <= 30
          case 'economicas': return !why && st.cost <= 7
          case 'importadas': return !!r.imported
          default: return true
        }
      })
      .filter(({ r }) => !term || r.name.toLowerCase().includes(term) || r.items.some((it) => cat.ingredients[it.id]?.name.toLowerCase().includes(term)))
      .sort((a, b) =>
        filter === 'fit'
          ? b.st.protein / b.st.kcal - a.st.protein / a.st.kcal
          : Number(!!b.r.imported) - Number(!!a.r.imported) || Number(!!a.why) - Number(!!b.why) || a.r.name.localeCompare(b.r.name, 'pt-BR'))
  }, [q, filter, profile, cat, factor])

  return (
    <div className="page">
      <div className="page-head">
        <div className="stack tight">
          <span className="eyebrow">{Object.keys(cat.recipes).length} receitas</span>
          <h1>Receitas</h1>
        </div>
      </div>
      <input className="field" type="search" placeholder="Buscar prato ou ingrediente (ex.: frango)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar receitas" />
      <div className="chips scroll">
        {([['pra-mim', 'Servem pra mim'], ['fit', '💪 Fit'], ['marmita', '🍱 Marmita'], ['rapidas', '⚡ Até 30 min'], ['economicas', '💰 Até R$ 7'], ['todas', 'Todas'], ['importadas', 'Importadas'], ['comunidade', 'Comunidade']] as [Filter, string][]).map(([id, label]) => (
          <button key={id} className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      {filter === 'comunidade' && <Community onImport={onImport} />}
      {filter !== 'comunidade' && list.length === 0 && (
        <div className="empty"><span className="big">{filter === 'importadas' ? '📲' : '🔍'}</span><p className="muted">{filter === 'importadas' ? 'Você ainda não importou nenhuma receita. Use a aba Importar ou o botão Compartilhar do TikTok/Instagram.' : 'Nada encontrado.'}</p></div>
      )}
      <div className="grid" hidden={filter === 'comunidade'}>
        {list.map(({ r, why, st }) => (
          <button key={r.id} className={`rcard${why ? ' off' : ''}`} onClick={() => openRecipe(r.id)}>
            <span className="emo">{r.emoji}</span>
            <strong>{r.name}</strong>
            <span className="tiny">{formatBRL(st.cost)}/porção · {Math.round(st.kcal)} kcal · {r.minutes} min{r.prep === 'congela' ? ' · 🧊' : r.prep ? ' · 🍱' : ''}</span>
            {why && <span className="why">Não serve: {why}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

function Community({ onImport }: { onImport: (p: { text: string; title: string; url: string }) => void }) {
  const { cat } = useStore()
  const [state, setState] = useState<{ status: 'loading' } | { status: 'error' } | { status: 'ok'; usable: CommunityRecipe[]; total: number }>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    loadCommunity(cat)
      .then((r) => alive && setState({ status: 'ok', ...r }))
      .catch(() => alive && setState({ status: 'error' }))
    return () => { alive = false }
  }, [cat])
  return (
    <div className="stack">
      <div className="banner ok">🌐<span>Receitas da <a href="https://github.com/DenilsonRabelo/API-receitas" target="_blank" rel="noreferrer">API-receitas</a>, um projeto aberto da comunidade. Não são revisadas pelo Rango: confira antes de salvar.</span></div>
      {state.status === 'loading' && <p className="muted">Carregando receitas…</p>}
      {state.status === 'error' && <div className="banner warn">⚠️<span>Não consegui falar com a API agora ({new URL(COMMUNITY_API).hostname}). Tente de novo mais tarde.</span></div>}
      {state.status === 'ok' && (
        <>
          <p className="small muted">{state.usable.length} de {state.total} receitas são salgadas e têm ingredientes que o Rango reconhece.</p>
          <div className="stack tight">
            {state.usable.map((c) => (
              <div key={c.id} className="option" style={{ cursor: 'default' }}>
                <span className="emo">🌐</span>
                <span className="stack tight" style={{ flex: 1, minWidth: 0 }}>
                  <strong>{c.name}</strong>
                  <span className="small muted">{c.known} de {c.total} ingredientes reconhecidos · {c.parsed.steps.length} passos</span>
                </span>
                <button className="btn sm ghost" onClick={() => onImport({ text: c.text, title: c.name, url: c.url })}>Revisar</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function RecipeDetail({ id, slot, onBack }: { id: string; slot?: number; onBack: () => void }) {
  const { state, dispatch, cat, factor } = useStore()
  const toast = useToast()
  const r = cat.recipes[id]
  const profile = state.profile!
  const plan = state.plan
  const people = P.peopleEquivalent(profile)
  const slotData = plan && slot !== undefined && slot >= 0 ? (plan.slots[slot] as Slot) : undefined
  const covers = slotData?.kind === 'cook' && slotData.recipeId === id ? slotData.covers : 1
  const [portions, setPortions] = useState(() => Math.max(1, Math.round(people * covers)))
  const [cooking, setCooking] = useState(false)
  const [placing, setPlacing] = useState(false)
  if (!r) return <div className="page"><button className="btn" onClick={onBack}>Voltar</button><p>Receita não encontrada.</p></div>

  const st = recipeStats(r, cat, factor)
  const why = whyNot(r, profile, cat)
  const k = portions / r.servings
  const unknown = r.items.filter((it) => cat.ingredients[it.id]?.unknown)
  const equipNames = r.equip.map((e) => (Array.isArray(e) ? e.map((x) => EQUIPMENT.find((q) => q.id === x)?.name).join(' ou ') : EQUIPMENT.find((q) => q.id === e)?.name))

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="topbar">
        <button className="icon-btn" aria-label="Voltar" onClick={onBack}><Icon.back /></button>
        {plan && <button className="btn sm ghost" onClick={() => setPlacing(true)}>Pôr no cardápio</button>}
      </div>
      <div className="detail-hero">
        <span className="detail-emo">{r.emoji}</span>
        <h1 style={{ fontSize: 30 }}>{r.name}</h1>
        <p className="small muted">{r.minutes} min · {equipNames.length ? equipNames.join(' + ') : 'sem fogão'}</p>
        {why && <div className="banner warn">⚠️<span>Essa receita não entra no seu plano: {why}.</span></div>}
        {r.prep && (
          <div className="banner ok">
            {r.prep === 'congela' ? '🧊' : '🍱'}
            <span>
              {r.prep === 'congela'
                ? 'Congela bem: dura 3 dias na geladeira e até 3 meses no freezer. Ótima para cozinhar em dobro.'
                : 'Boa para marmita: dura 3 dias na geladeira e reaquece bem.'}
              {covers > 1 && <> Separe em {covers} {covers > 1 ? 'potes' : 'pote'}{covers > 3 ? ` e congele ${covers - 3}` : ''}.</>}
            </span>
          </div>
        )}
        {r.source && (
          <p className="tiny">
            {r.source.kind === 'livro' ? (
              <>Inspirada em “{r.source.title}”, do <a href={r.source.url} target="_blank" rel="noreferrer">{r.source.dataset}</a>.</>
            ) : (
              <>Adaptada de <a href={r.source.url} target="_blank" rel="noreferrer">“{r.source.title}”</a> (Allrecipes), via {r.source.dataset} · {r.source.license}.</>
            )}
            {r.source.adaptation ? ` ${r.source.adaptation}` : ''} {r.source.kind === 'livro' ? 'Quantidades revisadas e modo de preparo escritos pelo Rango.' : 'Modo de preparo escrito pelo Rango.'}
          </p>
        )}
        {r.imported && (
          <div className="banner ok">📲<span>Importada{r.sourceUrl ? <> de <a href={r.sourceUrl} target="_blank" rel="noreferrer">{hostOf(r.sourceUrl)}</a></> : ''}. Confira as quantidades.</span></div>
        )}
      </div>

      <div className="facts">
        <div className="fact"><b>{formatBRL(st.cost).replace('R$', '').trim()}</b><span>R$/porção</span></div>
        <div className="fact"><b>{Math.round(st.kcal)}</b><span>kcal</span></div>
        <div className="fact"><b>{Math.round(st.protein)}g</b><span>proteína</span></div>
        <div className="fact"><b>{Math.round(st.carbs)}g</b><span>carbo</span></div>
      </div>

      <div className="row between">
        <div className="stack tight">
          <h2>Ingredientes</h2>
          {covers > 1 && <span className="small muted">{portions} porções = {profile.adults + profile.kids} {profile.adults + profile.kids > 1 ? 'pessoas' : 'pessoa'} × {covers} refeições</span>}
        </div>
        <Stepper label="porções" value={portions} min={1} max={30} onChange={setPortions} />
      </div>
      <ul className="ing-list">
        {r.items.map((it) => {
          const ing = cat.ingredients[it.id]
          return (
            <li key={it.id}>
              <span>{ing?.name ?? it.id}{ing?.unknown && <span className="tiny"> · sem preço</span>}</span>
              <span>{formatAmount(ing, it.g * k)}</span>
            </li>
          )
        })}
      </ul>
      <p className="small muted">Custo deste preparo: <b>{formatBRL(st.cost * portions)}</b> (proporcional ao que se usa).</p>

      {unknown.length > 0 && (
        <div className="card flat stack">
          <strong>Itens fora da nossa base</strong>
          <p className="small muted">Informe o preço que você paga para entrar no orçamento.</p>
          {unknown.map((it) => {
            const ing = cat.ingredients[it.id]
            const price = ing.buy.kind === 'pack' ? ing.buy.price : 0
            return (
              <label key={it.id} className="row between small">
                <span>{ing.name}</span>
                <input
                  className="field num"
                  style={{ width: 110 }}
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  defaultValue={price ? price.toFixed(2).replace('.', ',') : ''}
                  onBlur={(e) => {
                    const v = parseFloat(e.target.value.replace(/[^\d,.]/g, '').replace(',', '.'))
                    if (!isNaN(v)) dispatch({ type: 'setIngredientPrice', id: it.id, price: v })
                  }}
                  aria-label={`Preço de ${ing.name}`}
                />
              </label>
            )
          })}
        </div>
      )}

      <h2>Modo de preparo</h2>
      <ol className="steps">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>

      <button className="btn primary block" onClick={() => setCooking(true)}><Icon.flame /> Começar a cozinhar</button>
      <p className="demo-note">No modo cozinha a tela não apaga. Macros e custos são estimativas.</p>
      {r.imported && (
        <button className="btn ghost block" onClick={() => { dispatch({ type: 'deleteRecipe', id: r.id }); onBack() }}>Apagar receita importada</button>
      )}

      {cooking && <CookMode recipe={r} k={k} onClose={() => setCooking(false)} />}
      {placing && plan && (
        <SlotPicker
          onClose={() => setPlacing(false)}
          onPick={(i) => {
            dispatch({ type: 'setPlan', plan: P.placeAt(plan, i, r.id, P.maxCoversFor(r)) })
            setPlacing(false)
            const info = P.slotInfo(plan, i)
            toast.show(`Adicionado: ${P.DAYS_SHORT[info.date.getDay()]}, ${P.MEAL_NAME[info.meal].toLowerCase()}`)
          }}
        />
      )}
      {toast.node}
    </div>
  )
}

function SlotPicker({ onClose, onPick }: { onClose: () => void; onPick: (i: number) => void }) {
  const { state, cat } = useStore()
  const plan = state.plan!
  return (
    <Sheet label="Escolher refeição" onClose={onClose}>
      <div className="stack">
        <h2>Em qual refeição?</h2>
        <div className="stack tight">
          {plan.slots.map((s, i) => {
            const info = P.slotInfo(plan, i)
            const ci = P.cookIndex(plan, i)
            const cur = ci >= 0 ? cat.recipes[(plan.slots[ci] as Extract<Slot, { kind: 'cook' }>).recipeId] : undefined
            return (
              <button key={i} className="option" onClick={() => onPick(i)}>
                <span className="stack tight" style={{ width: 70 }}>
                  <strong className="small">{P.DAYS_SHORT[info.date.getDay()]}</strong>
                  <span className="tiny">{P.MEAL_NAME[info.meal]}</span>
                </span>
                <span className="small" style={{ flex: 1 }}>
                  {s.kind === 'free' ? <span className="muted">Livre</span> : <>{cur?.emoji} {cur?.name}{s.kind === 'leftover' && <span className="tiny"> (sobra)</span>}</>}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </Sheet>
  )
}

export function CookMode({ recipe, k, onClose }: { recipe: Recipe; k: number; onClose: () => void }) {
  const { cat } = useStore()
  const [step, setStep] = useState(-1)
  const wake = useWakeLock(true)
  const total = recipe.steps.length
  return (
    <div className="cook" role="dialog" aria-modal="true" aria-label={`Modo cozinha: ${recipe.name}`}>
      <div className="row between">
        <button className="icon-btn" aria-label="Sair do modo cozinha" onClick={onClose}><Icon.close /></button>
        <span className={`wake${wake.on ? ' on' : ''}`}><i />{wake.on ? 'Tela sempre acesa' : wake.supported ? 'Ativando tela acesa…' : 'Seu navegador não mantém a tela acesa'}</span>
      </div>
      <div className="dots" style={{ marginTop: 16 }} aria-hidden>
        {Array.from({ length: total + 1 }, (_, i) => <i key={i} className={i <= step + 1 ? 'on' : ''} />)}
      </div>
      <div className="cook-step" aria-live="polite">
        {step < 0 ? (
          <>
            <span className="eyebrow" style={{ color: 'var(--mustard)' }}>Separe tudo antes</span>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 18 }}>
              {recipe.items.map((it) => (
                <li key={it.id} className="row between" style={{ borderBottom: '1px solid color-mix(in srgb, var(--bg) 15%, transparent)', paddingBottom: 8 }}>
                  <span>{cat.ingredients[it.id]?.name}</span>
                  <span style={{ opacity: 0.75 }}>{formatAmount(cat.ingredients[it.id], it.g * k)}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <span className="eyebrow" style={{ color: 'var(--mustard)' }}>Passo {step + 1} de {total}</span>
            <p>{recipe.steps[step]}</p>
          </>
        )}
      </div>
      <div className="cook-nav">
        <button className="btn ghost" disabled={step < 0} onClick={() => setStep((s) => s - 1)}>Voltar</button>
        {step < total - 1 ? (
          <button className="btn primary" onClick={() => setStep((s) => s + 1)}>{step < 0 ? 'Começar' : 'Próximo'}</button>
        ) : (
          <button className="btn herb" onClick={onClose}>Pronto! 🎉</button>
        )}
      </div>
    </div>
  )
}
