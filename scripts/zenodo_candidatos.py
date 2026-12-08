"""Seleciona receitas do Culinary Recipes Dataset (Zenodo, ODbL) que o Rango consegue usar.

Fonte: Barba, P.; Canals, N. "Culinary Recipes Dataset", Zenodo, 2025. doi:10.5281/zenodo.15169428 (ODbL 1.0).

Usa só fatos estruturados (ingredientes, quantidades, porções, aparelhos). O modo de preparo
original NÃO é copiado: as receitas escolhidas ganham passos reescritos em português.

Critérios: prato principal/almoço/jantar/sopa, nota >= 4.3 com >= 25 avaliações, 2–10 porções,
todos os ingredientes relevantes casados com a base do Rango (temperos e caldos podem ficar de fora),
sem aparelho que o app não modela (grelha, panela lenta).

Uso: python scripts/zenodo_candidatos.py  →  scripts/raw/zenodo-candidatos.json
"""
import json
import pickle
import re
from fractions import Fraction
from pathlib import Path

RAW = Path(__file__).resolve().parent / 'raw'

# termo em inglês (contido na linha) → id do Rango. Ordem importa: o mais específico primeiro.
ALIASES = [
    (r'chicken breast|chicken tender|breast halves', 'peito-frango'),
    (r'chicken thigh|chicken leg|drumstick|chicken quarter', 'sobrecoxa'),
    (r'ground beef|ground chuck|lean beef|ground round|hamburger meat', 'carne-moida'),
    (r'sirloin|flank steak|skirt steak|round steak|top round|beef steak|cube steak|minute steak', 'patinho'),
    (r'chuck roast|stew meat|beef chuck|stewing beef|beef stew', 'acem'),
    (r'smoked sausage|kielbasa|linguica|andouille', 'calabresa'),
    (r'\bbacon\b', 'bacon'),
    (r'tilapia|\bcod\b|white fish|whitefish|fish fillet|pollock|haddock|catfish|swai', 'tilapia'),
    (r'shrimp|prawn', 'camarao'),
    (r'\btuna\b', 'atum'),
    (r'\beggs?\b', 'ovo'),
    (r'long[- ]grain rice|white rice|jasmine rice|uncooked rice|\brice\b', 'arroz'),
    (r'black beans', 'feijao-preto'),
    (r'pinto beans|kidney beans', 'feijao'),
    (r'black[- ]eyed peas', 'feijao-corda'),
    (r'lentil', 'lentilha'),
    (r'chickpea|garbanzo', 'grao-de-bico-lata'),
    (r'spaghetti|penne|linguine|fettuccine|rotini|macaroni|rigatoni|ziti|farfalle|bow tie|\bpasta\b|egg noodles', 'macarrao'),
    (r'all[- ]purpose flour|\bflour\b', 'farinha-trigo'),
    (r'bread crumbs|breadcrumbs|panko', 'farinha-rosca'),
    (r'cornstarch|corn starch', 'amido-milho'),
    (r'baking powder', 'fermento'),
    (r'rolled oats|quick oats|\boats\b', 'aveia'),
    (r'olive oil', 'azeite'),
    (r'vegetable oil|canola oil|cooking oil|\boil\b', 'oleo'),
    (r'\bsalt\b', 'sal'),
    (r'\bsugar\b', 'acucar'),
    (r'black pepper|ground pepper|pepper to taste|^pepper$|\bpepper\b(?! flakes)(?!s)', 'pimenta-do-reino'),
    (r'paprika', 'paprica'),
    (r'cumin', 'cominho'),
    (r'curry powder', 'curry'),
    (r'turmeric', 'acafrao'),
    (r'oregano', 'oregano'),
    (r'tomato sauce|crushed tomatoes|diced tomatoes|tomato puree|marinara|tomato paste|stewed tomatoes|canned tomatoes|whole peeled tomatoes', 'molho-tomate'),
    (r'whole kernel corn|\bcorn\b', 'milho-lata'),
    (r'\bpeas\b', 'ervilha-lata'),
    (r'coconut milk', 'leite-coco'),
    (r'soy sauce', 'shoyu'),
    (r'peanuts', 'amendoim'),
    (r'vinegar', 'vinagre'),
    (r'mustard', 'mostarda'),
    (r'ketchup', 'ketchup'),
    (r'mushroom', 'cogumelo'),
    (r'garlic', 'alho'),
    (r'red onion', 'cebola-roxa'),
    (r'onion', 'cebola'),
    (r'sweet potato|yam', 'batata-doce'),
    (r'potato', 'batata'),
    (r'tomato', 'tomate'),
    (r'cassava|yuca', 'mandioca'),
    (r'carrot', 'cenoura'),
    (r'zucchini', 'abobrinha'),
    (r'eggplant', 'berinjela'),
    (r'pumpkin|butternut|winter squash', 'abobora'),
    (r'broccoli', 'brocolis'),
    (r'collard|\bkale\b', 'couve'),
    (r'lettuce|romaine', 'alface'),
    (r'cucumber', 'pepino'),
    (r'bell pepper|green pepper|red pepper(?! flakes)|sweet pepper', 'pimentao'),
    (r'\bokra\b', 'quiabo'),
    (r'plantain', 'banana-terra'),
    (r'\blime|\blemon', 'limao'),
    (r'parsley|green onion|scallion|chives', 'cheiro-verde'),
    (r'cilantro|coriander leaves', 'coentro'),
    (r'ginger', 'gengibre'),
    (r'tortilla', 'tortilha'),
    (r'hamburger bun', 'pao-hamburguer'),
    (r'heavy cream|whipping cream|half-and-half|\bcream\b(?! cheese)(?! of)', 'creme-leite'),
    (r'cream cheese', 'requeijao'),
    (r'\bmilk\b', 'leite'),
    (r'butter|margarine', 'manteiga'),
    (r'parmesan|romano', 'parmesao'),
    (r'ricotta|cottage cheese', 'ricota'),
    (r'queso fresco|paneer|halloumi', 'queijo-coalho'),
    (r'mozzarella|cheddar|monterey jack|swiss cheese|provolone|colby|pepper jack|\bcheese\b', 'mucarela'),
    (r'\btofu\b', 'tofu'),
]

