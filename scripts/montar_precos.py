"""Casa os produtos coletados (scripts/raw/*.json) com os ingredientes do Rango
e gera src/data/precos-chapeco.json.

Para cada ingrediente e mercado escolhe um produto "de referência": o 1º quartil de preço por kg
entre os que batem com as regras e têm embalagem parecida com a do app (econômico, mas sem pegar
só a marca mais barata da gôndola). O preço usado é o normal, sem preço de clube/fidelidade.

Uso: python scripts/montar_precos.py
"""
import json
import re
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
RAW = RAIZ / 'scripts' / 'raw'
SAIDA = RAIZ / 'src' / 'data' / 'precos-chapeco.json'


def norm(s: str) -> str:
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', s.replace('ã£o', 'ao').replace('/', ' ')).strip()


# ingrediente: (regex que precisa casar, regex proibida, forma de venda, embalagem de referência em g)
# forma: 'pack' = embalagem com peso no nome; 'kg' = vendido por quilo; 'ovo' = cartela;
#        'un' = vendido por unidade sem peso no nome (maço, pé): 1 unidade = embalagem de referência
ERVAS_SECAS = r'desidrat|seco|flocos|carol|kitano|dcheffe|q-vita|br spices|bombay'
R = {
    'arroz': (r'^arroz .*(tipo 1|t1|branco|agulh|polido)', r'parboil|integral|arbori|basmati|negro|vermelho|risot|paella|galinha|pronto|cateto|japones|7 cereais', 'pack', 1000),
    'feijao': (r'^feijao (carioca|cores)|^feijao .*carioca', r'pronto|vapor|cozido|tropeiro|caldo', 'pack', 1000),
    'feijao-preto': (r'^feijao .*preto', r'pronto|vapor|cozido|feijoada|caldo', 'pack', 1000),
    'feijao-corda': (r'^feijao .*(fradinho|corda|caupi)', r'pronto|vapor|cozido', 'pack', 1000),
    'lentilha': (r'^lentilha', r'vapor|cozid|pronta|salada|massa', 'pack', 500),
    'grao-de-bico': (r'^grao[- ]de[- ]bico', r'vapor|cozid|lata|conserva|farinha|massa|snack|crocante', 'pack', 500),
    'grao-de-bico-lata': (r'^grao[- ]de[- ]bico.*(vapor|cozid|lata|conserva)', r'farinha|snack', 'pack', 240),
    'macarrao': (r'^(macarrao|massa|espaguete).*(espaguete|spaghetti|parafuso|penne|talharim|fusilli)', r'integral|instant|lamen|miojo|nissin|arroz|grao|legume|sem gluten|caseiro|fresc|recheado', 'pack', 500),
    'macarrao-argolinha': (r'^(macarrao|massa).*(argol|letrinha|ave maria|padre nosso|sopa|conchinha)', r'instant|lamen|integral', 'pack', 500),
    'farinha-trigo': (r'^farinha de trigo', r'integral|bolo|pastel|pizza|fermento|panko', 'pack', 1000),
    'farinha-rosca': (r'farinha de rosca|panko', r'', 'pack', 500),
    'farinha-mandioca': (r'farinha de mandioca', r'temperada|farofa', 'pack', 500),
    'flocao': (r'flocao|farinha de milho flocada|cuscuz', r'pronto|marroquino|sabor|arroz', 'pack', 500),
    'aveia': (r'^aveia', r'barra|bebida|mingau|leite|cookie', 'pack', 250),
    'fermento': (r'fermento (em po|quimico)|fermento .*(royal|fleischmann|dr\.? oetker).*po', r'biologico|seco|fresco|instant', 'pack', 100),
    'amido-milho': (r'^amido de milho|maisena|maizena', r'creme|tratamento|cabelo|skala|mascara|doce|biscoito|bolacha|rosquinha', 'pack', 200),
    'oleo': (r'^oleo de soja', r'spray', 'pack', 900),
    'azeite': (r'^azeite.*(extra virgem|oliva)', r'spray|tempero|aromatizado|trufa|dende|sache|composto|blend|oregano|alho|ervas', 'pack', 500),
    'sal': (r'^sal (refinado|iodado|fino|lebre|cisne|zizo)|^sal .*refinado', r'grosso|churrasco|light|rosa|marinho|parrilla|temperado|sache|unidades', 'pack', 1000),
    'acucar': (r'^acucar (refinado|cristal)', r'mascavo|demerara|confeit|organico|light', 'pack', 1000),
    'pimenta-do-reino': (r'pimenta[- ]do[- ]reino', r'molho|grao|cominho', 'pack', 50),
    'paprica': (r'paprica', r'', 'pack', 50),
    'cominho': (r'cominho', r'pimenta|tempero|mix', 'pack', 40),
    'curry': (r'\bcurry\b', r'molho|pasta|ketchup|macarrao|nissin|lamen|instant|frango', 'pack', 40),
    'acafrao': (r'acafrao|curcuma', r'', 'pack', 40),
    'oregano': (r'^oregano|^condimento.*oregano', r'azeite|molho|tempero', 'pack', 10),
    'molho-tomate': (r'^(molho de tomate|passata|polpa de tomate)', r'pizza|bolonhesa|pesto|pimenta|ervas finas|picante|azeitona', 'pack', 340),
    'milho-lata': (r'^milho (verde|em conserva)|^milho .*(lata|sache|conserva)', r'pipoca|creme|canjica|cozido|espiga|congelad|lata 2', 'pack', 170),
    'ervilha-lata': (r'^ervilha.*(lata|sache|conserva|verde)', r'partida|seca|congelad|torta', 'pack', 170),
    'atum': (r'^atum', r'pate|salada|light pate|grelhado', 'pack', 170),
    'leite-coco': (r'leite de coco', r'\bpo\b|bebida|condensado', 'pack', 200),
    'batata-palha': (r'batata palha', r'', 'pack', 120),
    'shoyu': (r'shoyu|molho de soja', r'tare|teriyaki|gengibre', 'pack', 150),
    'amendoim': (r'^amendoim', r'casca|pasta|pacoca|doce|japones|cobert|chocolate|mix|apimentado|picante|churrasco', 'pack', 200),
    'dende': (r'(azeite|oleo) de dende|dende', r'', 'pack', 200),
    'vinagre': (r'^vinagre (de alcool|branco|de vinho)', r'balsamico|maca|arroz|ervas|tempero', 'pack', 750),
    'mostarda': (r'^mostarda', r'semente|grao|em po|mel', 'pack', 200),
    'ketchup': (r'^ketchup|^catchup', r'picante|sache', 'pack', 380),
    'cogumelo': (r'champignon|cogumelo paris', r'seco|fresco|shimeji|shitake|molho', 'pack', 100),
    'alho': (r'^alho( nacional| roxo| branco| kg|$)', r'poro|frito|desidratado|pasta|tempero|pao|granulado|triturado|sal', 'kg', None),
    'cebola': (r'^cebola( branca| nacional| kg| amarela| pera| embalada| importada| argentina|$)', r'roxa|frita|desidratada|crispy|conserva|cebolinha|creme', 'kg', None),
    'cebola-roxa': (r'^cebola roxa', r'conserva|desidratada', 'kg', None),
    'tomate': (r'^tomate( longa vida| salada| italiano| kg| carmem| debora|$)', r'cereja|grape|seco|pele|molho|pelado|extrato|conserva|sweet|organic', 'kg', None),
    'batata': (r'^batat(a|inha)( batatinha)?( lavada| monalisa| inglesa| asterix| rosa| kg| comum| in natura|$)', r'doce|palha|frita|congelad|chips|baroa|salsa|organic', 'kg', None),
    'batata-doce': (r'^batata[- ]doce', r'chips|palha|organic|bandeja|chip', 'kg', None),
    'mandioca': (r'(mandioca|aipim|macaxeira)', r'farinha|frita|chips|polvilho|fecula|palito|sagu|bolo|mistura|biscoito|pao', 'pack', 1000),
    'cenoura': (r'^cenoura( kg| comum| nacional|$)', r'organic|baby|ralada|cubos', 'kg', None),
    'abobrinha': (r'^abobrinha( italiana| menina| verde| kg|$)', r'organic|recheada', 'kg', None),
    'berinjela': (r'^berinjela', r'conserva|pasta|organic', 'kg', None),
    'abobora': (r'^abobora (cabotia|cabotian|japonesa|kabutia|moranga|paulista)|^abobora( kg|$)', r'organic|doce|cubos|pescoco', 'kg', None),
    'brocolis': (r'^brocolis', r'congelad|\bcong\b|organic', 'un', 400),
    'couve': (r'^couve( manteiga| folha| mc|$)', r'flor|bruxelas|organic|picada', 'un', 200),
    'alface': (r'^alface( crespa| americana| lisa| mimosa|$)', r'organic|hidrop.*roxa|bandeja|bdj', 'un', 300),
    'pepino': (r'^pepino( comum| japones| salada| kg|$)', r'conserva|organic|bandeja', 'kg', None),
    'pimentao': (r'^pimentao( verde| vermelho| amarelo| kg|$)', r'conserva|organic|bandeja', 'kg', None),
    'quiabo': (r'^quiabo', r'conserva', 'kg', None),
    'banana-terra': (r'banana (da terra|terra|comprida)', r'chips|frita', 'kg', None),
    'limao': (r'^limao( tahiti| taiti| comum| kg|$)', r'siciliano|cravo|suco|organic|concentrado', 'kg', None),
    'cheiro-verde': (r'^(cheiro[- ]verde|salsinha|salsa (crespa|lisa)|cebolinha)', ERVAS_SECAS + r'|alho|conserva|vidro', 'un', 100),
    'coentro': (r'^coentro', ERVAS_SECAS + r'|semente|grao|\bpo\b', 'un', 100),
    'gengibre': (r'^gengibre', r'\bpo\b|conserva|bala|\bcha\b|ralado|pasta', 'kg', None),
    'pao-frances': (r'pao frances|pao de sal|cacetinho', r'congelad|integral|mini', 'kg', None),
    'pao-hamburguer': (r'pao (de |para )?hamburguer', r'australiano|integral|mini', 'pack', 240),
    'tortilha': (r'rap ?10|tortilha|tortilla|pao folha', r'chips|doritos|nacho', 'pack', 240),
    'peito-frango': (r'(file|peito).* frango|frango.*(file|peito)', r'osso|coxa|sobrecoxa|empanad|cozid|desfiad|defumad|fatiad|temperad|grelhad|nugget|steak|hamburg|almondeg|embutido', 'kg', None),
    'sobrecoxa': (r'(sobrecoxa|coxa e sobre)', r'temperad|empanad|assa facil|frango facil|sem osso|passarinho', 'kg', None),
    'carne-moida': (r'carne moida|moido (de |bovino)?(patinho|acem|primeira|segunda)|patinho moido|acem moido', r'almondega|hamburg|pronta|temperad|soja', 'kg', None),
    'patinho': (r'^(bife de )?patinho|^carne .*patinho|alcatra|coxao mole', r'moid|almondega|bombom|picanha|suin|porco|frango|osso', 'kg', None),
    'acem': (r'^acem|^carne .*acem|paleta bovina|musculo', r'moid|suin|porco|osso', 'kg', None),
    'calabresa': (r'^linguica( tipo)? calabresa|^calabresa', r'pizza|pao|mortadela|salame|frango|lasanha|mac |chesse|cheese|esfiha|pastel|salgad|fatiad', 'pack', 500),
    'bacon': (r'^bacon|toucinho defumado', r'cubos 1kg|pao|batata|chips|maionese|frita|salgadinho|tempero|\bpo\b', 'pack', 250),
    'tilapia': (r'tilapia|file de merluza|file de pescada|merluza', r'empanad|steak|isca|temperad|nugget|hamburg', 'kg', None),
    'camarao': (r'camarao', r'empanad|seco|temperado|molho|pastel|salgadinho|bobo', 'pack', 400),
    'ovo': (r'^ovos? .*(branco|vermelho|extra|grande|caipira)|^ovos?( |$)', r'codorna|pascoa|chocolate|conserva|\bpo\b|liquid|cozido|pasteuriz|integral', 'ovo', 600),
    'leite': (r'^leite .*(uht|integral|longa vida)|^leite (integral|uht)', r'\bpo\b|condensado|fermentado|coco|semidesnat|desnat|zero lactose|sem lactose|chocolate|achocolat|c12|kit|garrafa|organic|a2', 'pack', 1000),
    'creme-leite': (r'^creme de leite', r'fresco|light|zero lactose|sem lactose|\bpo\b|chantilly', 'pack', 200),
    'manteiga': (r'^manteiga', r'ghee|garrafa|cacau|amendoim|pao|biscoito|light', 'pack', 200),
    'requeijao': (r'^requeijao', r'light|zero|sem lactose|biscoito|bisnaga|pao|cheddar|catupiry', 'pack', 200),
    'mucarela': (r'(mussarela|mucarela|mozarela)', r'bufala|light|zero lactose|palito|nozinho|bolinha|pizza|empanad|sem lactose|vegan', 'kg', None),
    'parmesao': (r'(parmesao|queijo ralado)', r'vegano|vegan|pedaco|peca|fracionado|kg', 'pack', 50),
    'queijo-coalho': (r'^queijo coalho', r'cubos|espeto|pop cheese|picante', 'pack', 400),
    'ricota': (r'^ricota|queijo ricota', r'creme de ricota|temperada|defumada', 'pack', 300),
    'tofu': (r'^tofu', r'hamburg|empan', 'pack', 250),
    # clássicos brasileiros
    'carne-seca': (r'carne seca|charque|jerked', r'desfiad.*pronta|pastel|farofa|escondidinho|patê', 'pack', 500),
    'costela': (r'^costela (bovina|janela|minga|de boi|ripa|gaucha|bov)|^costela( kg|$)', r'suin|porco|defumad|temperad|sem osso.*fatiada', 'kg', None),
    'figado': (r'^figado( bovino| de boi| bov| kg|$)', r'frango|galinha|suin', 'kg', None),
    'linguica-toscana': (r'linguica (toscana|de pernil|suina|frescal|tipo toscana)', r'calabresa|defumad|frango|cuiabana|apimentada', 'kg', None),
    'salsicha': (r'^salsicha', r'frango|peru|vegana|vegetal|light|lata|conserva|cocktail|viena', 'pack', 500),
    'presunto': (r'^presunto', r'parma|cru\b|peru|tender|defumad', 'kg', None),
    'bisteca': (r'^bisteca( suina| de porco| kg|$)|^bisteca suina', r'bovina|boi|temperad', 'kg', None),
    'lombo': (r'^lombo( suino| de porco| kg|$)', r'bovino|defumad|canadense|temperad|fatiad|empanad|cubos|airfryer', 'kg', None),
    'sardinha': (r'^sardinha( fresca| inteira| eviscerada| limpa| espalmada| kg|$)', r'lata|conserva|oleo|molho|enlatada', 'kg', None),
    'sardinha-lata': (r'^sardinha .*(oleo|molho|tomate|lata|conserva)', r'pate|patê', 'pack', 125),
    'fuba': (r'^fuba|farinha de milho (fina|amarela)', r'pronta|bolo|biscoito|frita|congelad|flocada|cuscuz', 'pack', 1000),
    'trigo-quibe': (r'trigo .*(quibe|kibe)|bulgur', r'', 'pack', 500),
    'hortela': (r'^hortela', ERVAS_SECAS + r'|karpinski|bala|\bcha\b|chiclete|essencia|seca|licor|pastilha', 'un', 50),
    'repolho': (r'^repolho( verde| branco| kg|$)', r'roxo|organic|conserva|picado|bandeja|ralado', 'kg', None),
    'chuchu': (r'^chuchu', r'conserva', 'kg', None),
    'banana': (r'^banana (prata|caturra|nanica|catarina|branca|da prata)', r'terra|chips|passa|doce|desidrat|congelad|bala', 'kg', None),
    'maionese': (r'^maionese', r'light|vegana|temperad|alho|verde|bacon|sache|limao|ervas|zero|azeite|picante', 'pack', 500),
    'massa-lasanha': (r'massa (para |p |de )?lasanha|lasanha .*(massa|seca|pre-cozida)', r'pronta|congelad|bolonhesa|frango|queijos|presunto|sadia|seara|perdigao', 'pack', 500),
    'pao-cachorro': (r'pao (para |de )?(cachorro|hot ?dog)', r'integral|mini', 'pack', 400),
    'capeletti': (r'capeletti|cappelletti|agnolini', r'molho|sopa pronta', 'pack', 500),
    'ervilha-seca': (r'^ervilha (seca|partida|verde seca)|^ervilha .*partida', r'lata|conserva|sache|congelad|torta|snack', 'pack', 500),
    # fit / meal prep
    'arroz-integral': (r'^arroz .*integral', r'7 cereais|negro|vermelho|cateto|parboil.*integral.*grao|risot|instant|pronto|biscoito|bolacha', 'pack', 1000),
    'goma-tapioca': (r'goma (de |para )?tapioca|tapioca (hidratada|pronta)|^tapioca', r'farinha de tapioca|biscoito|chips|sagu|flocos|granulada', 'pack', 500),
    'couve-flor': (r'^couve[- ]flor', r'congelad|organic|conserva', 'un', 600),
    'vagem': (r'^vagem', r'conserva|congelad', 'kg', None),
    'beterraba': (r'^beterraba( kg|$)', r'conserva|organic|ralada|cozida|chips', 'kg', None),
    'espinafre': (r'^espinafre', r'congelad|organic|massa|creme', 'un', 300),
    'mandioquinha': (r'mandioquinha|batata (baroa|salsa)', r'chips|palha|organic|congelad', 'kg', None),
    'iogurte': (r'^iogurte .*natural|^iogurte natural', r'grego|desnatado|zero|morango|mel|coco|sabor|bebida|light|c/ ?6|polpa', 'pack', 170),
    'queijo-minas': (r'queijo minas (frescal|padrao)|^queijo minas|queijo frescal', r'light|zero|sem lactose|curado|meia cura', 'pack', 500),
    'costelinha': (r'costelinha (suina|de porco)|costela suina', r'defumad|temperad|barbecue|bbq|pronta', 'kg', None),
    'pao-forma': (r'^pao de forma|^pao (para )?sanduiche', r'sem gluten|zero|sem casca|mini|integral 18|graos', 'pack', 500),
}

