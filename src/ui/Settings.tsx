import { useState } from 'react'
import { MARKETS } from '../engine/catalog'
import { formatBRL } from '../engine/format'
import { DAYS_LONG } from '../engine/planner'
import { AISLES } from '../engine/shopping'
import { useStore } from '../state/store'
import { equipName, Sheet } from './common'

const DIET_NAME = { onivoro: 'Como de tudo', vegetariano: 'Vegetariano', vegano: 'Vegano' }

export function Settings({ onRedo }: { onRedo: () => void }) {
  const { state, dispatch, regenerate } = useStore()
  const p = state.profile!
  const [budget, setBudget] = useState(p.budget)
  const [confirmReset, setConfirmReset] = useState(false)
  const order = state.aisleOrder

  const move = (i: number, d: -1 | 1) => {
    const next = [...order]
    const j = i + d
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    dispatch({ type: 'setAisleOrder', order: next })
  }

  const trialEnd = state.sub.status !== 'none' ? new Date(new Date(state.sub.since).getTime() + 7 * 864e5) : null

  return (
    <div className="page">
      <div className="page-head"><h1>Ajustes</h1></div>

      <section className="card stack">
        <div className="row between">
          <h3>Seu perfil</h3>
          <button className="btn sm ghost" onClick={onRedo}>Editar</button>
        </div>
        <p className="small muted">
          {DIET_NAME[p.diet]} · {p.adults} {p.adults > 1 ? 'adultos' : 'adulto'}{p.kids ? ` e ${p.kids} ${p.kids > 1 ? 'crianças' : 'criança'}` : ''} · cozinha {p.cookDays}× por semana{p.mealPrep ? ' · faz marmitas' : p.leftovers ? ' com sobras' : ''}
        </p>
        <p className="small muted">Aparelhos: {p.equipment.map(equipName).join(', ') || 'nenhum'}</p>
        {(p.allergens.length > 0 || p.banned.length > 0) && <p className="small muted">Evita: {[...p.allergens, ...p.banned].join(', ')}</p>}
        <p className="small muted">Lembrete de planejar: {DAYS_LONG[p.planDay].toLowerCase()}</p>
      </section>

      <section className="card stack">
        <h3>Orçamento e mercado</h3>
        <div className="row between"><span className="muted small">Teto semanal</span><b className="num">{formatBRL(budget)}</b></div>
        <input type="range" min={60} max={1200} step={10} value={budget} aria-label="Orçamento semanal" onChange={(e) => setBudget(+e.target.value)} onPointerUp={() => dispatch({ type: 'setProfile', profile: { ...p, budget } })} onKeyUp={() => dispatch({ type: 'setProfile', profile: { ...p, budget } })} />
        <label className="stack tight">
          <span className="small muted">Rede de supermercado</span>
          <select className="field" value={p.market} onChange={(e) => dispatch({ type: 'setProfile', profile: { ...p, market: e.target.value } })}>
            {MARKETS.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.hint})</option>)}
          </select>
        </label>
        <button className="btn herb block" onClick={() => regenerate({ ...p, budget })}>Refazer cardápio com esses valores</button>
      </section>

      <section className="card stack">
        <div className="stack tight">
          <h3>Ordem dos corredores</h3>
          <p className="small muted">Deixe na ordem em que você anda pelo seu mercado.</p>
        </div>
        {order.map((a, i) => {
          const info = AISLES.find((x) => x.id === a)!
          return (
            <div key={a} className="row between">
              <span>{info.emoji} {info.name}</span>
              <span className="row" style={{ gap: 6 }}>
                <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={`Subir ${info.name}`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label={`Descer ${info.name}`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓</button>
              </span>
            </div>
          )
        })}
      </section>

      <section className="card stack">
        <h3>Assinatura</h3>
        {state.sub.status !== 'none' ? (
          <>
            <p className="small muted">
              Rango Pro {state.sub.plan} · teste grátis até {trialEnd?.toLocaleDateString('pt-BR')} · depois {formatBRL(state.sub.price)}{state.sub.plan === 'anual' ? '/ano' : '/mês'}
            </p>
            <button className="btn ghost block" onClick={() => dispatch({ type: 'subscribe', sub: { status: 'none' } })}>Cancelar teste (demonstração)</button>
          </>
        ) : (
          <p className="small muted">Sem assinatura.</p>
        )}
        <p className="tiny">Protótipo: nenhuma cobrança é feita. Na versão de loja, a assinatura passa pela App Store ou Google Play.</p>
      </section>

      <section className="card stack">
        <h3>Créditos e fontes</h3>
        <ul className="small muted" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li>
            Receitas marcadas “Adaptada de…” vêm do <a href="https://doi.org/10.5281/zenodo.15169428" target="_blank" rel="noreferrer">Culinary Recipes Dataset</a> (Barba &amp; Canals, Zenodo, 2025), sob <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL 1.0</a>. O banco adaptado do Rango segue a mesma licença; o modo de preparo foi reescrito.
          </li>
          <li>
            Receitas da aba Comunidade vêm da <a href="https://github.com/DenilsonRabelo/API-receitas" target="_blank" rel="noreferrer">API-receitas</a> de Denilson Rabelo, consultada direto do seu aparelho.
          </li>
          <li>
            Receitas marcadas “Inspirada em…” partem de livros de receitas brasileiros (Rede Varejão, Receitas da Vovó da Fasul,
            e-books Minha Receita da Seara e livro da Airfryer Philips Walita). Só a ideia do prato e os ingredientes vieram dos livros;
            quantidades e modo de preparo foram escritos pelo Rango. Os direitos dos livros são dos seus autores.
          </li>
          <li>Preços de Chapecó lidos das páginas públicas do Brasão Supermercados e do Comper.</li>
        </ul>
      </section>

      <section className="stack">
        <button className="btn ghost block" onClick={() => setConfirmReset(true)}>Apagar tudo e recomeçar</button>
        <p className="demo-note">Seus dados ficam só neste aparelho. Preços são médias estimadas multiplicadas pelo fator da rede; macros são aproximados.</p>
      </section>

      {confirmReset && (
        <Sheet label="Apagar tudo" onClose={() => setConfirmReset(false)}>
          <div className="stack">
            <h2>Apagar tudo?</h2>
            <p className="muted">Perfil, cardápio, lista e receitas importadas serão apagados deste aparelho. Não dá para desfazer.</p>
            <button className="btn primary block" onClick={() => dispatch({ type: 'reset' })}>Apagar tudo</button>
            <button className="btn ghost block" onClick={() => setConfirmReset(false)}>Cancelar</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
