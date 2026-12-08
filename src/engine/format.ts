import type { Ingredient } from './types'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const formatBRL = (v: number) => brl.format(v)

export function formatG(g: number, unitWord = 'g'): string {
  if (g >= 1000) {
    const kg = Math.round(g / 100) / 10
    return `${kg.toLocaleString('pt-BR')} ${unitWord === 'ml' ? 'L' : 'kg'}`
  }
  const step = g >= 100 ? 10 : g >= 20 ? 5 : 1
  return `${Math.max(1, Math.round(g / step) * step)} ${unitWord}`
}

const LIQUID = /^(oleo|azeite|leite|leite-coco|shoyu|dende|vinagre)$/

/** Quantidade legível de um ingrediente numa receita ("3 cebolas", "2 dentes", "450 g"). */
export function formatAmount(ing: Ingredient | undefined, g: number): string {
  if (!ing) return formatG(g)
  if (ing.id === 'sal' || ing.id === 'pimenta-do-reino') return 'a gosto'
  if (ing.id === 'alho') {
    const n = Math.max(1, Math.round(g / 5))
    return `${n} ${n === 1 ? 'dente' : 'dentes'}`
  }
  const b = ing.buy
  if (ing.unitG && (b.kind === 'unit' || ing.id === 'ovo' || b.kind === 'pack') && ing.unitG >= 30) {
    const n = g / ing.unitG
    if (n >= 0.4 && Math.abs(n - Math.round(n * 2) / 2) < 0.2) {
      const r = Math.round(n * 2) / 2
      const txt = r % 1 === 0 ? String(r) : r < 1 ? '½' : `${Math.floor(r)}½`
      if (b.kind === 'unit') return `${txt} ${r > 1 ? b.noun[1] : b.noun[0]}`
      if (ing.id === 'ovo') return `${txt} ${r > 1 ? 'ovos' : 'ovo'}`
      return `${txt} un`
    }
  }
  if (g < 25 && ing.staple) return g <= 6 ? '1 colher (chá)' : g <= 16 ? '1 colher (sopa)' : '2 colheres (sopa)'
  return formatG(g, LIQUID.test(ing.id) ? 'ml' : 'g')
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}
