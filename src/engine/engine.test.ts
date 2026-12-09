import { describe, expect, it } from 'vitest'
import { INGREDIENTS } from '../data/ingredients'
import { RECIPES } from '../data/recipes'
import { BR_RECIPES } from '../data/recipes-br'
import { EXTRA_RECIPES } from '../data/recipes-extra'
import { FIT_RECIPES } from '../data/recipes-fit'
import { BOOK_RECIPES } from '../data/recipes-livros'
import { PREP } from '../data/mealprep'
import { analyze, isUsable } from './community'
import { makeCatalog, recipeStats } from './catalog'
import { eligibleRecipes, hasEquipment, isFit, whyNot } from './filters'
import { formatAmount } from './format'
import { parseRecipeText, toRecipe } from './importer'
import { clearSlot, generatePlan, layoutChunks, maxCoversFor, normalize, placeAt, planCost, seeded, setCovers, setRecipe, swapOptions } from './planner'
import { buildList, groupByAisle, purchaseFor } from './shopping'
import type { Plan, Profile } from './types'

const cat = makeCatalog()

const profile = (over: Partial<Profile> = {}): Profile => ({
  diet: 'onivoro',
  goals: [],
  allergens: [],
  banned: [],
  adults: 2,
  kids: 0,
  budget: 300,
  market: 'carrefour',
  equipment: ['fogao', 'forno', 'airfryer', 'microondas', 'panela_eletrica', 'liquidificador'],
  meals: ['almoco', 'jantar'],
  cookDays: 7,
  leftovers: true,
  planDay: 5,
  ...over,
})

describe('dados', () => {
  it('toda receita usa só ingredientes que existem', () => {
    for (const r of RECIPES) for (const it of r.items) expect(cat.ingredients[it.id], `${r.id} → ${it.id}`).toBeDefined()
  })
  it('ids únicos', () => {
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length)
    expect(new Set(INGREDIENTS.map((i) => i.id)).size).toBe(INGREDIENTS.length)
  })
  it('custos e calorias por porção são plausíveis', () => {
    for (const r of RECIPES) {
      const s = recipeStats(r, cat)
      expect(s.cost, r.id).toBeGreaterThan(1.5)
      expect(s.cost, r.id).toBeLessThan(30)
      expect(s.kcal, r.id).toBeGreaterThan(200)
      expect(s.kcal, r.id).toBeLessThan(1300)
    }
  })
  it('há receitas suficientes para cada dieta', () => {
    expect(eligibleRecipes(profile({ diet: 'vegetariano' }), cat).length).toBeGreaterThanOrEqual(14)
    expect(eligibleRecipes(profile({ diet: 'vegano' }), cat).length).toBeGreaterThanOrEqual(7)
    expect(eligibleRecipes(profile({ goals: ['sem_gluten'] }), cat).length).toBeGreaterThanOrEqual(25)
  })
})

describe('filtros', () => {
  it('respeita aparelhos (lista = basta um)', () => {
    const torta = cat.recipes['torta-frango-liquidificador']
    expect(hasEquipment(torta, ['fogao', 'forno'])).toBe(false)
    expect(hasEquipment(torta, ['fogao', 'airfryer', 'liquidificador'])).toBe(true)
    expect(hasEquipment(cat.recipes['salada-grao-bico'], [])).toBe(true)
  })
  it('vegano exclui laticínio e ovo, vegetariano só carne/peixe', () => {
    expect(whyNot(cat.recipes['cuscuz-ovo'], profile({ diet: 'vegano' }), cat)).toBe('não é vegana')
    expect(whyNot(cat.recipes['cuscuz-ovo'], profile({ diet: 'vegetariano' }), cat)).toBeNull()
    expect(whyNot(cat.recipes['frango-acebolado'], profile({ diet: 'vegetariano' }), cat)).toBe('leva carne ou peixe')
  })
  it('alergias e ingredientes proibidos', () => {
    expect(whyNot(cat.recipes['frango-xadrez'], profile({ allergens: ['amendoim'] }), cat)).toBe('contém amendoim')
    expect(whyNot(cat.recipes['moqueca-peixe'], profile({ banned: ['coentro'] }), cat)).toBe('leva coentro')
  })
})