SIZE = re.compile(r'(\d+(?:[.,]\d+)?)\s*(kg|kilo|quilo|g|gr|grs|gramas|l|lt|lts|litros?|ml)\b')
OVOS = re.compile(r'(\d+)\s*(?:un|unid|unidades|ovos)\b|\bc\s*(\d+)\b|\bcom (\d+)\b|duzia|dz')
VENDIDO_POR_KG = re.compile(r'\b(kg|quilo)$')


def tamanho_g(nome_n: str):
    """Peso/volume da embalagem em gramas (ml ≈ g), ou None."""
    m = SIZE.findall(nome_n)
    if not m:
        return None
    num, uni = m[-1]
    v = float(num.replace(',', '.'))
    if uni in ('kg', 'kilo', 'quilo', 'l', 'lt', 'lts', 'litro', 'litros'):
        v *= 1000
    return v if v > 0 else None


def por_quilo_pelo_nome(nome_n: str) -> bool:
    """"Tomate Italiano Kg" é preço por kg; "Arroz 1kg" não."""
    return bool(VENDIDO_POR_KG.search(nome_n)) and not SIZE.search(nome_n)


def carregar():
    produtos = []
    b = json.loads((RAW / 'brasao.json').read_text(encoding='utf-8'))
    for p in b['produtos']:
        n = norm(p['nome'])
        produtos.append({'mercado': 'brasao', 'nome': p['nome'], 'preco': p['preco'], 'promo': p.get('preco_promo'),
                         'por_kg': p.get('unidade') == 'kg' or por_quilo_pelo_nome(n), 'url': p.get('url'), 'cat': p.get('departamento') or ''})
    c = json.loads((RAW / 'comper.json').read_text(encoding='utf-8'))
    for cat, v in c['categorias'].items():
        if not v.get('chapeco'):
            continue
        for it in v['items']:
            if not it.get('nome') or not it.get('precos'):
                continue
            n = norm(it['nome'])
            # quando há 2 preços, o menor é o do clube de fidelidade: usamos o normal
            preco = max(it['precos'])
            hort = cat.startswith(('hortifruti/legumes', 'hortifruti/frutas', 'hortifruti/ervas'))
            avulso = hort and not SIZE.search(n) and not re.search(r'\b(mc|maco|un|unidade|bandeja|pe)\b', n)
            produtos.append({'mercado': 'comper', 'nome': it['nome'], 'preco': preco, 'promo': min(it['precos']) if len(it['precos']) > 1 else None,
                             'por_kg': por_quilo_pelo_nome(n) or re.search(r'\bkg\b', n) is not None and not SIZE.search(n) or avulso,
                             'url': 'https://www.comper.com.br/categorias/' + cat, 'cat': cat})
    return produtos, {'brasao': b, 'comper': c}


