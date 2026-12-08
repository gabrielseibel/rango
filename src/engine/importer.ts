import type { Catalog } from './catalog'
import type { Equipment, Ingredient, Protein, Recipe } from './types'

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}/.,½¼¾\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const singular = (s: string) =>
  s
    .split(' ')
    .map((w) => (w.length > 3 ? w.replace(/oes$/, 'ao').replace(/aes$/, 'ao').replace(/ns$/, 'm').replace(/es$/, 'e').replace(/s$/, '') : w))
    .join(' ')

const NUMBER_WORDS: Record<string, number> = {
  meio: 0.5, meia: 0.5, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12,
}

const QTY = String.raw`(\d+\/\d+|\d+(?:[.,]\d+)?(?:\s+(?:e\s+)?\d+\/\d+)?|[½¼¾]|meio|meia|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze)`
const UNIT = String.raw`(kg|quilos?|g|gr|gramas?|ml|mililitros?|l|litros?|xicaras?(?:\s*\(?cha\)?)?|xic|copos?(?:\s*americanos?)?|colher(?:es)?\s*(?:\(?de\s*)?(?:sopa|cha|sobremesa)\)?|cs|cc|csp|dentes?|latas?|caixinhas?|caixas?|pacotes?|potes?|sache?s?|unidades?|un|macos?|ramos?|pitadas?|fio|pes?|fatias?|files?|postas?|cabecas?|vidros?|copos?|punhados?|bandejas?)`
const LINE_RE = new RegExp(String.raw`^(?:[-•*·▪️✔️✅]\s*)?${QTY}\s*(?:${UNIT}\b\.?)?\s*(?:de\s+|do\s+|da\s+)?(.+)$`)

function parseQty(raw: string): number {
  raw = raw.trim()
  if (raw in NUMBER_WORDS) return NUMBER_WORDS[raw]
  if (raw === '½') return 0.5
  if (raw === '¼') return 0.25
  if (raw === '¾') return 0.75
  const mixed = raw.match(/^(\d+(?:[.,]\d+)?)\s*(?:e\s*)?(\d+)\/(\d+)$/)
  if (mixed) return parseFloat(mixed[1].replace(',', '.')) + +mixed[2] / +mixed[3]
  const frac = raw.match(/^(\d+)\/(\d+)$/)
  if (frac) return +frac[1] / +frac[2]
  return parseFloat(raw.replace(',', '.'))
}

interface Matcher {
  key: string
  ing: Ingredient
}

let matcherCache: { cat: Catalog; list: Matcher[] } | null = null

function matchers(cat: Catalog): Matcher[] {
  if (matcherCache?.cat === cat) return matcherCache.list
  const list: Matcher[] = []
  for (const ing of Object.values(cat.ingredients)) {
    if (ing.unknown) continue
    const keys = new Set([norm(ing.name), ing.id.replace(/-/g, ' '), ...(ing.aliases ?? []).map(norm)])
    for (const k of keys) list.push({ key: k.replace(/\s*\(.*\)/, ''), ing })
  }
  list.sort((a, b) => b.key.length - a.key.length)
  matcherCache = { cat, list }
  return list
}

/** Acha o ingrediente da base mencionado no texto (casamento mais longo vence). */
export function findIngredient(text: string, cat: Catalog): Ingredient | undefined {
  const t = ` ${norm(text)} `
  const ts = ` ${singular(norm(text))} `
  for (const m of matchers(cat)) {
    const k = ` ${m.key} `
    if (t.includes(k) || ts.includes(k) || ts.includes(` ${singular(m.key)} `)) return m.ing
  }
  return undefined
}

