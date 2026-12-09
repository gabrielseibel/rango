import type { Profile, Recipe } from './types'

/** Uma criança come ~60% de uma porção de adulto. */
export const KID_FACTOR = 0.6
/** Comida pronta dura até 3 dias na geladeira. */
export const MAX_COVERS = 3
/** Pratos que congelam bem podem render até 5 refeições (o resto vai para o freezer). */
export const MAX_COVERS_FREEZER = 5

export const maxCoversFor = (recipe: Pick<Recipe, 'prep'> | undefined) => (recipe?.prep === 'congela' ? MAX_COVERS_FREEZER : MAX_COVERS)

export const peopleEquivalent = (p: Pick<Profile, 'adults' | 'kids'>) => Math.max(1, p.adults + KID_FACTOR * p.kids)

/** Fator de escala da receita para alimentar `people` por `covers` refeições. */
export const scaleFor = (recipe: Recipe, people: number, covers: number) => (people * covers) / (recipe.servings || 1)
