import { useState } from 'react'
import { parseRecipeText, toRecipe, type ParsedRecipe } from '../engine/importer'
import { formatAmount } from '../engine/format'
import type { Equipment } from '../engine/types'
import { useStore } from '../state/store'
import { EQUIPMENT, Stepper } from './common'

export interface SharedPayload {
  title?: string
  text?: string
  url?: string
}

const EXAMPLE = `Strogonoff de carne moída rapidinho 😋
Ingredientes:
- 500g de carne moída
- 1 cebola picada
- 3 dentes de alho
- 1 sachê de molho de tomate
- 1 caixinha de creme de leite
- 1 colher de sopa de mostarda
- batata palha a gosto
Modo de preparo:
1. Refogue a cebola e o alho e junte a carne até dourar.
2. Coloque o molho de tomate e a mostarda e deixe apurar 5 minutos.
3. Desligue o fogo, misture o creme de leite e sirva com arroz e batata palha.
#receitafacil #almoço`

export function ImportView({ shared, onSaved }: { shared?: SharedPayload | null; onSaved: (id: string) => void }) {
  const { cat, dispatch } = useStore()
  const [text, setText] = useState(shared?.text ?? '')
  const [url, setUrl] = useState(shared?.url ?? '')
  const [parsed, setParsed] = useState<ParsedRecipe | null>(() =>
    shared?.text && shared.text.length > 40 ? parseRecipeText(shared.text, cat, { title: shared.title, url: shared.url }) : null,
  )

  const linkOnly = !parsed && /^https?:\/\//.test(text.trim()) && text.trim().split(/\s+/).length === 1

  const analyze = () => setParsed(parseRecipeText(text, cat, { url: url || undefined }))

  if (parsed) {
    const set = (patch: Partial<ParsedRecipe>) => setParsed({ ...parsed, ...patch })
    const known = parsed.items.filter((i) => i.ingredientId).length
    const save = () => {
      const { recipe, newIngredients } = toRecipe(parsed, cat)
      dispatch({ type: 'addRecipe', recipe, ingredients: newIngredients })
      onSaved(recipe.id)
    }
    return (
      <div className="page">
        <div className="page-head">
          <div className="stack tight">
            <span className="eyebrow">Revise antes de salvar</span>
            <h1>Receita lida</h1>
          </div>
        </div>
        <div className="banner ok">✓<span>Reconheci <b>{known} de {parsed.items.length}</b> ingredientes e {parsed.steps.length} passos.{known < parsed.items.length && ' Os outros entram sem preço, e você pode informar depois.'}</span></div>
        <label className="stack tight">
          <span className="small muted">Nome</span>
          <input className="field" value={parsed.title} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <div className="row between">
          <strong>Rende</strong>
          <span className="row"><Stepper label="porções" value={parsed.servings} min={1} max={20} onChange={(v) => set({ servings: v })} /><span className="small muted">porções</span></span>
        </div>
        <div className="stack tight">
          <strong>Aparelhos que a receita usa</strong>
          <div className="chips">
            {EQUIPMENT.map((e) => (
              <button
                key={e.id}
                className="chip"
                aria-pressed={parsed.equip.includes(e.id)}
                onClick={() => set({ equip: parsed.equip.includes(e.id) ? parsed.equip.filter((x) => x !== e.id) : [...parsed.equip, e.id as Equipment] })}
              >
                {e.emoji} {e.name}
              </button>
            ))}
          </div>
        </div>
        <div className="stack tight">
          <strong>Ingredientes</strong>
          <ul className="ing-list">
            {parsed.items.map((it, idx) => (
              <li key={idx}>
                <span>
                  {it.ingredientId ? '✓ ' : '? '}
                  {it.name}
                  {!it.ingredientId && <span className="tiny"> · sem preço</span>}
                </span>
                <span className="row" style={{ gap: 8 }}>
                  {formatAmount(it.ingredientId ? cat.ingredients[it.ingredientId] : undefined, it.g)}
                  <button className="link" aria-label={`Remover ${it.name}`} onClick={() => set({ items: parsed.items.filter((_, j) => j !== idx) })}>remover</button>
                </span>
              </li>
            ))}
          </ul>
        </div>
        {parsed.steps.length > 0 && (
          <div className="stack tight">
            <strong>Passos</strong>
            <ol className="steps">{parsed.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          </div>
        )}
        <button className="btn primary block" disabled={parsed.items.length === 0} onClick={save}>Salvar no meu livro</button>
        <button className="btn ghost block" onClick={() => setParsed(null)}>Editar o texto</button>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="stack tight">
          <span className="eyebrow">TikTok · Reels · Shorts · sites</span>
          <h1>Importar receita</h1>
        </div>
      </div>
      <p className="muted">Viu uma receita boa num vídeo? Cole a legenda ou a descrição aqui. O Rango separa ingredientes e passos, calcula o custo e a receita entra nas suas opções de cardápio.</p>

      <textarea className="field" placeholder="Cole aqui a legenda ou a descrição do vídeo…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Texto da receita" />
      <input className="field" placeholder="Link do vídeo (opcional)" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Link do vídeo" inputMode="url" />
      {linkOnly && (
        <div className="banner warn">🔗<span>Só o link não basta por enquanto: abra o vídeo, toque em “mais” na legenda, copie e cole o texto aqui. A leitura automática do vídeo e do áudio por IA chega na próxima versão.</span></div>
      )}
      <button className="btn primary block" disabled={text.trim().length < 20} onClick={analyze}>Ler receita</button>
      <button className="link" style={{ alignSelf: 'center' }} onClick={() => setText(EXAMPLE)}>Testar com um exemplo</button>

      <div className="card flat stack">
        <strong>📲 Direto do botão Compartilhar</strong>
        <ol className="small muted" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <li>Instale o Rango na tela inicial (menu do navegador → “Instalar app” ou “Adicionar à tela inicial”).</li>
          <li>No TikTok, Instagram ou YouTube, toque em <b>Compartilhar</b> e escolha <b>Rango</b>.</li>
          <li>O texto compartilhado abre aqui, pronto para revisar.</li>
        </ol>
        <p className="tiny">Funciona no Android. No iPhone, copie a legenda e cole acima.</p>
      </div>
    </div>
  )
}
