"""Coleta preços públicos do Brasão Supermercados (loja Avenida, Chapecó/SC).

Lê só páginas de categoria, que o robots.txt do site permite (a /busca é proibida para robôs),
com pausa entre requisições. Saída: scripts/raw/brasao.json com nome, preço e unidade de cada produto.

Uso: python scripts/coletar_brasao.py
"""
import json
import re
import time
import urllib.request
from datetime import date
from pathlib import Path

LOJA = 'avenida'
BASE = f'https://www.brasao.com.br/{LOJA}'
DEPARTAMENTOS = [
    'cereais-18',
    'frutas-e-verduras-42',
    'acougue-resfriado-34',
    'acougue-congelado-29',
    'pas-resfriados-lacteos-massas-fiambreria-20',
    'mercearia-salgada-enlatado-e-conservas-3',
    'padaria-brasao-333',
    'matinais-59',
    'pas-congelados-sobremesa-pratos-prontos-mas-2694',
    'mercearia-doce-50',
]
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
PAUSA = 1.2

PROD = re.compile(r'\{"__typename":"EcommerceProduct",.*?"showcaseSale":(?:null|\{.*?\})\}')


def baixar(url: str) -> str:
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'pt-BR'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8', errors='replace')


def produtos(html: str):
    # os dados vêm num payload do Next.js com aspas escapadas
    s = html.replace('\\\\"', '"').replace('\\"', '"')
    total = re.search(r'"totalPages":(\d+)', s)
    itens = []
    for m in PROD.finditer(s):
        bloco = m.group(0)
        try:
            p = json.loads(bloco)
        except json.JSONDecodeError:
            continue
        itens.append({
            'id': p['id'],
            'nome': p['name'],
            'slug': p['slug'],
            'preco': p['price'],
            'preco_promo': p.get('priceWithDiscount') or None,
            'unidade': (p.get('unitOfMeasurement') or {}).get('abbreviation'),
            'departamento': p.get('department'),
            'url': f"{BASE}/produto/m/{p['slug']}-{p['modelId']}",
        })
    return itens, int(total.group(1)) if total else 1


def main():
    import sys
    out = Path(__file__).parent / 'raw' / 'brasao.json'
    deps = sys.argv[1:] or DEPARTAMENTOS
    vistos = {}
    if sys.argv[1:] and out.exists():  # coleta parcial: soma ao arquivo existente
        vistos = {p['id']: p for p in json.loads(out.read_text(encoding='utf-8'))['produtos']}
    for dep in deps:
        pagina, total = 1, 1
        while pagina <= total and pagina <= 40:
            url = f'{BASE}/{dep}' + (f'?page={pagina}' if pagina > 1 else '')
            try:
                itens, total = produtos(baixar(url))
            except Exception as e:  # noqa: BLE001
                print('falhou', url, e)
                break
            for it in itens:
                vistos[it['id']] = it
            print(f'{dep} p{pagina}/{total}: {len(itens)} itens (total {len(vistos)})')
            pagina += 1
            time.sleep(PAUSA)
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps({'loja': f'Brasão {LOJA.title()}', 'cidade': 'Chapecó/SC', 'coletado_em': date.today().isoformat(),
                               'fonte': BASE, 'produtos': list(vistos.values())}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('salvo', out, len(vistos))


if __name__ == '__main__':
    main()