describe('compras', () => {
  it('converte para unidades de compra reais', () => {
    const I = cat.ingredients
    expect(purchaseFor(I['arroz'], 1020).label).toBe('pacote 1 kg')
    expect(purchaseFor(I['arroz'], 1300).label).toBe('2 × pacote 1 kg')
    expect(purchaseFor(I['cebola'], 450).label).toBe('3 cebolas')
    expect(purchaseFor(I['peito-frango'], 530).label).toBe('600 g')
    expect(purchaseFor(I['peito-frango'], 530).cost).toBeCloseTo(0.6 * 22)
  })
  it('consolida o mesmo ingrediente de receitas diferentes', () => {
    const plan: Plan = {
      createdAt: '', weekStart: '2026-12-07', meals: ['jantar'],
      slots: normalize([
        { kind: 'cook', recipeId: 'frango-acebolado', covers: 1 },
        { kind: 'cook', recipeId: 'strogonoff-frango', covers: 1 },
        ...Array.from({ length: 5 }, () => ({ kind: 'free' as const })),
      ]),
    }
    const list = buildList(plan, profile({ adults: 2 }), cat)
    const frango = list.find((i) => i.ingredient.id === 'peito-frango')!
    expect(frango.g).toBeCloseTo(600) // (600 + 600) × 2 pessoas / 4 porções
    expect(frango.recipes).toHaveLength(2)
    expect(groupByAisle(list)[0].aisle.id).toBe('hortifruti')
  })
})

