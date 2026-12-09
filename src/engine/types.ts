export type Aisle =
  | 'hortifruti'
  | 'padaria'
  | 'acougue'
  | 'laticinios'
  | 'mercearia'
  | 'congelados'
  | 'outros'

export type Allergen = 'gluten' | 'lactose' | 'ovo' | 'amendoim' | 'peixe' | 'frutos-do-mar' | 'soja'

/** Categoria de origem animal, usada para classificar dietas. */
export type Origin = 'carne' | 'peixe' | 'laticinio' | 'ovo'

export type Equipment = 'fogao' | 'forno' | 'airfryer' | 'microondas' | 'panela_eletrica' | 'liquidificador'

/** Como o item é comprado no mercado. Tudo internamente é em gramas (ml ≈ g). */
export type Buy =
  /** Embalagem fechada: compra-se em múltiplos de `size`. */
  | { kind: 'pack'; size: number; label: string; price: number }
  /** Vendido por kg, mas contado em unidades (cebola, tomate). */
  | { kind: 'unit'; unitG: number; pricePerKg: number; noun: [string, string] }
  /** Vendido por peso, arredondado para `step` gramas (carnes, frios). */
  | { kind: 'weight'; step: number; pricePerKg: number }

export interface Ingredient {
  id: string
  name: string
  aisle: Aisle
  /** kcal, proteína, carboidrato e gordura por 100 g. */
  per100: [number, number, number, number]
  buy: Buy
  /** Peso de 1 unidade em gramas (para ler "2 ovos", "1 cebola"). */
  unitG?: number
  /** Peso de 1 xícara em gramas. */
  cupG?: number
  origin?: Origin
  allergens?: Allergen[]
  /** Itens de despensa que a maioria já tem (sal, óleo, temperos). */
  staple?: boolean
  aliases?: string[]
  /** Ingrediente criado na importação e que não está na base. */
  unknown?: boolean
  /** De onde veio o preço, quando foi coletado no site de um mercado (senão é estimativa). */
  priceSource?: { market: string; product: string; url?: string }
}

export interface RecipeItem {
  id: string
  /** Gramas para `servings` porções. */
  g: number
  /** Texto original (receitas importadas). */
  note?: string
}

export type Protein = 'frango' | 'boi' | 'porco' | 'peixe' | 'ovo' | 'leguminosa' | 'queijo' | 'misto'

export interface Recipe {
  id: string
  name: string
  emoji: string
  servings: number
  minutes: number
  /** Cada item: um aparelho obrigatório, ou uma lista onde basta um deles. */
  equip: (Equipment | Equipment[])[]
  protein: Protein
  items: RecipeItem[]
  steps: string[]
  imported?: boolean
  sourceUrl?: string
  /** Preparo em lote: 'marmita' (3 dias na geladeira) ou 'congela' (rende até 5 refeições). */
  prep?: 'marmita' | 'congela'
  /** Receita adaptada de uma base aberta (crédito exigido pela licença). */
  source?: {
    title: string
    url: string
    /** Base de dados ou livro de onde veio a ideia. */
    dataset: string
    license?: string
    adaptation?: string
    /** 'dataset' = base estrangeira adaptada; 'livro' = livro de receitas brasileiro (inspiração). */
    kind?: 'dataset' | 'livro'
  }
}

export type Diet = 'onivoro' | 'vegetariano' | 'vegano'
export type Goal = 'sem_gluten' | 'low_carb' | 'proteico'
export type MealKind = 'almoco' | 'jantar'

export interface Profile {
  diet: Diet
  goals: Goal[]
  allergens: Allergen[]
  /** Ids de ingredientes que o usuário não come. */
  banned: string[]
  adults: number
  kids: number
  budget: number
  market: string
  equipment: Equipment[]
  meals: MealKind[]
  cookDays: number
  leftovers: boolean
  /** Faz marmitas da semana: cozinha pouco e congela porções. */
  mealPrep?: boolean
  /** 0 = domingo … 6 = sábado. */
  planDay: number
}

export type Slot =
  | { kind: 'cook'; recipeId: string; covers: number }
  | { kind: 'leftover'; of: number }
  | { kind: 'free' }

export interface Plan {
  createdAt: string
  /** Data (ISO) da segunda-feira da semana planejada. */
  weekStart: string
  meals: MealKind[]
  slots: Slot[]
}
