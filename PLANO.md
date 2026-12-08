# Rango — plano de produto e negócio (v0, dez/2026)

> Cardápio da semana + lista de compras dentro do orçamento, pensado para a cozinha brasileira.
> Referência de mercado: Herbi (Tempo Labs, 2026). Os números do Herbi abaixo vêm do material
> de pesquisa colado na conversa, não foram verificados.

## 1. Tese

O Herbi provou que existe demanda por "me diga o que cozinhar e quanto vai custar"
(~70 mil downloads e ~US$ 18–20 mil de MRR poucos meses após o lançamento, segundo a pesquisa).
A lacuna aberta é exatamente o Brasil:

| Lacuna do Herbi | Resposta do Rango |
|---|---|
| Interface em inglês, mercados UK/EUA | 100% PT-BR, preços em R$, redes brasileiras (Atacadão, Assaí, Carrefour, Pão de Açúcar, mercado de bairro) |
| Catálogo pequeno, troca repetida esgota | Catálogo de comida brasileira de verdade (arroz e feijão, marmita, cuscuz, baião, moqueca) + importação |
| Cultura de "dinner" | Cultura de **almoço + janta**, e a regra local "a janta vira a marmita de amanhã" |

**Promessa em uma frase:** "Diga quanto pode gastar e o que tem na cozinha; a gente monta a semana e a lista do mercado."

## 2. Público inicial (beachhead)

1. **Casais e famílias jovens (25–40), classe B/C**, que sentem o mercado subir e pedem delivery por cansaço.
2. **Marmiteiros fitness**: meal prep de domingo, foco em proteína e custo por marmita.
3. Depois: estudantes e quem mora sozinho (orçamento curto, poucos eletrodomésticos: o filtro de aparelhos é decisivo aqui).

## 3. Escopo

### MVP (este repositório, PWA)
- Onboarding de calibração: dieta, alergias, ingredientes proibidos, adultos/crianças, orçamento,
  rede de mercado, eletrodomésticos, dias de cozinha, sobras.
- Gerador de cardápio semanal (almoço/janta) que respeita orçamento, aparelhos e restrições.
- "Cozinhar uma vez, comer duas": cada prato rende 1–3 refeições, recalculando quantidades e custo.
- Troca rápida (swap) por pratos equivalentes em custo e macros.
- Lista de compras consolidada em **unidades de compra reais** (pacote de 1 kg, dúzia, maço),
  agrupada por corredor, com barra de orçamento ao vivo e "já tenho em casa".
- Importar receita: menu Compartilhar do Android (Web Share Target) e colar legenda/descrição; parser local.
- Modo cozinha com tela sempre acesa (Wake Lock).
- Paywall simulado (prévia → teste de 7 dias → oferta de saída de 25%), sem cobrança real.
- Dados só no aparelho (localStorage), sem conta.

### Fase 2 (precisa de backend)
- **Importação por IA**: servidor (Node ou FastAPI) que recebe o link, baixa legenda/descrição, transcreve
  o áudio e usa um LLM (Claude) para estruturar ingredientes, passos e macros. O parser local do MVP vira fallback.
- **Preços reais**: base própria alimentada por (a) cupons fiscais NFC-e escaneados pelos usuários
  (QR Code da SEFAZ traz itens e preços: crowdsourcing legal e regional), (b) catálogos públicos de redes.
  Hoje os preços são médias estimadas × fator da rede.
- Push semanal ("sexta, 17h: aprove o cardápio da semana") via Web Push / FCM.
- Contas + sincronização (casal compartilhando a mesma lista).
- Empacotar como app de loja (Capacitor sobre o mesmo código, ou Expo) + **RevenueCat** para assinaturas.

### Fase 3
- Carrinho direto em mercado online / apps de entrega de mercado (afiliado: receita extra sem anúncio).
- Despensa inteligente (o que sobrou da semana passada entra no plano seguinte).
- Plano família com perfis (criança, intolerância de um só membro).

