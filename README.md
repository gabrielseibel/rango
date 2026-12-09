# Rango

Cardápio da semana + lista de compras dentro do orçamento, para a cozinha brasileira.
PWA mobile-first (React + Vite + TypeScript). Os dados ficam só no aparelho (localStorage).

Plano de produto e negócio: [PLANO.md](PLANO.md).

## O que já funciona

- **Onboarding de calibração**: dieta, objetivos, alergias, ingredientes proibidos, adultos/crianças,
  orçamento, rede de mercado, eletrodomésticos, dias de cozinha, sobras e dia de planejar.
- **Gerador de cardápio** (`src/engine/planner.ts`): escolhe pratos compatíveis (aparelhos, dieta,
  alergias), varia a proteína e faz busca local até caber no orçamento (custo real de compra, com embalagens).
- **Cozinhar uma vez, comer duas**: cada preparo rende 1–3 refeições; as quantidades e o custo se recalculam.
- **Troca rápida**: sugestões equivalentes em custo, calorias e proteína.
- **Lista de compras**: soma tudo, converte em unidades de compra reais (pacote 1 kg, dúzia, 3 cebolas, 600 g),
  agrupa por corredor (ordem editável), mostra a barra de orçamento e permite marcar "já tenho" e compartilhar pelo WhatsApp.
- **Importar receita**: cole a legenda/descrição de um vídeo ou use o *Compartilhar* do Android
  (Web Share Target). O parser local (`src/engine/importer.ts`) reconhece quantidades, unidades caseiras,
  ingredientes da base, passos, porções e aparelhos.