describe('plano', () => {
  it('layout com sobras: 7 preparos cobrem 14 refeições', () => {
    const ch = layoutChunks(14, 7, true)
    expect(ch.map((c) => c.covers)).toEqual([2, 2, 2, 2, 2, 2, 2])
    expect(ch.map((c) => c.start)).toEqual([0, 2, 4, 6, 8, 10, 12])
  })
  it('layout sem sobras deixa refeições livres espaçadas', () => {
    const ch = layoutChunks(7, 3, false)
    expect(ch.every((c) => c.covers === 1)).toBe(true)
    expect(ch.map((c) => c.start)).toEqual([0, 3, 5])
  })
  it('nunca cobre mais de 3 refeições com um preparo', () => {
    const ch = layoutChunks(14, 2, true)
    expect(ch.map((c) => c.covers)).toEqual([3, 3])
  })
  it('gera plano válido dentro do orçamento e das restrições', () => {
    const p = profile({ budget: 280, equipment: ['fogao', 'microondas'] })
    const { plan, cost, warnings } = generatePlan(p, cat, 1, { rng: seeded(42) })
    expect(plan.slots).toHaveLength(14)
    expect(cost).toBeLessThanOrEqual(280)
    expect(warnings).toEqual([])
    for (const s of plan.slots) if (s.kind === 'cook') expect(whyNot(cat.recipes[s.recipeId], p, cat)).toBeNull()
    const ids = plan.slots.flatMap((s) => (s.kind === 'cook' ? [s.recipeId] : []))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('avisa quando o orçamento é impossível', () => {
    const { warnings, cost } = generatePlan(profile({ budget: 40, adults: 4 }), cat, 1, { rng: seeded(1) })
    expect(cost).toBeGreaterThan(40)
    expect(warnings[0]).toMatch(/acima do seu teto/)
  })
  it('"cozinhar uma vez, comer duas" estende e recolhe as sobras', () => {
    const { plan } = generatePlan(profile({ leftovers: false, cookDays: 7, meals: ['jantar'] }), cat, 1, { rng: seeded(3) })
    const p3 = setCovers(plan, 0, 3)
    expect(p3.slots[0]).toMatchObject({ kind: 'cook', covers: 3 })
    expect(p3.slots[1]).toEqual({ kind: 'leftover', of: 0 })
    expect(p3.slots[2]).toEqual({ kind: 'leftover', of: 0 })
    expect(p3.slots[3].kind).toBe('cook')
    const p1 = setCovers(p3, 0, 1)
    expect(p1.slots[1].kind).toBe('free')
    const cost3 = planCost(p3, profile(), cat, 1), cost1 = planCost(p1, profile(), cat, 1)
    expect(cost3).toBeGreaterThan(cost1)
  })
  it('trocar a sobra troca o preparo de origem; limpar libera as sobras', () => {
    const { plan } = generatePlan(profile(), cat, 1, { rng: seeded(5) })
    const swapped = setRecipe(plan, 1, 'canja')
    expect(swapped.slots[0]).toMatchObject({ kind: 'cook', recipeId: 'canja' })
    const cleared = clearSlot(swapped, 1)
    expect(cleared.slots[0].kind).toBe('free')
    expect(cleared.slots[1].kind).toBe('free')
  })
  it('opções de troca são equivalentes e não repetem pratos do plano', () => {
    const p = profile()
    const { plan } = generatePlan(p, cat, 1, { rng: seeded(9) })
    const opts = swapOptions(plan, 0, p, cat, 1)
    expect(opts.length).toBeGreaterThan(0)
    const used = new Set(plan.slots.flatMap((s) => (s.kind === 'cook' ? [s.recipeId] : [])))
    for (const o of opts) expect(used.has(o.recipe.id)).toBe(false)
    expect(Math.abs(opts[0].costDelta)).toBeLessThan(4)
  })
})

describe('preços reais de Chapecó', () => {
  it('aplica o preço coletado e guarda a origem', () => {
    const bra = makeCatalog([], [], 'brasao')
    const arroz = bra.ingredients['arroz']
    expect(arroz.priceSource?.market).toBe('brasao')
    expect(arroz.priceSource?.product).toMatch(/arroz/i)
    expect(arroz.buy.kind).toBe('pack')
    // o catálogo sem mercado continua com a estimativa
    expect(cat.ingredients['arroz'].priceSource).toBeUndefined()
  })
  it('ingrediente sem preço coletado cai na estimativa', () => {
    const com = makeCatalog([], [], 'comper')
    const semPreco = Object.values(com.ingredients).filter((i) => !i.priceSource)
    expect(semPreco.length).toBeGreaterThan(0)
    expect(semPreco[0].buy).toEqual(cat.ingredients[semPreco[0].id].buy)
  })
  it('preços coletados são plausíveis (R$/kg)', () => {
    for (const m of ['brasao', 'comper']) {
      const c = makeCatalog([], [], m)
      for (const ing of Object.values(c.ingredients)) {
        if (!ing.priceSource || ing.staple) continue
        const perKg = ing.buy.kind === 'pack' ? (ing.buy.price / ing.buy.size) * 1000 : ing.buy.pricePerKg
        expect(perKg, `${m}/${ing.id} ${ing.priceSource.product}`).toBeGreaterThan(1)
        expect(perKg, `${m}/${ing.id} ${ing.priceSource.product}`).toBeLessThan(250)
      }
    }
  })
  it('gera plano com preços do Brasão dentro do orçamento', () => {
    const bra = makeCatalog([], [], 'brasao')
    const p = profile({ market: 'brasao', budget: 300 })
    const { cost, warnings } = generatePlan(p, bra, 1, { rng: seeded(7) })
    expect(cost).toBeLessThanOrEqual(300)
    expect(warnings).toEqual([])
    // custo muda conforme o mercado
    expect(recipeStats(bra.recipes['frango-acebolado'], bra).cost).not.toBeCloseTo(recipeStats(cat.recipes['frango-acebolado'], cat).cost, 1)
  })
})

describe('receitas da comunidade (API-receitas)', () => {
  const base = { id: 1, tipo: 'salgado', link_imagem: '' }
  it('lê ingredientes separados por vírgula e passos numerados, sem tratar o título como ingrediente', () => {
    const c = analyze({ ...base, receita: 'Risoto de Cogumelos', ingredientes: '200g de champignon fatiado, 2 xícaras de arroz, 1 cebola picada, 50g de manteiga, sal a gosto', modo_preparo: '1. Refogue a cebola na manteiga. 2. Junte o arroz e o champignon. 3. Vá colocando água quente até ficar cremoso.' }, cat)
    expect(c.parsed.title).toBe('Risoto de Cogumelos')
    expect(c.parsed.steps).toHaveLength(3)
    expect(c.parsed.items.filter((i) => i.ingredientId === 'cogumelo')).toHaveLength(1)
    expect(isUsable(c)).toBe(true)
  })
  it('descarta receitas sem quantidades (custo viraria chute) e doces', () => {
    const semQtd = analyze({ ...base, receita: 'Tournedos', ingredientes: 'Bife de vitela, Foie Gras, Funghi, Nozes, Sal e pimenta', modo_preparo: '1. Grelhe. 2. Sirva.' }, cat)
    expect(isUsable(semQtd)).toBe(false)
    const doce = analyze({ ...base, tipo: 'doce', receita: 'Bolo', ingredientes: '2 xícaras de farinha, 3 ovos, 1 xícara de açúcar', modo_preparo: '1. Misture. 2. Asse.' }, cat)
    expect(isUsable(doce)).toBe(false)
  })
})

describe('clássicos brasileiros', () => {
  it('estão no catálogo e o gerador prefere comida brasileira', () => {
    expect(BR_RECIPES.length).toBeGreaterThanOrEqual(30)
    let br = 0, total = 0
    for (let seed = 1; seed <= 20; seed++) {
      const { plan } = generatePlan(profile({ budget: 400 }), cat, 1, { rng: seeded(seed) })
      for (const s of plan.slots) if (s.kind === 'cook') { total++; if (cat.recipes[s.recipeId].source?.kind !== 'dataset') br++ }
    }
    expect(br / total).toBeGreaterThan(0.6)
  })
})

describe('marmitas e preparo em lote', () => {
  it('toda receita marcada na lista de preparo existe', () => {
    for (const id of Object.keys(PREP)) expect(cat.recipes[id], id).toBeDefined()
  })
  it('há marmitas fit suficientes (proteína alta, calorias controladas)', () => {
    const fit = FIT_RECIPES.filter((r) => isFit(recipeStats(r, cat)))
    expect(fit.length).toBeGreaterThanOrEqual(15)
  })
  it('modo marmita: poucos dias de cozinha, até 5 refeições só com pratos que congelam', () => {
    const p = profile({ mealPrep: true, leftovers: true, cookDays: 2, meals: ['almoco', 'jantar'], budget: 500 })
    for (let seed = 1; seed <= 10; seed++) {
      const { plan } = generatePlan(p, cat, 1, { rng: seeded(seed) })
      const cooks = plan.slots.flatMap((s) => (s.kind === 'cook' ? [s] : []))
      expect(cooks.length).toBe(2)
      for (const s of cooks) {
        const r = cat.recipes[s.recipeId]
        expect(r.prep, r.id).toBeDefined()
        if (s.covers > 3) expect(r.prep, r.id).toBe('congela')
      }
      expect(cooks.reduce((a, s) => a + s.covers, 0)).toBe(10)
    }
  })
  it('trocar um prato de freezer por um de geladeira limita a 3 refeições', () => {
    const p = profile({ mealPrep: true, cookDays: 2 })
    const { plan } = generatePlan(p, cat, 1, { rng: seeded(2) })
    const i = plan.slots.findIndex((s) => s.kind === 'cook' && s.covers > 3)
    const naoCongela = Object.values(cat.recipes).find((r) => r.prep === 'marmita')!
    const swapped = placeAt(plan, i, naoCongela.id, maxCoversFor(naoCongela))
    expect(swapped.slots[i]).toMatchObject({ kind: 'cook', covers: 3 })
  })
})

describe('receitas inspiradas em livros', () => {
  it('toda receita de livro credita a fonte e não perde prioridade no cardápio', () => {
    expect(BOOK_RECIPES.length).toBeGreaterThanOrEqual(40)
    for (const r of BOOK_RECIPES) {
      expect(r.source?.kind, r.id).toBe('livro')
      expect(r.source?.url, r.id).toMatch(/^https:\/\//)
      expect(r.source?.dataset, r.id).toBeTruthy()
    }
  })
})

describe('receitas adaptadas do Zenodo', () => {
  it('têm crédito da fonte e licença', () => {
    for (const r of EXTRA_RECIPES) {
      expect(r.source?.license, r.id).toBe('ODbL 1.0')
      expect(r.source?.url, r.id).toMatch(/^https:\/\/www\.allrecipes\.com\//)
    }
  })
})

describe('formatação', () => {
  it('mostra unidades naturais', () => {
    const I = cat.ingredients
    expect(formatAmount(I['ovo'], 150)).toBe('3 ovos')
    expect(formatAmount(I['cebola'], 300)).toBe('2 cebolas')
    expect(formatAmount(I['alho'], 10)).toBe('2 dentes')
    expect(formatAmount(I['sal'], 8)).toBe('a gosto')
    expect(formatAmount(I['arroz'], 300)).toBe('300 g')
    expect(formatAmount(I['leite'], 1200)).toBe('1,2 L')
  })
})

describe('importação', () => {
  const caption = `Frango cremoso da air fryer 🔥
Ingredientes:
- 500g de peito de frango em cubos
- 1 cebola picada
- 2 dentes de alho
- 1 caixinha de creme de leite
- 1/2 xícara de queijo parmesão ralado
- 2 colheres de sopa de azeite
- Sal e pimenta a gosto
- 1 pitada de noz-moscada
Modo de preparo:
1. Tempere o frango com sal, alho e pimenta.
2. Leve à air fryer por 15 minutos a 200 graus.
3. Misture o creme de leite com o parmesão e cubra o frango.
Rende 3 porções
#receita #airfryer`

  it('extrai título, ingredientes, passos, porções e aparelhos', () => {
    const p = parseRecipeText(caption, cat)
    expect(p.title).toBe('Frango cremoso da air fryer')
    expect(p.servings).toBe(3)
    expect(p.steps).toHaveLength(3)
    expect(p.equip).toContain('airfryer')
    const byId = Object.fromEntries(p.items.filter((i) => i.ingredientId).map((i) => [i.ingredientId, i.g]))
    expect(byId['peito-frango']).toBe(500)
    expect(byId['cebola']).toBe(150)
    expect(byId['alho']).toBe(10)
    expect(byId['creme-leite']).toBe(200)
    expect(byId['parmesao']).toBe(45)
    expect(byId['azeite']).toBeGreaterThan(25)
    expect(byId['sal']).toBeDefined()
    const unknown = p.items.find((i) => !i.ingredientId)
    expect(unknown?.name).toMatch(/noz-moscada/)
  })

  it('ignora título genérico do app que compartilhou', () => {
    expect(parseRecipeText('Panqueca de banana\n2 ovos', cat, { title: 'TikTok' }).title).toBe('Panqueca de banana')
    expect(parseRecipeText('2 ovos', cat, { title: 'Bolo da vó' }).title).toBe('Bolo da vó')
  })

  it('vira receita com ingrediente desconhecido de preço a definir', () => {
    const { recipe, newIngredients } = toRecipe(parseRecipeText(caption, cat), cat)
    expect(recipe.imported).toBe(true)
    expect(recipe.protein).toBe('frango')
    expect(recipe.equip).toContainEqual(['forno', 'airfryer'])
    expect(newIngredients).toHaveLength(1)
    expect(newIngredients[0].unknown).toBe(true)
    const cat2 = makeCatalog(newIngredients, [recipe])
    expect(recipeStats(recipe, cat2).unknown).toBe(1)
    expect(recipeStats(recipe, cat2).vegetarian).toBe(false)
  })
})