function toGrams(qty: number, unit: string | undefined, ing: Ingredient | undefined): number {
  const u = unit ?? ''
  const density = ing?.cupG ? ing.cupG / 240 : 1
  if (/^(kg|quilo)/.test(u)) return qty * 1000
  if (/^(g|gr|grama)/.test(u)) return qty
  if (/^(ml|mililitro)/.test(u)) return qty * density
  if (/^(l|litro)/.test(u)) return qty * 1000 * density
  if (/^(xic|copo)/.test(u)) return qty * (ing?.cupG ?? 200)
  if (/sopa|^cs/.test(u)) return qty * 15 * density
  if (/sobremesa/.test(u)) return qty * 10 * density
  if (/cha|^cc/.test(u)) return qty * 5 * density
  if (/^dente/.test(u)) return qty * 5
  if (/^pitada/.test(u)) return qty * 1
  if (/^fio/.test(u)) return 10
  if (/^(maco|ramo|punhado)/.test(u)) return qty * (ing?.buy.kind === 'pack' ? ing.buy.size : 100)
  if (/^(lata|caixinha|caixa|pacote|pote|sache|vidro|bandeja)/.test(u)) return qty * (ing?.buy.kind === 'pack' ? ing.buy.size : 300)
  if (/^cabeca/.test(u)) return qty * 40
  if (/^(fatia)/.test(u)) return qty * 20
  if (/^(file|posta)/.test(u)) return qty * 150
  // unidade ou sem unidade: "2 ovos", "1 cebola"
  return qty * (ing?.unitG ?? (ing?.buy.kind === 'unit' ? ing.buy.unitG : ing?.buy.kind === 'pack' ? Math.min(ing.buy.size, 200) : 100))
}

export interface ParsedItem {
  raw: string
  name: string
  g: number
  ingredientId?: string
  /** Linha sem quantidade: a gramatura é um palpite. */
  guessed?: boolean
}

export interface ParsedRecipe {
  title: string
  servings: number
  items: ParsedItem[]
  steps: string[]
  equip: Equipment[]
  url?: string
}

