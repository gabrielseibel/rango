import { useEffect, useMemo, useState } from 'react'
import { INGREDIENTS } from '../data/ingredients'
import { MARKETS, makeCatalog, realPriceCount } from '../engine/catalog'
import { eligibleRecipes } from '../engine/filters'
import { formatBRL } from '../engine/format'
import { DAYS_SHORT, peopleEquivalent } from '../engine/planner'
import type { Allergen, Diet, Goal, MealKind, Profile } from '../engine/types'
import { EQUIPMENT, Icon, Stepper, Switch } from './common'

const ALLERGENS: { id: Allergen; name: string }[] = [
  { id: 'gluten', name: 'Glúten' },
  { id: 'lactose', name: 'Lactose' },
  { id: 'ovo', name: 'Ovo' },
  { id: 'amendoim', name: 'Amendoim' },
  { id: 'peixe', name: 'Peixe' },
  { id: 'frutos-do-mar', name: 'Frutos do mar' },
  { id: 'soja', name: 'Soja' },
]
const COMMON_DISLIKES = ['coentro', 'quiabo', 'berinjela', 'pimentao', 'abobrinha', 'couve', 'calabresa', 'bacon', 'cebola-roxa', 'tofu']

const DIETS: { id: Diet; name: string; emoji: string; hint: string }[] = [
  { id: 'onivoro', name: 'Como de tudo', emoji: '🍗', hint: 'Carne, frango, peixe e vegetais' },
  { id: 'vegetariano', name: 'Vegetariano', emoji: '🥚', hint: 'Sem carnes; ovos e laticínios ok' },
  { id: 'vegano', name: 'Vegano', emoji: '🌱', hint: 'Nada de origem animal' },
]
const GOALS: { id: Goal; name: string }[] = [
  { id: 'proteico', name: '💪 Mais proteína' },
  { id: 'low_carb', name: '🥑 Low carb' },
  { id: 'sem_gluten', name: '🌾 Sem glúten' },
]

export const DEFAULT_PROFILE: Profile = {
  diet: 'onivoro',
  goals: [],
  allergens: [],
  banned: [],
  adults: 2,
  kids: 0,
  budget: 250,
  market: 'brasao',
  equipment: ['fogao', 'microondas', 'liquidificador'],
  meals: ['almoco', 'jantar'],
  cookDays: 5,
  leftovers: true,
  mealPrep: false,
  planDay: 5,
}

const suggestedBudget = (p: Profile) => Math.round((peopleEquivalent(p) * 115) / 10) * 10

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

const STEPS = ['intro', 'dieta', 'restricoes', 'casa', 'orcamento', 'cozinha', 'rotina', 'montando'] as const