- **Modo cozinha** com tela sempre acesa (Wake Lock API).
- **Paywall simulado**: prévia → teste de 7 dias → oferta de saída de 25%. Nenhuma cobrança é feita.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes do motor (vitest)
npm run build      # gera dist/ com service worker
```

Gancho de depuração no navegador: `window.__rango` (`state`, `dispatch`, `cat`, `regenerate`).

## Dados

- `src/data/ingredients.ts`: preço médio estimado (R$, dez/2026), embalagem de compra, nutrição por 100 g, alérgenos e sinônimos.
- `src/data/recipes.ts` + `src/data/recipes-br.ts`: receitas brasileiras escritas pelo Rango (4 porções de base): o prato feito
  (arroz, feijão e ovo; bife a cavalo; fígado acebolado; bisteca com farofa), comida de panela (picadinho, frango ensopado,
  vaca atolada, carreteiro, tropeiro, virado à paulista), massas e forno (lasanha à bolonhesa, nhoque, cachorro-quente de molho),
  sopas e pratos do Sul (frango com polenta, sopa de capeletti). O custo e os macros são derivados dos ingredientes.
- `src/data/recipes-classicos.ts`: mais clássicos (bife rolê, rocambole, carne louca, costelinha com mandioca, fricassê,
  empadão, lasanha de frango, carne de sol com macaxeira, arrumadinho, paçoca de carne seca, peixe com pirão…).
- `src/data/recipes-fit.ts`: marmitas fit e meal prep (frango desfiado com batata-doce, strogonoff fit com iogurte,
  escondidinho de batata-doce, almôndegas de frango, curry com arroz de couve-flor, tapioca, crepioca…).
- `src/data/recipes-livros.ts`: 43 receitas inspiradas em livros brasileiros: Livro de Receitas Rede Varejão,
  Receitas da Vovó (Fasul), e-books Minha Receita da Seara (Receitas Rápidas e Fáceis; 10 Receitas na Airfryer) e
  Livro de Receitas Airfryer Philips Walita. Dos livros vieram só a ideia do prato e os ingredientes; quantidades
  e modo de preparo foram escritos pelo Rango, com crédito em cada receita. Doces, petiscos e pratos que repetiam
  o catálogo ficaram de fora. Os dois livros do FlipHTML5 (só imagens, origem comercial incerta) não foram usados,
  e o do SlideShare é o mesmo livro da Walita do archive.org.
- `src/data/mealprep.ts`: como cada prato aguenta o preparo em lote: `marmita` (3 dias na geladeira) ou `congela`
  (até 3 meses no freezer; pode render até 5 refeições).
- **Modo marmita** (perfil → "Faço marmitas para a semana"): cozinha 1–2 vezes, só pratos que aguentam geladeira/freezer,
  e preparos de até 5 refeições quando o prato congela. O app mostra quantas porções vão para o freezer.
- O gerador de cardápio dá preferência às receitas brasileiras; as adaptações de bases estrangeiras entram com peso menor.
- Filtros na aba Receitas: Fit (≥30 g de proteína, ≤650 kcal, ≥27% das calorias da proteína), Marmita, Até 30 min, Até R$ 7.
- `src/data/precos-chapeco.json`: **preços reais de Chapecó/SC**, um produto de referência por ingrediente,
  lidos dos sites do Brasão (loja Avenida) e do Comper (Chapecó Sul). Ingredientes sem preço coletado
  usam a estimativa e aparecem como "estimado" na lista.

### Atualizar os preços de Chapecó

```bash
python scripts/coletar_brasao.py    # páginas de categoria do Brasão (respeita o robots.txt: não usa /busca)
python scripts/montar_precos.py     # casa produtos ↔ ingredientes e gera src/data/precos-chapeco.json
```

O Comper monta as páginas no navegador e depende da loja escolhida. A coleta foi feita com Playwright
(loja "Sul - 293" selecionada, só as páginas `/categorias/...`, que o robots.txt permite) e salva em
`scripts/raw/comper.json`. Os arquivos brutos em `scripts/raw/` não vão para o git.

Regra de escolha: entre os produtos que batem com o ingrediente e têm embalagem parecida com a do app,
usa o 1º quartil de preço por kg, com o preço normal (sem promoção de clube).

Preços e macros são **estimativas**. A fase 2 (backend com IA para links de vídeo e preços reais via NFC-e) está descrita no PLANO.md.

## Mais receitas (fontes analisadas)

| Fonte | O que é | Usada? |
|---|---|---|
| [API-receitas](https://github.com/DenilsonRabelo/API-receitas) | API em PT-BR (93 receitas; parte gerada por IA, sem licença no repo) | **Sim, consultada ao vivo** na aba *Comunidade*: só entram salgadas com ≥75% dos ingredientes reconhecidos, ≥70% com quantidade e ≥2 passos (hoje 5 de 93). A rota de **gerar** receitas exige login do autor + servidor Ollama, então não é usada. |
| [Culinary Recipes Dataset](https://zenodo.org/records/15169428) (Zenodo) | 50.510 receitas do Allrecipes, estruturadas, **ODbL 1.0** | **Sim: 43 receitas adaptadas** em `src/data/recipes-extra.ts` (banco derivado sob ODbL). Só fatos (ingredientes, proporções, aparelhos); modo de preparo reescrito em português. Seleção: `scripts/zenodo_candidatos.py`. |
| [Better Recipes for a Better Life](https://www.kaggle.com/datasets/thedevastator/better-recipes-for-a-better-life) (Kaggle) | Receitas do Allrecipes (CSV de 1,7 MB), marcada CC0 | Não: mesmo conteúdo-fonte do Zenodo (Allrecipes) e o download exige conta Kaggle. |
| [Recipe Ingredients Dataset](https://www.kaggle.com/datasets/kaggle/recipe-ingredients-dataset) / [whats-cooking](https://github.com/gdmarmerola/whats-cooking) | Só lista de ingredientes + culinária (competição de classificação) | Não: sem quantidades nem modo de preparo. |
| [Recipe Box (eightportions)](https://eightportions.com/datasets/Recipes/) | 125 mil receitas raspadas de sites, sem licença | Não: sem licença para redistribuir. |
| [Food Recipes](https://www.kaggle.com/datasets/sarthak71/food-recipes) (Kaggle) | 8 mil receitas indianas | Não: sem quantidades. |
| [recipe-macros-scraper](https://github.com/harrisonfaulkner/recipe-macros-scraper) | Ferramenta (link → macros via USDA), sem licença | Não no PWA. Ideia útil para a fase 2: as bibliotecas que ela usa (`recipe-scrapers`, `ingredient-parser`) servem para importar por link no backend. |
