import type { Catalog } from './catalog'
import { parseRecipeText, type ParsedRecipe } from './importer'

/** API pública de receitas em português (github.com/DenilsonRabelo/API-receitas). */
export const COMMUNITY_API = 'https://api-receitas-pi.vercel.app'
const CACHE_KEY = 'rango:comunidade:v1'
const CACHE_MS = 24 * 60 * 60 * 1000
/** Fração mínima de ingredientes reconhecidos para a receita aparecer. */
export const MIN_KNOWN = 0.75

interface ApiRecipe {
  id: number
  receita: string
  ingredientes: string
  modo_preparo: string
  tipo: string
}

export interface CommunityRecipe {
  id: number
  name: string
  tipo: string
  /** Texto no formato que o importador entende (título, ingredientes, modo de preparo). */
  text: string
  url: string
  parsed: ParsedRecipe
  known: number
  total: number
}

/** Converte o registro da API em texto de receita ("ingrediente por linha", passos numerados). */
export function toRecipeText(r: ApiRecipe): string {
  const ingredientes = r.ingredientes
    .split(/,\s*(?![^()]*\))/)
    .map((s) => s.trim())
    .filter(Boolean)
  const passos = r.modo_preparo
    .split(/\s*(?=\b\d{1,2}\.\s)/)
    .map((s) => s.trim())
    .filter(Boolean)
  // o título vai à parte (opts.title): no texto ele seria lido como ingrediente ("Risoto de Cogumelos")
  return ['Ingredientes:', ...ingredientes, 'Modo de preparo:', ...passos].join('\n')
}

export function analyze(r: ApiRecipe, cat: Catalog): CommunityRecipe {
  const text = toRecipeText(r)
  const url = `${COMMUNITY_API}/receitas/${r.id}`
  const parsed = parseRecipeText(text, cat, { title: r.receita, url })
  const total = parsed.items.length
  const known = parsed.items.filter((i) => i.ingredientId).length
  return { id: r.id, name: r.receita, tipo: r.tipo, text, url, parsed, known, total }
}

/** Fração mínima de ingredientes com quantidade explícita (sem isso o custo vira chute). */
export const MIN_WITH_QTY = 0.7

/**
 * Receitas salgadas que o Rango consegue precificar razoavelmente: ingredientes reconhecidos,
 * com quantidade, e modo de preparo em mais de um passo.
 */
export const isUsable = (c: CommunityRecipe) => {
  const withQty = c.parsed.items.filter((i) => !i.guessed).length
  return c.tipo !== 'doce' && c.total >= 3 && c.known / c.total >= MIN_KNOWN && withQty / c.total >= MIN_WITH_QTY && c.parsed.steps.length >= 2
}

async function fetchAll(): Promise<ApiRecipe[]> {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const { at, items } = JSON.parse(raw) as { at: number; items: ApiRecipe[] }
      if (Date.now() - at < CACHE_MS && items.length) return items
    }
  } catch {
    /* sem cache */
  }
  const items: ApiRecipe[] = []
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${COMMUNITY_API}/receitas/todas?page=${page}&limit=100`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { items: ApiRecipe[]; meta: { totalPages: number } }
    items.push(...data.items)
    if (page >= data.meta.totalPages) break
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items }))
  } catch {
    /* sem armazenamento */
  }
  return items
}

export async function loadCommunity(cat: Catalog): Promise<{ usable: CommunityRecipe[]; total: number }> {
  const all = await fetchAll()
  const analyzed = all.map((r) => analyze(r, cat))
  const usable = analyzed.filter(isUsable).sort((a, b) => b.known / b.total - a.known / a.total || a.name.localeCompare(b.name, 'pt-BR'))
  return { usable, total: all.length }
}