export function Onboarding({ initial, onDone, onCancel }: { initial?: Profile | null; onDone: (p: Profile) => void; onCancel?: () => void }) {
  const [step, setStep] = useState(initial ? 1 : 0)
  const [p, setP] = useState<Profile>(initial ?? DEFAULT_PROFILE)
  const [budgetTouched, setBudgetTouched] = useState(!!initial)
  const [search, setSearch] = useState('')
  const set = (patch: Partial<Profile>) => setP((cur) => ({ ...cur, ...patch }))

  const cat = useMemo(() => makeCatalog(), [])
  const matching = useMemo(() => eligibleRecipes(p, cat).length, [p, cat])
  const name = STEPS[step]
  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1))
  const back = () => (step <= (initial ? 1 : 0) ? onCancel?.() : setStep((s) => s - 1))

  useEffect(() => {
    if (!budgetTouched) set({ budget: suggestedBudget(p) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.adults, p.kids, budgetTouched])

  useEffect(() => {
    if (name !== 'montando') return
    const t = window.setTimeout(() => onDone(p), 2400)
    return () => window.clearTimeout(t)
  }, [name, p, onDone])

  if (name === 'intro') {
    return (
      <div className="ob">
        <div className="ob-top"><span className="logo"><i />Rango</span></div>
        <div className="hero">
          <div className="plate-stack" aria-hidden>
            {['🍛', '🥘', '🍗', '🥗', '🫘'].map((e) => <span key={e} className="plate">{e}</span>)}
          </div>
          <h1>A semana inteira de <em>comida</em> resolvida, dentro do seu bolso.</h1>
          <p className="muted">Você diz quanto pode gastar e o que tem na cozinha. A gente monta o cardápio de almoço e janta e a lista do mercado, separada por corredor e com o preço somado.</p>
        </div>
        <div className="ob-foot">
          <button className="btn primary block" onClick={next}>Montar meu cardápio</button>
          <p className="demo-note">Leva 1 minuto · seus dados ficam só no seu celular</p>
        </div>
      </div>
    )
  }

  if (name === 'montando') return <Building p={p} matching={matching} />

  const canNext = name !== 'cozinha' || p.equipment.length > 0
  const filteredIngredients = search.trim().length >= 2
    ? INGREDIENTS.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()) && !p.banned.includes(i.id)).slice(0, 8)
    : []

  return (
    <div className="ob">
      <div className="ob-top">
        <button className="icon-btn" onClick={back} aria-label="Voltar"><Icon.back /></button>
        <div className="progress" aria-label={`Passo ${step} de ${STEPS.length - 2}`}><i style={{ width: `${(step / (STEPS.length - 2)) * 100}%` }} /></div>
      </div>

      <div className="ob-body" key={name}>
        {name === 'dieta' && (
          <>
            <h2>Como você come?</h2>
            <div className="tiles">
              {DIETS.map((d) => (
                <button key={d.id} className="tile wide" aria-pressed={p.diet === d.id} onClick={() => set({ diet: d.id })}>
                  <span className="tile-emoji">{d.emoji}</span>
                  <span className="stack tight"><strong>{d.name}</strong><span className="small">{d.hint}</span></span>
                </button>
              ))}
            </div>
            <div className="stack tight">
              <h3>Algum objetivo?</h3>
              <p className="small muted">Opcional. Damos preferência a esses pratos.</p>
            </div>
            <div className="chips">
              {GOALS.map((g) => (
                <button key={g.id} className="chip" aria-pressed={p.goals.includes(g.id)} onClick={() => set({ goals: toggle(p.goals, g.id) })}>{g.name}</button>
              ))}
            </div>
          </>
        )}

        {name === 'restricoes' && (
          <>
            <h2>Alguma alergia ou coisa que não desce?</h2>
            <div className="stack tight">
              <h3>Alergias e intolerâncias</h3>
              <p className="small muted">Pratos com estes itens nunca aparecem.</p>
            </div>
            <div className="chips">
              {ALLERGENS.map((a) => (
                <button key={a.id} className="chip danger" aria-pressed={p.allergens.includes(a.id)} onClick={() => set({ allergens: toggle(p.allergens, a.id) })}>{a.name}</button>
              ))}
            </div>
            <h3>Não como de jeito nenhum</h3>
            <div className="chips">
              {[...new Set([...COMMON_DISLIKES, ...p.banned])].map((id) => {
                const ing = INGREDIENTS.find((i) => i.id === id)
                return ing ? (
                  <button key={id} className="chip danger" aria-pressed={p.banned.includes(id)} onClick={() => set({ banned: toggle(p.banned, id) })}>{ing.name}</button>
                ) : null
              })}
            </div>
            <input className="field" placeholder="Buscar outro ingrediente…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar ingrediente" />
            {filteredIngredients.length > 0 && (
              <div className="chips">
                {filteredIngredients.map((i) => (
                  <button key={i.id} className="chip" onClick={() => { set({ banned: [...p.banned, i.id] }); setSearch('') }}>+ {i.name}</button>
                ))}
              </div>
            )}
          </>
        )}

        {name === 'casa' && (
          <>
            <h2>Quem come em casa?</h2>
            <div className="card stack">
              <div className="row between"><span className="stack tight"><strong>Adultos</strong><span className="small muted">13 anos ou mais</span></span><Stepper label="adultos" value={p.adults} min={1} max={10} onChange={(v) => set({ adults: v })} /></div>
              <div className="sep" />
              <div className="row between"><span className="stack tight"><strong>Crianças</strong><span className="small muted">contam como ~60% de uma porção</span></span><Stepper label="crianças" value={p.kids} min={0} max={8} onChange={(v) => set({ kids: v })} /></div>
            </div>
          </>
        )}

        {name === 'orcamento' && (
          <>
            <h2>Quanto dá pra gastar por semana?</h2>
            <div className="card stack">
              <div className="row between">
                <span className="muted small">Teto semanal com comida</span>
                <span className="small muted">{formatBRL(p.budget / Math.max(1, peopleEquivalent(p)))} por pessoa</span>
              </div>
              <b style={{ fontFamily: 'var(--display)', fontSize: 44, letterSpacing: '-0.03em' }} className="num">{formatBRL(p.budget)}</b>
              <input type="range" min={60} max={1200} step={10} value={p.budget} aria-label="Orçamento semanal" onChange={(e) => { setBudgetTouched(true); set({ budget: +e.target.value }) }} />
              {!budgetTouched && <p className="small muted">Sugestão para {p.adults + p.kids} {p.adults + p.kids === 1 ? 'pessoa' : 'pessoas'}. Ajuste à vontade.</p>}
            </div>
            <div className="stack tight">
              <h3>Onde você costuma comprar?</h3>
              <p className="small muted">Por enquanto o Rango tem preços reais de Chapecó/SC, lidos dos sites dos mercados.</p>
            </div>
            <div className="tiles">
              {MARKETS.map((m) => (
                <button key={m.id} className="tile" aria-pressed={p.market === m.id} onClick={() => set({ market: m.id })} style={{ minHeight: 0 }}>
                  <strong>{m.name}</strong><span className="small">{m.hint}</span>
                  {m.real && <span className="tiny">{realPriceCount(m.id)} preços reais · {new Date(m.real.collectedAt + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {name === 'cozinha' && (
          <>
            <h2>O que tem na sua cozinha?</h2>
            <p className="muted">Nunca sugerimos uma receita que precise de um aparelho que você não marcou.</p>
            <div className="tiles">
              {EQUIPMENT.map((e) => (
                <button key={e.id} className="tile" aria-pressed={p.equipment.includes(e.id)} onClick={() => set({ equipment: toggle(p.equipment, e.id) })}>
                  <span className="tile-emoji">{e.emoji}</span><strong>{e.name}</strong>
                </button>
              ))}
            </div>
          </>
        )}

        {name === 'rotina' && (
          <>
            <h2>Como é a sua rotina?</h2>
            <div className="stack tight">
              <h3>Quais refeições planejar?</h3>
            </div>
            <div className="chips">
              {([['almoco', 'jantar'], ['jantar'], ['almoco']] as MealKind[][]).map((m) => (
                <button key={m.join()} className="chip" aria-pressed={p.meals.join() === m.join()} onClick={() => set({ meals: m })}>
                  {m.length === 2 ? 'Almoço e janta' : m[0] === 'jantar' ? 'Só a janta' : 'Só o almoço'}
                </button>
              ))}
            </div>
            <div className="card stack">
              <div className="row between">
                <span className="stack tight"><strong>Dias que você cozinha</strong><span className="small muted">por semana</span></span>
                <Stepper label="dias" value={p.cookDays} min={1} max={7} onChange={(v) => set({ cookDays: v })} />
              </div>
              <div className="sep" />
              <Switch
                label="Cozinhar uma vez, comer duas"
                hint={p.meals.length === 2 ? 'A janta vira a marmita do dia seguinte. Fazemos porção extra.' : 'Fazemos porção extra para render outras refeições.'}
                checked={p.leftovers}
                onChange={(v) => set({ leftovers: v })}
              />
              <div className="sep" />
              <Switch
                label="Faço marmitas para a semana"
                hint="Cozinho 1 ou 2 vezes e congelo porções. Priorizamos pratos que aguentam geladeira e freezer, rendendo até 5 refeições cada."
                checked={!!p.mealPrep}
                onChange={(v) => set(v ? { mealPrep: true, leftovers: true, cookDays: Math.min(p.cookDays, 2) } : { mealPrep: false })}
              />
            </div>
            <div className="stack tight">
              <h3>Dia de planejar a semana</h3>
              <p className="small muted">Nesse dia o Rango lembra você de aprovar o próximo cardápio.</p>
            </div>
            <div className="chips">
              {DAYS_SHORT.map((d, i) => (
                <button key={d} className="chip" aria-pressed={p.planDay === i} onClick={() => set({ planDay: i })}>{d}</button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="ob-foot">
        <p className="ob-hint" aria-live="polite">
          {step >= 2 && (matching > 0 ? <>✓ {matching} receitas combinam com você</> : <span style={{ color: 'var(--danger)' }}>Nenhuma receita combina; revise as restrições</span>)}
        </p>
        <button className="btn primary block" disabled={!canNext} onClick={next}>
          {name === 'rotina' ? (initial ? 'Salvar e refazer cardápio' : 'Gerar meu cardápio') : 'Continuar'}
        </button>
      </div>
    </div>
  )
}

function Building({ p, matching }: { p: Profile; matching: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setN((x) => x + 1), 520)
    return () => window.clearInterval(t)
  }, [])
  const lines = [
    `Filtrando ${matching} receitas para a sua cozinha`,
    `Encaixando a semana em ${formatBRL(p.budget)}`,
    p.leftovers ? 'Planejando as sobras (cozinhar uma vez, comer duas)' : 'Distribuindo os dias de cozinha',
    'Somando a lista do mercado por corredor',
  ]
  return (
    <div className="ob">
      <div className="building" aria-live="polite">
        <span className="logo"><i />Rango</span>
        <h2>Montando seu cardápio…</h2>
        <div className="stack">
          {lines.map((l, i) => (
            <div key={l} className={`check-line${n > i ? ' on' : ''}`}><b>{n > i ? '✓' : ''}</b>{l}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