# Itens que podem ficar fora da receita do Rango sem descaracterizar (temperos, água, caldo).
IGNORAVEL = re.compile(
    r'\bwater\b|\bice\b|broth|stock|bouillon|cooking spray|thyme|basil|rosemary|chili powder|garlic powder|onion powder|cayenne|'
    r'red pepper flakes|crushed red pepper|italian seasoning|bay lea|nutmeg|cinnamon|allspice|cloves?\b(?! garlic)|worcestershire|hot sauce|'
    r'pepper sauce|seasoning|\bsage\b|\bdill\b|\bmint\b|marjoram|cilantro sprig|garnish|to taste|optional|fresh herbs|herbes|'
    r'smoked salt|kosher salt|sea salt|celery salt|garlic salt|seasoned salt|msg'
)

UNIDADES = {
    'cup': 'cup', 'cups': 'cup', 'c': 'cup',
    'tablespoon': 'tbsp', 'tablespoons': 'tbsp', 'tbsp': 'tbsp', 'tbs': 'tbsp',
    'teaspoon': 'tsp', 'teaspoons': 'tsp', 'tsp': 'tsp',
    'pound': 'lb', 'pounds': 'lb', 'lb': 'lb', 'lbs': 'lb',
    'ounce': 'oz', 'ounces': 'oz', 'oz': 'oz',
    'clove': 'clove', 'cloves': 'clove',
    'can': 'can', 'cans': 'can', 'jar': 'can', 'package': 'pkg', 'packages': 'pkg', 'packet': 'pkg', 'box': 'pkg',
    'pinch': 'pinch', 'dash': 'pinch', 'slice': 'slice', 'slices': 'slice', 'bunch': 'bunch', 'head': 'head', 'stalk': 'stalk',
    'quart': 'qt', 'quarts': 'qt', 'pint': 'pt', 'pints': 'pt', 'gram': 'g', 'grams': 'g', 'kilogram': 'kg', 'liter': 'l', 'ml': 'ml',
}