const STEP_HEADER = /^(modo de (preparo|fazer)|preparo|como fazer|passo a passo|instrucoes)\b/
const ING_HEADER = /^(ingredientes?|voce vai precisar|lista)\b/
const IGNORE = /^(#|@|link|receita completa|salva|salve|siga|segue|comenta|curta|compartilha)/

const cleanName = (s: string) =>
  s
    .replace(/\(.*?\)/g, '')
    .replace(/,.*$/, '')
    .replace(/\b(picad[oa]s?|ralad[oa]s?|cortad[oa]s?.*|em cubos.*|em rodelas.*|a gosto|bem|grande|pequen[oa]|medi[oa]s?|maduros?|frescos?|cozid[oa]s?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()

export function guessEquipment(text: string): Equipment[] {
  const t = norm(text)
  const eq = new Set<Equipment>()
  if (/air ?fryer|fritadeira/.test(t)) eq.add('airfryer')
  else if (/\bforno\b|assar|asse\b|gratin/.test(t)) eq.add('forno')
  if (/micro.?ondas/.test(t)) eq.add('microondas')
  if (/liquidificador|bata tudo|processador|mixer/.test(t)) eq.add('liquidificador')
  if (/panela eletrica|panela de pressao eletrica|electrolux|mondial/.test(t)) eq.add('panela_eletrica')
  if (/panela|frigideira|refogue|ferva|cozinhe|frite|doure|fogo/.test(t) && !eq.has('panela_eletrica')) eq.add('fogao')
  return [...eq]
}

export function parseRecipeText(input: string, cat: Catalog, opts: { title?: string; url?: string } = {}): ParsedRecipe {
  const urlInText = input.match(/https?:\/\/\S+/)?.[0]
  const lines = input
    .replace(/https?:\/\/\S+/g, '')
    .split(/\r?\n|(?<=\.)\s+(?=\d+[.)]\s)/)
    .map((l) => l.replace(/(^|\s)[#@][\p{L}\p{N}_]+/gu, ' ').trim())
    .filter(Boolean)

  const items: ParsedItem[] = []
  const steps: string[] = []
  // títulos de compartilhamento costumam ser só o nome do app
  let title = opts.title && !/^(tiktok|instagram|youtube|reels|shorts|kwai|pinterest|facebook)\b/i.test(opts.title.trim()) ? opts.title.trim() : ''
  let servings = 4
  let mode: 'auto' | 'ingredients' | 'steps' = 'auto'

  for (const line of lines) {
    const n = norm(line)
    if (!n) continue
    const serv = n.match(/(?:rende|serve|porcoes?:?)\s*(?:ate\s*)?(\d+)\s*(?:porcoes|pessoas|pratos)?/)
    if (serv) { servings = Math.min(20, Math.max(1, +serv[1])); continue }
    if (STEP_HEADER.test(n)) { mode = 'steps'; continue }
    if (ING_HEADER.test(n)) { mode = 'ingredients'; continue }
    if (IGNORE.test(n)) continue

    const numbered = line.match(/^\s*(\d+)[.)-]\s+(.{12,})$/)
    if (mode === 'steps' || (numbered && n.length > 40)) {
      steps.push((numbered ? numbered[2] : line).replace(/^[-•*·]\s*/, '').trim())
      continue
    }

    const m = n.match(LINE_RE)
    const ing = findIngredient(n, cat)
    if (m && (ing || m[3].split(' ').length <= 6)) {
      const qty = parseQty(m[1])
      const unit = m[2]
      const name = cleanName(m[3])
      if (!name) continue
      items.push({ raw: line, name: ing?.name ?? name, g: Math.round(toGrams(qty, unit, ing)), ingredientId: ing?.id })
      continue
    }
    if (!title && items.length === 0 && mode === 'auto' && n.length <= 70) { title = line.replace(/[#*_]/g, '').replace(/[^\p{L}\p{N}\s'(),.!?-]/gu, '').trim(); continue }
    if (ing && n.split(' ').length <= 7) {
      // "sal e pimenta a gosto", "cheiro-verde para finalizar"
      const found = new Map<string, Ingredient>()
      for (const part of n.split(/\s+e\s+|,/)) {
        const pi = findIngredient(part, cat)
        if (pi) found.set(pi.id, pi)
      }
      if (found.size === 0) found.set(ing.id, ing)
      for (const fi of found.values()) {
        const g = fi.staple ? 5 : toGrams(1, undefined, fi)
        items.push({ raw: line, name: fi.name, g: Math.round(g), ingredientId: fi.id, guessed: !fi.staple })
      }
      continue
    }
    if (n.length > 35) steps.push(line)
  }

  const equip = guessEquipment(steps.join(' ') + ' ' + input)
  return {
    title: title || 'Receita importada',
    servings,
    items,
    steps,
    equip: equip.length ? equip : ['fogao'],
    url: opts.url ?? urlInText,
  }
}

const PROTEIN_EMOJI: Record<Protein, string> = { frango: '🍗', boi: '🥩', porco: '🥓', peixe: '🐟', ovo: '🍳', queijo: '🧀', leguminosa: '🥗', misto: '🍽️' }

const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

/** Converte o resultado revisado em receita + ingredientes desconhecidos (preço a definir). */
export function toRecipe(p: ParsedRecipe, cat: Catalog): { recipe: Recipe; newIngredients: Ingredient[] } {
  const newIngredients: Ingredient[] = []
  const items = p.items
    .filter((it) => it.g > 0)
    .map((it) => {
      if (it.ingredientId && cat.ingredients[it.ingredientId]) return { id: it.ingredientId, g: it.g, note: it.raw }
      const id = `x-${slug(it.name)}`
      if (!cat.ingredients[id] && !newIngredients.some((n) => n.id === id)) {
        newIngredients.push({
          id,
          name: it.name.charAt(0).toUpperCase() + it.name.slice(1),
          aisle: 'outros',
          per100: [0, 0, 0, 0],
          buy: { kind: 'pack', size: Math.max(it.g, 1), label: 'unidade', price: 0 },
          unknown: true,
        })
      }
      return { id, g: it.g, note: it.raw }
    })

  const origins = items.map((it) => (cat.ingredients[it.id] ?? newIngredients.find((n) => n.id === it.id))?.origin)
  const ids = items.map((it) => it.id).join(' ')
  const protein: Protein = /frango|sobrecoxa/.test(ids)
    ? 'frango'
    : /carne|patinho|acem/.test(ids)
      ? 'boi'
      : /calabresa|bacon/.test(ids)
        ? 'porco'
        : origins.includes('peixe')
          ? 'peixe'
          : origins.includes('ovo')
            ? 'ovo'
            : origins.includes('laticinio')
              ? 'queijo'
              : 'leguminosa'

  const equip: Recipe['equip'] = p.equip.map((e) => (e === 'forno' || e === 'airfryer' ? (['forno', 'airfryer'] as Equipment[]) : e))
  return {
    recipe: {
      id: `imp-${slug(p.title)}-${Date.now().toString(36)}`,
      name: p.title,
      emoji: PROTEIN_EMOJI[protein],
      servings: p.servings,
      minutes: Math.max(15, p.steps.length * 8),
      equip,
      protein,
      items,
      steps: p.steps.length ? p.steps : ['Siga o vídeo original para o modo de preparo.'],
      imported: true,
      sourceUrl: p.url,
    },
    newIngredients,
  }
}