## 4. Monetização

Modelo 100% assinatura, sem anúncios, com hard paywall depois da prévia personalizada.

**Ajuste para o Brasil:** R$ 29,90–49,90/mês, como sugere a especificação, é caro para o bolso brasileiro
(Netflix básico custa menos). Proposta inicial para teste A/B:

| Plano | Preço | Equivalente/mês |
|---|---|---|
| Mensal | R$ 19,90 | — |
| **Anual (âncora)** | **R$ 119,90** | R$ 9,99 |
| Oferta de saída (anual −25%) | R$ 89,90 | R$ 7,49 |

- Lojas cobram 15% (Small Business Program da Apple/Google até US$ 1 mi/ano). Anual líquido ≈ R$ 102.
- Custo variável relevante: importação por IA (transcrição + LLM) na ordem de centavos por receita;
  limitar a ~30 importações/mês no plano pago cobre isso com folga.
- O ROI na tela de assinatura deve ser honesto e calculado com o perfil do usuário
  (refeições planejadas × preço médio de delivery − custo do plano), não um número fixo.

**Meta de sanidade:** 1.000 assinantes anuais ≈ R$ 8,5 mil de MRR líquido. Para chegar lá com
~5% de conversão install→pagante, são necessários ~20 mil installs: viável só com orgânico forte.

## 5. Aquisição e retenção

- **TikTok/Reels/Shorts (motor principal):** formatos "semana inteira com R$ 150 para 2 pessoas",
  "marmita da semana em 1h30 de domingo", "importei a receita viral e virou lista de compras".
  Publicar todo dia por 60 dias antes de pagar mídia.
- **Pago, depois de validar a conversão do paywall:** Meta Ads (organização financeira, meal prep,
  pais de primeira viagem) e Apple Search Ads ("cardápio semanal", "lista de compras").
- **Retenção:** ritual semanal (o app propõe a próxima semana no dia escolhido), modo cozinha,
  histórico de quanto foi economizado, lista compartilhada do casal (fase 2).

## 6. Métricas que importam

| Etapa | Métrica | Meta inicial |
|---|---|---|
| Ativação | Onboarding concluído / iniciado | > 70% |
| Paywall | Início de teste / viu o paywall | > 25% |
| Receita | Pagante / iniciou teste | > 35% |
| Hábito | Gerou ou aprovou o cardápio na semana 2 | > 50% dos pagantes |
| Uso real | Marcou ≥ 5 itens da lista como comprados | > 40% das semanas ativas |

## 7. Riscos

1. **Preço errado mata a confiança.** Se a lista diz R$ 180 e o caixa dá R$ 260, o usuário cancela.
   Mitigar: exibir sempre como estimativa, mostrar a margem e priorizar o crowdsourcing via NFC-e.
2. **Catálogo raso.** Foi a principal crítica ao Herbi. Meta: 150+ receitas brasileiras antes do lançamento pago.
3. **Disposição a pagar no Brasil.** Validar com fake-door (paywall com preço real e "lista de espera") antes de integrar cobrança.
4. **Plataformas de vídeo.** Extrair conteúdo do TikTok/Instagram depende de termos de uso e APIs instáveis;
   o fallback "colar a legenda" precisa continuar bom.
5. **Saúde.** Macros são estimativas; não fazer promessa médica/nutricional.

## 8. Próximos 30 dias

1. Semana 1: MVP PWA no ar (este repo) + 10 entrevistas com o público 1 e 2 usando o app na frente deles.
2. Semana 2: subir o catálogo para 100 receitas; medir a precisão de preço com 5 compras reais (cupom vs estimativa).
3. Semana 3: conteúdo diário no TikTok apontando para o PWA; paywall fake-door com os preços da seção 4.
4. Semana 4: decidir com dados se vale o backend de IA + loja (Capacitor + RevenueCat).