FRAC = {'½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8'}
QTY = re.compile(r'^\s*(\d+\s+\d+/\d+|\d+/\d+|\d+(?:\.\d+)?)(?:\s*(?:to|-)\s*(?:\d+\s+\d+/\d+|\d+/\d+|\d+(?:\.\d+)?))?')
PKG = re.compile(r'\((\d+(?:\.\d+)?)\s*(ounce|oz|pound|lb|gram|g)\)')

# Gramas por unidade/xícara para os ingredientes (aprox.).
UNIT_G = {'ovo': 50, 'cebola': 150, 'cebola-roxa': 150, 'tomate': 120, 'batata': 200, 'batata-doce': 250, 'cenoura': 70,
          'abobrinha': 250, 'berinjela': 400, 'pimentao': 150, 'limao': 70, 'tortilha': 40, 'pao-hamburguer': 60,
          'peito-frango': 200, 'sobrecoxa': 150, 'tilapia': 150, 'alho': 5, 'brocolis': 300, 'alface': 300, 'pepino': 250,
          'banana-terra': 250, 'abobora': 1200, 'couve': 200, 'cheiro-verde': 15, 'coentro': 30, 'gengibre': 15, 'cogumelo': 20,
          'calabresa': 250, 'bacon': 25}
CUP_G = {'arroz': 185, 'farinha-trigo': 125, 'farinha-rosca': 110, 'aveia': 90, 'acucar': 200, 'leite': 245, 'creme-leite': 240,
         'oleo': 220, 'azeite': 220, 'molho-tomate': 245, 'milho-lata': 165, 'ervilha-lata': 145, 'cebola': 160, 'tomate': 180,
         'pimentao': 150, 'cenoura': 130, 'batata': 150, 'mucarela': 113, 'parmesao': 100, 'ricota': 250, 'feijao-preto': 172,
         'feijao': 172, 'lentilha': 190, 'macarrao': 100, 'brocolis': 90, 'cogumelo': 70, 'cheiro-verde': 60, 'coentro': 16,
         'abobrinha': 125, 'couve': 60, 'alface': 50, 'manteiga': 227, 'shoyu': 255, 'leite-coco': 240, 'camarao': 150,
         'peito-frango': 140, 'carne-moida': 225, 'amendoim': 145, 'abobora': 140, 'grao-de-bico-lata': 165}
# Enlatados de grão vêm cozidos: equivalente em grão seco/drenado.
COZIDO_PARA_SECO = {'feijao-preto': 0.4, 'feijao': 0.4, 'feijao-corda': 0.4, 'lentilha': 0.45}


def qty(s: str):
    for k, v in FRAC.items():
        s = s.replace(k, ' ' + v)
    m = QTY.match(s)
    if not m:
        return None, s
    q = sum(Fraction(p) for p in m.group(1).split())
    return float(q), s[m.end():]


def casar(texto: str):
    t = texto.lower()
    for pat, iid in ALIASES:
        if re.search(pat, t):
            return iid
    return None


def gramas(iid: str, q: float, resto: str) -> float:
    r = resto.lower()
    pkg = PKG.search(r)
    words = re.sub(r'\(.*?\)', ' ', r).split()
    unit = next((UNIDADES[w.strip('.,')] for w in words[:2] if w.strip('.,') in UNIDADES), None)
    cup = CUP_G.get(iid, 200)
    dens = cup / 240
    if pkg and unit in ('can', 'pkg', None):
        n = float(pkg.group(1)) * {'ounce': 28.35, 'oz': 28.35, 'pound': 453.6, 'lb': 453.6, 'gram': 1, 'g': 1}[pkg.group(2)]
        g = q * n
        if unit == 'can' and iid in ('feijao-preto', 'feijao', 'feijao-corda', 'grao-de-bico-lata', 'milho-lata', 'ervilha-lata'):
            g *= 0.6  # drenado
        return g * COZIDO_PARA_SECO.get(iid, 1) if unit == 'can' else g
    g = {
        'cup': q * cup, 'tbsp': q * 15 * dens, 'tsp': q * 5 * dens, 'lb': q * 453.6, 'oz': q * 28.35, 'clove': q * 5,
        'pinch': q * 0.5, 'slice': q * (25 if iid == 'bacon' else 28), 'g': q, 'kg': q * 1000, 'ml': q * dens, 'l': q * 1000 * dens,
        'qt': q * 946 * dens, 'pt': q * 473 * dens, 'bunch': q * UNIT_G.get(iid, 100), 'head': q * UNIT_G.get(iid, 300),
        'stalk': q * 40, 'can': q * 400, 'pkg': q * 300,
    }.get(unit) if unit else q * UNIT_G.get(iid, 100)
    if unit == 'cup' and iid in COZIDO_PARA_SECO and 'cooked' in r:
        g *= COZIDO_PARA_SECO[iid]
    return g


