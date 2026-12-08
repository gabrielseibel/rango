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
- `src/data/recipes.ts`: receitas brasileiras com 4 porções de base. O custo e os macros são derivados dos ingredientes.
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
