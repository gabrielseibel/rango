import { useCallback, useEffect, useState } from 'react'
import type { Profile } from './engine/types'
import { hasAccess, useStore } from './state/store'
import { Icon } from './ui/common'
import { ImportView, type SharedPayload } from './ui/ImportView'
import { Onboarding } from './ui/Onboarding'
import { Paywall } from './ui/Paywall'
import { PlanView } from './ui/PlanView'
import { RecipeBook, RecipeDetail } from './ui/Recipes'
import { Settings } from './ui/Settings'
import { ShoppingList } from './ui/ShoppingList'

type Tab = 'plano' | 'lista' | 'receitas' | 'importar' | 'ajustes'
type Route = { tab: Tab; recipe?: string; slot?: number }

const TABS: { id: Tab; name: string; icon: () => React.JSX.Element }[] = [
  { id: 'plano', name: 'Cardápio', icon: Icon.calendar },
  { id: 'lista', name: 'Lista', icon: Icon.cart },
  { id: 'importar', name: 'Importar', icon: Icon.plus },
  { id: 'receitas', name: 'Receitas', icon: Icon.book },
  { id: 'ajustes', name: 'Ajustes', icon: Icon.gear },
]

function parseHash(): Route {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?')
  const [tab, recipe] = path.split('/')
  const slot = new URLSearchParams(query).get('slot')
  const t = (TABS.some((x) => x.id === tab) ? tab : 'plano') as Tab
  return { tab: t, recipe: recipe ? decodeURIComponent(recipe) : undefined, slot: slot !== null ? +slot : undefined }
}

function toHash(r: Route) {
  return `#/${r.tab}${r.recipe ? `/${encodeURIComponent(r.recipe)}` : ''}${r.slot !== undefined ? `?slot=${r.slot}` : ''}`
}

/** Conteúdo recebido pelo Web Share Target (Android) ou por ?text= na URL. */
function takeShared(): SharedPayload | null {
  const q = new URLSearchParams(location.search)
  const text = q.get('text') ?? '', url = q.get('url') ?? '', title = q.get('title') ?? ''
  if (!text && !url) {
    try {
      const s = sessionStorage.getItem('rango:share')
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  }
  const linkInText = text.match(/https?:\/\/\S+/)?.[0]
  const payload = { text, title, url: url || linkInText }
  try { sessionStorage.setItem('rango:share', JSON.stringify(payload)) } catch { /* ok */ }
  history.replaceState(null, '', location.pathname + '#/importar')
  return payload
}

export default function App() {
  const { state, dispatch, regenerate } = useStore()
  // takeShared() reescreve a URL para #/importar, então precisa rodar antes de ler a rota
  const [shared, setShared] = useState<SharedPayload | null>(takeShared)
  const [route, setRoute] = useState<Route>(parseHash)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.tab, route.recipe])

  const go = (r: Route) => {
    location.hash = toHash(r)
  }

  const finishOnboarding = useCallback(
    (p: Profile) => {
      dispatch({ type: 'setProfile', profile: p })
      regenerate(p)
      setEditing(false)
      location.hash = '#/plano'
    },
    [dispatch, regenerate],
  )

  useEffect(() => {
    if (state.profile && !state.plan && !editing) regenerate()
  }, [state.profile, state.plan, editing, regenerate])

  if (!state.profile || editing) {
    return <Onboarding initial={editing ? state.profile : null} onDone={finishOnboarding} onCancel={editing ? () => setEditing(false) : undefined} />
  }
  if (!state.plan) return null
  if (!hasAccess(state)) return <Paywall onRedo={() => setEditing(true)} />

  const openRecipe = (id: string, slot?: number) => go({ tab: route.tab, recipe: id, slot: slot !== undefined && slot >= 0 ? slot : undefined })

  let body: React.ReactNode
  if (route.recipe) {
    body = <RecipeDetail key={route.recipe} id={route.recipe} slot={route.slot} onBack={() => history.back()} />
  } else if (route.tab === 'lista') body = <ShoppingList />
  else if (route.tab === 'receitas') body = <RecipeBook openRecipe={(id) => openRecipe(id)} onImport={(p) => { setShared(p); go({ tab: 'importar' }) }} />
  else if (route.tab === 'importar')
    body = (
      <ImportView
        key={shared ? 'shared' : 'blank'}
        shared={shared}
        onSaved={(id) => {
          setShared(null)
          try { sessionStorage.removeItem('rango:share') } catch { /* ok */ }
          go({ tab: 'receitas', recipe: id })
        }}
      />
    )
  else if (route.tab === 'ajustes') body = <Settings onRedo={() => setEditing(true)} />
  else body = <PlanView openRecipe={openRecipe} goList={() => go({ tab: 'lista' })} />

  return (
    <div className="app">
      <main>{body}</main>
      <nav className="tabs" aria-label="Navegação principal">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === 'importar' ? 'import-tab' : ''}
            aria-current={route.tab === t.id && !route.recipe ? 'page' : undefined}
            onClick={() => go({ tab: t.id })}
          >
            <t.icon />
            {t.name}
          </button>
        ))}
      </nav>
    </div>
  )
}