def escolher(regra, candidatos):
    inc, exc, forma, ref = regra
    achados = []
    for p in candidatos:
        n = norm(p['nome'])
        if not re.search(inc, n) or (exc and re.search(exc, n)):
            continue
        if p.get('cat', '').lower().startswith('rotisseria'):
            continue
        g = tamanho_g(n)
        if forma == 'kg':
            if p['por_kg']:
                achados.append({**p, 'preco_kg': p['preco'], 'tamanho': None})
            elif g and g >= 300:  # bandeja de 500 g, pacote de 1 kg congelado…
                achados.append({**p, 'preco_kg': p['preco'] / g * 1000, 'tamanho': g})
        elif forma == 'un':
            if g:
                achados.append({**p, 'preco_kg': p['preco'] / g * 1000, 'tamanho': g})
            elif not p['por_kg']:
                achados.append({**p, 'preco_kg': p['preco'] / ref * 1000, 'tamanho': ref})
        elif forma == 'ovo':
            m = OVOS.search(n)
            q = next((int(x) for x in (m.groups() if m else []) if x), 12 if m else None)
            if q and 6 <= q <= 30:
                achados.append({**p, 'preco_kg': p['preco'] / (q * 50) * 1000, 'tamanho': q * 50, 'unidades': q})
        elif g:
            achados.append({**p, 'preco_kg': p['preco'] / g * 1000, 'tamanho': g})
        elif p['por_kg']:
            achados.append({**p, 'preco_kg': p['preco'], 'tamanho': None})
    if not achados:
        return None
    if forma in ('pack', 'ovo', 'un') and ref:
        parecidos = [a for a in achados if a['tamanho'] and 0.4 <= a['tamanho'] / ref <= 2.6]
        if parecidos:
            achados = parecidos
    # descarta valores absurdos (erro de cadastro) comparando com a mediana
    achados.sort(key=lambda a: a['preco_kg'])
    med = achados[len(achados) // 2]['preco_kg']
    sensatos = [a for a in achados if a['preco_kg'] >= med * 0.35] or achados
    return sensatos[(len(sensatos) - 1) // 4], len(achados)


def main():
    produtos, raw = carregar()
    saida = {
        'cidade': 'Chapecó/SC',
        'mercados': {
            'brasao': {'nome': 'Brasão Supermercados', 'loja': 'Avenida', 'site': 'https://www.brasao.com.br/avenida', 'coletado_em': raw['brasao']['coletado_em']},
            'comper': {'nome': 'Comper', 'loja': 'Chapecó Sul (Palmital)', 'site': 'https://www.comper.com.br', 'coletado_em': raw['comper']['coletado_em']},
        },
        'precos': {'brasao': {}, 'comper': {}},
    }
    faltando = {'brasao': [], 'comper': []}
    for mercado in ('brasao', 'comper'):
        cand = [p for p in produtos if p['mercado'] == mercado]
        for ing, regra in R.items():
            r = escolher(regra, cand)
            if not r:
                faltando[mercado].append(ing)
                continue
            a, n = r
            item = {'produto': a['nome'], 'preco': round(a['preco'], 2), 'opcoes': n, 'url': a['url']}
            if a['tamanho'] and regra[2] != 'kg':
                item['tamanho_g'] = round(a['tamanho'])
            else:
                item['preco_kg'] = round(a['preco_kg'], 2)
            if a.get('unidades'):
                item['unidades'] = a['unidades']
            saida['precos'][mercado][ing] = item
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding='utf-8')
    for m in ('brasao', 'comper'):
        print(f"{m}: {len(saida['precos'][m])}/{len(R)} ingredientes; faltam: {', '.join(faltando[m])}")


if __name__ == '__main__':
    main()