EQUIP = [
    (r'oven|baking sheet|baking dish|casserole|roasting pan|broil', 'forno'),
    (r'air fryer', 'airfryer'),
    (r'microwave', 'microondas'),
    (r'blender|food processor|immersion', 'liquidificador'),
    (r'pressure cooker|instant pot|multi-cooker', 'panela_eletrica'),
    (r'skillet|saucepan|\bpot\b|\bpan\b|wok|dutch oven|stockpot|griddle', 'fogao'),
]
PROIBIDO = re.compile(r'\bgrill\b|slow cooker|smoker|crock|sous vide|deep fryer')


def main():
    rows = pickle.load(open(RAW / 'zenodo.pkl', 'rb'))
    vistos, out = set(), []
    for r in rows:
        cats = set(r['_cat'])
        if not cats & {'Dinner', 'Lunch', 'Soup', 'Entree'} or cats & {'Dessert', 'Drink', 'Cocktail', 'Beverage', 'Snack', 'Breakfast', 'Cake', 'Candy'}:
            continue
        try:
            nota, n_av = float(r['Rating Value'] or 0), float(r['Rating Count'] or 0)
            serv = int(re.match(r"\['(\d+)", r['Servings'] or '').group(1))
        except Exception:
            continue
        if nota < 4.3 or n_av < 25 or not 2 <= serv <= 10:
            continue
        impl = ' '.join(r['_imp']).lower()
        if PROIBIDO.search(impl):
            continue
        try:
            linhas = eval(r['Ingredients_Raw'])  # noqa: S307 - lista literal do próprio CSV
        except Exception:
            continue
        itens, faltou = {}, []
        for ln in linhas:
            low = ln.lower()
            iid = casar(re.sub(r',.*', '', low)) or casar(low)
            if IGNORAVEL.search(low) and iid not in ('alho', 'cebola', 'limao'):
                if not iid or iid in ('sal', 'pimenta-do-reino'):
                    if iid:
                        itens[iid] = itens.get(iid, 0) + 3
                    continue
            if not iid:
                faltou.append(ln)
                continue
            q, resto = qty(low)
            g = gramas(iid, q if q else 1, resto) if q else (3 if iid in ('sal', 'pimenta-do-reino') else gramas(iid, 1, low))
            itens[iid] = itens.get(iid, 0) + g
        if faltou or len(itens) < 3:
            continue
        nome = r['Name'].strip()
        chave = re.sub(r'[^a-z]', '', nome.lower())[:30]
        if chave in vistos:
            continue
        vistos.add(chave)
        equip = sorted({e for pat, e in EQUIP if re.search(pat, impl)}) or ['fogao']
        out.append({
            'nome': nome, 'url': r['URL'], 'nota': nota, 'avaliacoes': int(n_av), 'porcoes': serv,
            'tempo': int(float(r['Preparation Time'] or 0) + float(r['Cooking Time'] or 0)),
            'cozinha': r['_cui'], 'aparelhos': equip,
            'itens': {k: round(v) for k, v in itens.items()},
            'ingredientes_originais': linhas,
        })
    out.sort(key=lambda x: -(x['avaliacoes'] * (x['nota'] - 4)))
    (RAW / 'zenodo-candidatos.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    print(len(out), 'candidatas')


if __name__ == '__main__':
    main()
