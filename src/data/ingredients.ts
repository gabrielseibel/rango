import type { Allergen, Aisle, Buy, Ingredient, Origin } from '../engine/types'

/*
 * Preços: médias estimadas de varejo em R$ (dez/2026), multiplicadas depois pelo fator da rede.
 * Nutrição: valores aproximados por 100 g do alimento cru (referência TACO/USDA).
 */

const pack = (size: number, label: string, price: number): Buy => ({ kind: 'pack', size, label, price })
const unit = (unitG: number, pricePerKg: number, one: string, many: string): Buy => ({
  kind: 'unit',
  unitG,
  pricePerKg,
  noun: [one, many],
})
const weight = (pricePerKg: number, step = 100): Buy => ({ kind: 'weight', step, pricePerKg })

interface Extra {
  unitG?: number
  cupG?: number
  origin?: Origin
  allergens?: Allergen[]
  staple?: boolean
  aliases?: string[]
}

const I = (
  id: string,
  name: string,
  aisle: Aisle,
  per100: [number, number, number, number],
  buy: Buy,
  extra: Extra = {},
): Ingredient => ({ id, name, aisle, per100, buy, ...extra })

const LACT: Extra = { origin: 'laticinio', allergens: ['lactose'] }

export const INGREDIENTS: Ingredient[] = [
  // Mercearia
  I('arroz', 'Arroz branco', 'mercearia', [358, 7.2, 78.8, 0.3], pack(1000, 'pacote 1 kg', 6.5), { cupG: 185, aliases: ['arroz agulhinha', 'arroz tipo 1'] }),
  I('feijao', 'Feijão carioca', 'mercearia', [329, 20, 61, 1.3], pack(1000, 'pacote 1 kg', 8), { cupG: 180, aliases: ['feijao'] }),
  I('feijao-preto', 'Feijão preto', 'mercearia', [324, 21, 58, 1.2], pack(1000, 'pacote 1 kg', 8.5), { cupG: 180 }),
  I('feijao-corda', 'Feijão-de-corda', 'mercearia', [329, 23, 60, 1.5], pack(1000, 'pacote 1 kg', 10.5), { cupG: 180, aliases: ['feijao fradinho', 'feijao verde'] }),
  I('lentilha', 'Lentilha', 'mercearia', [339, 23, 62, 0.8], pack(500, 'pacote 500 g', 9), { cupG: 190 }),
  I('grao-de-bico', 'Grão-de-bico', 'mercearia', [355, 21, 58, 5.4], pack(500, 'pacote 500 g', 11), { cupG: 200, aliases: ['grao de bico'] }),
  I('grao-de-bico-lata', 'Grão-de-bico cozido (lata)', 'mercearia', [164, 8.9, 27, 2.6], pack(240, 'lata 240 g drenado', 7.5)),
  I('macarrao', 'Macarrão espaguete', 'mercearia', [371, 13, 75, 1.5], pack(500, 'pacote 500 g', 5.5), { allergens: ['gluten'], aliases: ['espaguete', 'massa', 'penne', 'parafuso', 'talharim'] }),
  I('macarrao-argolinha', 'Macarrão argolinha', 'mercearia', [371, 13, 75, 1.5], pack(500, 'pacote 500 g', 5), { allergens: ['gluten'], aliases: ['macarrao de sopa', 'letrinha'] }),
  I('farinha-trigo', 'Farinha de trigo', 'mercearia', [360, 10, 75, 1.4], pack(1000, 'pacote 1 kg', 6), { cupG: 120, allergens: ['gluten'], aliases: ['farinha', 'trigo'] }),
  I('farinha-rosca', 'Farinha de rosca', 'mercearia', [395, 12, 76, 4], pack(500, 'pacote 500 g', 7), { cupG: 110, allergens: ['gluten'], aliases: ['farinha panko', 'panko'] }),
  I('farinha-mandioca', 'Farinha de mandioca', 'mercearia', [365, 1.6, 88, 0.3], pack(500, 'pacote 500 g', 6), { cupG: 150, aliases: ['farofa pronta'] }),
  I('flocao', 'Flocão de milho', 'mercearia', [360, 7, 79, 1.5], pack(500, 'pacote 500 g', 3.5), { cupG: 110, aliases: ['flocao de milho', 'farinha de cuscuz', 'milharina'] }),
  I('aveia', 'Aveia em flocos', 'mercearia', [394, 14, 67, 8.5], pack(250, 'caixa 250 g', 6.5), { cupG: 80, allergens: ['gluten'] }),
  I('fermento', 'Fermento químico', 'mercearia', [90, 0, 44, 0], pack(100, 'lata 100 g', 5.5), { aliases: ['fermento em po', 'fermento quimico'] }),
  I('amido-milho', 'Amido de milho', 'mercearia', [361, 0.6, 87, 0], pack(200, 'caixa 200 g', 5), { cupG: 130, aliases: ['maisena', 'maizena'] }),
  I('oleo', 'Óleo de soja', 'mercearia', [884, 0, 0, 100], pack(900, 'garrafa 900 ml', 8), { staple: true, cupG: 220, aliases: ['oleo vegetal', 'oleo de girassol', 'oleo de canola'] }),
  I('azeite', 'Azeite de oliva', 'mercearia', [884, 0, 0, 100], pack(500, 'vidro 500 ml', 32), { staple: true, cupG: 220, aliases: ['azeite extra virgem'] }),
  I('sal', 'Sal', 'mercearia', [0, 0, 0, 0], pack(1000, 'pacote 1 kg', 3), { staple: true, aliases: ['sal grosso', 'sal refinado'] }),
  I('acucar', 'Açúcar', 'mercearia', [387, 0, 100, 0], pack(1000, 'pacote 1 kg', 5), { staple: true, cupG: 180 }),
  I('pimenta-do-reino', 'Pimenta-do-reino', 'mercearia', [255, 11, 64, 3.3], pack(50, 'pote 50 g', 6), { staple: true, aliases: ['pimenta'] }),
  I('paprica', 'Páprica', 'mercearia', [282, 14, 54, 13], pack(50, 'pote 50 g', 6), { staple: true, aliases: ['paprica doce', 'paprica defumada'] }),
  I('cominho', 'Cominho', 'mercearia', [375, 18, 44, 22], pack(40, 'pote 40 g', 5), { staple: true }),
  I('curry', 'Curry', 'mercearia', [325, 14, 56, 14], pack(40, 'pote 40 g', 7), { staple: true }),
  I('acafrao', 'Açafrão-da-terra', 'mercearia', [312, 9.7, 67, 3.3], pack(40, 'pote 40 g', 5), { staple: true, aliases: ['curcuma', 'açafrao'] }),
  I('oregano', 'Orégano', 'mercearia', [265, 9, 69, 4.3], pack(10, 'sachê 10 g', 3), { staple: true }),
  I('molho-tomate', 'Molho de tomate', 'mercearia', [30, 1.4, 6, 0.2], pack(340, 'sachê 340 g', 3.5), { cupG: 240, aliases: ['passata', 'extrato de tomate', 'polpa de tomate'] }),
  I('milho-lata', 'Milho verde (lata)', 'mercearia', [90, 2.6, 17, 1.2], pack(170, 'lata 170 g drenado', 4.5), { cupG: 160, aliases: ['milho', 'milho verde'] }),
  I('ervilha-lata', 'Ervilha (lata)', 'mercearia', [74, 4.6, 13.4, 0.4], pack(170, 'lata 170 g drenado', 4), { cupG: 160, aliases: ['ervilha'] }),
  I('atum', 'Atum (lata)', 'mercearia', [190, 26, 0, 9], pack(170, 'lata 170 g', 9), { origin: 'peixe', allergens: ['peixe'], aliases: ['atum ralado', 'atum solido'] }),
  I('leite-coco', 'Leite de coco', 'mercearia', [170, 1, 3, 17], pack(200, 'vidro 200 ml', 6), { cupG: 240 }),
  I('batata-palha', 'Batata palha', 'mercearia', [560, 6, 50, 37], pack(120, 'pacote 120 g', 8)),
  I('shoyu', 'Shoyu', 'mercearia', [60, 5, 8, 0], pack(150, 'frasco 150 ml', 6), { allergens: ['gluten', 'soja'], aliases: ['molho de soja', 'molho shoyu'] }),
  I('amendoim', 'Amendoim torrado', 'mercearia', [567, 27, 20, 44], pack(200, 'pacote 200 g', 8), { cupG: 145, allergens: ['amendoim'] }),
  I('dende', 'Azeite de dendê', 'mercearia', [884, 0, 0, 100], pack(200, 'vidro 200 ml', 9), { aliases: ['dende'] }),
  I('mostarda', 'Mostarda', 'mercearia', [66, 4, 5, 3.5], pack(200, 'frasco 200 g', 6), { aliases: ['mostarda dijon'] }),
  I('ketchup', 'Ketchup', 'mercearia', [110, 1.2, 26, 0.1], pack(380, 'frasco 380 g', 9)),
  I('cogumelo', 'Champignon', 'mercearia', [25, 2, 3, 0.4], pack(100, 'vidro 100 g drenado', 9), { aliases: ['champignon', 'cogumelos', 'cogumelo paris'] }),
  I('ervilha-seca', 'Ervilha seca partida', 'mercearia', [341, 22, 60, 1.2], pack(500, 'pacote 500 g', 6.5), { cupG: 200, aliases: ['ervilha seca', 'ervilha partida'] }),
  I('arroz-integral', 'Arroz integral', 'mercearia', [360, 7.3, 77.5, 1.9], pack(1000, 'pacote 1 kg', 8), { cupG: 190, aliases: ['arroz integral'] }),
  I('goma-tapioca', 'Goma de tapioca', 'mercearia', [240, 0, 60, 0], pack(500, 'pacote 500 g', 8), { cupG: 130, aliases: ['tapioca', 'goma de tapioca', 'goma hidratada', 'polvilho hidratado'] }),
  I('fuba', 'Fubá', 'mercearia', [353, 7.2, 79, 1.9], pack(1000, 'pacote 1 kg', 6), { cupG: 120, aliases: ['fuba', 'farinha de milho fina', 'polenta', 'fuba mimoso'] }),
  I('trigo-quibe', 'Trigo para quibe', 'mercearia', [342, 12, 76, 1.3], pack(500, 'pacote 500 g', 7), { cupG: 140, allergens: ['gluten'], aliases: ['trigo para kibe', 'trigo para quibe', 'bulgur', 'trigo fino'] }),
  I('sardinha-lata', 'Sardinha (lata)', 'mercearia', [220, 25, 0, 13], pack(125, 'lata 125 g', 6), { origin: 'peixe', allergens: ['peixe'], aliases: ['sardinha em lata', 'sardinha em oleo', 'sardinha ao molho'] }),
  I('maionese', 'Maionese', 'mercearia', [302, 0.6, 7.9, 30], pack(500, 'pote 500 g', 12), { cupG: 230, origin: 'ovo', allergens: ['ovo'], aliases: ['maionese'] }),
  I('massa-lasanha', 'Massa para lasanha', 'mercearia', [371, 13, 75, 1.5], pack(500, 'pacote 500 g', 8), { allergens: ['gluten'], aliases: ['massa de lasanha', 'massa para lasanha', 'lasanha'] }),
  I('vinagre', 'Vinagre', 'mercearia', [18, 0, 0.6, 0], pack(750, 'garrafa 750 ml', 3.5), { staple: true }),

  // Hortifrúti
  I('alho', 'Alho', 'hortifruti', [113, 7, 24, 0.2], unit(40, 35, 'cabeça', 'cabeças'), { unitG: 5, staple: true, aliases: ['dente de alho', 'dentes de alho', 'alho picado'] }),
  I('cebola', 'Cebola', 'hortifruti', [39, 1.7, 8.9, 0.1], unit(150, 5, 'cebola', 'cebolas'), { unitG: 150, cupG: 160 }),
  I('cebola-roxa', 'Cebola roxa', 'hortifruti', [40, 1.1, 9.3, 0.1], unit(150, 7, 'cebola roxa', 'cebolas roxas'), { unitG: 150 }),
  I('tomate', 'Tomate', 'hortifruti', [15, 1.1, 3.1, 0.2], unit(120, 7, 'tomate', 'tomates'), { unitG: 120, cupG: 180, aliases: ['tomate italiano', 'tomate cereja'] }),
  I('batata', 'Batata', 'hortifruti', [64, 1.8, 14.7, 0], unit(170, 5.5, 'batata', 'batatas'), { unitG: 170, aliases: ['batata inglesa', 'batatas'] }),
  I('batata-doce', 'Batata-doce', 'hortifruti', [118, 1.3, 28, 0.1], unit(250, 5, 'batata-doce', 'batatas-doces'), { unitG: 250, aliases: ['batata doce'] }),
  I('mandioca', 'Mandioca', 'congelados', [151, 1.1, 36, 0.3], pack(1000, 'pacote 1 kg (congelada)', 11), { aliases: ['aipim', 'macaxeira'] }),
  I('cenoura', 'Cenoura', 'hortifruti', [34, 1.3, 7.7, 0.2], unit(120, 5, 'cenoura', 'cenouras'), { unitG: 120, cupG: 130 }),
  I('abobrinha', 'Abobrinha', 'hortifruti', [19, 1.1, 4.3, 0.1], unit(250, 6, 'abobrinha', 'abobrinhas'), { unitG: 250 }),
  I('berinjela', 'Berinjela', 'hortifruti', [20, 1.2, 4.4, 0.1], unit(300, 6, 'berinjela', 'berinjelas'), { unitG: 300 }),
  I('abobora', 'Abóbora cabotiá', 'hortifruti', [39, 1.4, 8.4, 0.1], weight(4, 500), { cupG: 140, aliases: ['abobora', 'jerimum', 'abobora japonesa', 'moranga'] }),
  I('brocolis', 'Brócolis', 'hortifruti', [25, 3.6, 4, 0.3], pack(400, 'unidade ~400 g', 7), { cupG: 90, aliases: ['brocolis ninja', 'brocolis'] }),
  I('couve', 'Couve', 'hortifruti', [27, 2.9, 4.3, 0.5], pack(200, 'maço', 4), { cupG: 40, aliases: ['couve manteiga'] }),
  I('alface', 'Alface', 'hortifruti', [11, 1.3, 1.7, 0.2], pack(300, 'pé de alface', 3.5), { unitG: 300, aliases: ['alface americana', 'alface crespa'] }),
  I('pepino', 'Pepino', 'hortifruti', [10, 0.9, 2, 0.1], unit(250, 5, 'pepino', 'pepinos'), { unitG: 250 }),
  I('pimentao', 'Pimentão', 'hortifruti', [21, 1.1, 4.9, 0.2], unit(150, 9, 'pimentão', 'pimentões'), { unitG: 150, aliases: ['pimentao vermelho', 'pimentao verde', 'pimentao amarelo'] }),
  I('quiabo', 'Quiabo', 'hortifruti', [30, 1.9, 6.4, 0.3], weight(12, 250)),
  I('banana-terra', 'Banana-da-terra', 'hortifruti', [128, 1.4, 33.7, 0.2], unit(250, 7, 'banana-da-terra', 'bananas-da-terra'), { unitG: 250, aliases: ['banana da terra', 'banana comprida'] }),
  I('limao', 'Limão', 'hortifruti', [32, 0.9, 11, 0.1], unit(100, 5, 'limão', 'limões'), { unitG: 100, aliases: ['limao taiti', 'suco de limao'] }),
  I('cheiro-verde', 'Cheiro-verde', 'hortifruti', [30, 2.8, 5, 0.6], pack(100, 'maço', 3), { aliases: ['salsinha', 'salsa', 'cebolinha', 'cheiro verde'] }),
  I('coentro', 'Coentro', 'hortifruti', [23, 2.1, 3.7, 0.5], pack(100, 'maço', 3)),
  I('gengibre', 'Gengibre', 'hortifruti', [80, 1.8, 18, 0.8], weight(20, 100)),
  I('couve-flor', 'Couve-flor', 'hortifruti', [23, 1.9, 4.5, 0.2], pack(600, 'unidade ~600 g', 8), { cupG: 110, aliases: ['couve flor', 'arroz de couve-flor'] }),
  I('vagem', 'Vagem', 'hortifruti', [25, 1.8, 5.4, 0.2], weight(14, 250), { cupG: 110, aliases: ['vagens', 'feijao vagem'] }),
  I('beterraba', 'Beterraba', 'hortifruti', [49, 1.9, 11, 0.1], unit(200, 6, 'beterraba', 'beterrabas'), { unitG: 200 }),
  I('espinafre', 'Espinafre', 'hortifruti', [16, 2, 2.6, 0.2], pack(300, 'maço', 5), { cupG: 30, aliases: ['espinafre'] }),
  I('mandioquinha', 'Mandioquinha', 'hortifruti', [80, 0.9, 19, 0.2], weight(14, 250), { cupG: 150, aliases: ['batata baroa', 'batata salsa', 'mandioquinha'] }),
  I('hortela', 'Hortelã', 'hortifruti', [40, 3.3, 8, 0.7], pack(50, 'maço', 3), { aliases: ['hortela'] }),
  I('repolho', 'Repolho', 'hortifruti', [17, 0.9, 3.9, 0.1], unit(1000, 4, 'repolho', 'repolhos'), { unitG: 1000, cupG: 70, aliases: ['repolho verde', 'repolho branco'] }),
  I('chuchu', 'Chuchu', 'hortifruti', [17, 0.7, 4.1, 0.1], unit(300, 5, 'chuchu', 'chuchus'), { unitG: 300 }),
  I('banana', 'Banana-prata', 'hortifruti', [98, 1.3, 26, 0.1], unit(100, 6, 'banana', 'bananas'), { unitG: 100, aliases: ['banana prata', 'banana nanica', 'banana caturra', 'bananas'] }),

  // Padaria
  I('pao-frances', 'Pão francês', 'padaria', [300, 8, 58, 3.1], unit(50, 16, 'pão', 'pães'), { unitG: 50, allergens: ['gluten'], aliases: ['pao', 'paozinho', 'pao de sal'] }),
  I('pao-forma', 'Pão de forma', 'padaria', [260, 9, 49, 3.5], pack(500, 'pacote 500 g', 8), { unitG: 25, allergens: ['gluten'], aliases: ['pao de forma', 'pao de sanduiche', 'pao integral'] }),
  I('pao-cachorro', 'Pão de cachorro-quente', 'padaria', [290, 9, 52, 4], pack(400, 'pacote 8 un', 9), { unitG: 50, allergens: ['gluten'], aliases: ['pao de cachorro quente', 'pao de hot dog', 'pao para hot dog'] }),
  I('pao-hamburguer', 'Pão de hambúrguer', 'padaria', [270, 9, 49, 4], pack(240, 'pacote 4 un', 9), { unitG: 60, allergens: ['gluten'], aliases: ['pao de hamburguer', 'pao brioche'] }),
  I('tortilha', 'Tortilha (rap10)', 'padaria', [300, 8, 50, 7], pack(240, 'pacote 6 un', 10), { unitG: 40, allergens: ['gluten'], aliases: ['rap10', 'tortilla', 'wrap', 'pao folha'] }),

  // Açougue e peixaria
  I('peito-frango', 'Peito de frango', 'acougue', [119, 21.5, 0, 3], weight(22), { origin: 'carne', aliases: ['frango', 'file de frango', 'peito de frango', 'sassami'] }),
  I('sobrecoxa', 'Sobrecoxa de frango', 'acougue', [215, 17, 0, 16], weight(14), { origin: 'carne', aliases: ['coxa', 'coxa e sobrecoxa', 'coxinha da asa'] }),
  I('carne-moida', 'Carne moída', 'acougue', [170, 20, 0, 10], weight(40), { origin: 'carne', aliases: ['carne moida', 'patinho moido', 'acem moido'] }),
  I('patinho', 'Patinho (bife)', 'acougue', [133, 21.7, 0, 4.5], weight(48), { origin: 'carne', aliases: ['bife', 'alcatra', 'contrafile', 'carne bovina'] }),
  I('acem', 'Acém', 'acougue', [180, 19, 0, 11], weight(38), { origin: 'carne', aliases: ['carne de panela', 'musculo', 'paleta'] }),
  I('calabresa', 'Linguiça calabresa', 'acougue', [330, 15, 2, 29], pack(500, 'pacote 500 g', 18), { origin: 'carne', aliases: ['linguica', 'calabresa', 'linguica calabresa'] }),
  I('bacon', 'Bacon', 'acougue', [450, 12, 1, 45], pack(250, 'pacote 250 g', 13), { origin: 'carne', aliases: ['toucinho', 'panceta'] }),
  I('carne-seca', 'Carne seca (charque)', 'acougue', [313, 27, 0, 22], pack(500, 'pacote 500 g', 28), { origin: 'carne', aliases: ['carne seca', 'charque', 'carne de sol', 'jabá'] }),
  I('costela', 'Costela bovina', 'acougue', [358, 16.7, 0, 31.8], weight(30), { origin: 'carne', aliases: ['costela', 'costela bovina', 'costela de boi', 'costela minga'] }),
  I('figado', 'Fígado bovino', 'acougue', [141, 20.7, 1.1, 5.4], weight(22), { origin: 'carne', aliases: ['figado', 'bife de figado', 'figado bovino'] }),
  I('linguica-toscana', 'Linguiça toscana', 'acougue', [296, 16, 1, 26], weight(26), { origin: 'carne', aliases: ['linguica toscana', 'linguica de pernil', 'linguica fresca', 'linguica suina'] }),
  I('costelinha', 'Costelinha suína', 'acougue', [256, 18, 0, 20], weight(25), { origin: 'carne', aliases: ['costelinha', 'costelinha de porco', 'costela suina'] }),
  I('bisteca', 'Bisteca suína', 'acougue', [200, 20, 0, 13], weight(24), { origin: 'carne', aliases: ['bisteca', 'bisteca suina', 'bisteca de porco', 'costeleta de porco'] }),
  I('lombo', 'Lombo suíno', 'acougue', [176, 22, 0, 9], weight(30), { origin: 'carne', aliases: ['lombo', 'lombo suino', 'lombo de porco', 'pernil'] }),
  I('sardinha', 'Sardinha fresca', 'acougue', [124, 21, 0, 4.5], weight(18), { origin: 'peixe', allergens: ['peixe'], aliases: ['sardinha', 'sardinhas', 'sardinha fresca'] }),
  I('tilapia', 'Filé de tilápia', 'acougue', [96, 20, 0, 1.7], weight(50), { origin: 'peixe', allergens: ['peixe'], aliases: ['tilapia', 'peixe', 'file de peixe', 'merluza', 'pescada'] }),

  // Congelados
  I('camarao', 'Camarão limpo', 'congelados', [90, 19, 0, 1], pack(400, 'pacote 400 g', 30), { origin: 'peixe', allergens: ['frutos-do-mar'], aliases: ['camaroes'] }),

  // Laticínios, frios e ovos
  I('ovo', 'Ovos', 'laticinios', [143, 13, 1.1, 9.5], pack(600, 'dúzia', 12), { unitG: 50, origin: 'ovo', allergens: ['ovo'], aliases: ['ovo', 'ovos', 'gema', 'clara'] }),
  I('leite', 'Leite', 'laticinios', [61, 3.2, 4.7, 3.3], pack(1000, 'caixa 1 L', 5.5), { cupG: 240, ...LACT, aliases: ['leite integral', 'leite desnatado'] }),
  I('creme-leite', 'Creme de leite', 'laticinios', [200, 2.5, 3.5, 20], pack(200, 'caixinha 200 g', 4), { cupG: 240, ...LACT, aliases: ['creme de leite'] }),
  I('manteiga', 'Manteiga', 'laticinios', [726, 0.9, 0.1, 82], pack(200, 'pote 200 g', 14), { cupG: 225, ...LACT, aliases: ['margarina'] }),
  I('requeijao', 'Requeijão', 'laticinios', [257, 9.6, 2.4, 23], pack(200, 'copo 200 g', 8), { cupG: 240, ...LACT, aliases: ['requeijao cremoso', 'cream cheese'] }),
  I('mucarela', 'Muçarela', 'laticinios', [330, 22.6, 3, 25], weight(50, 50), { cupG: 110, ...LACT, aliases: ['mussarela', 'mozarela', 'queijo', 'queijo prato', 'queijo ralado grosso'] }),
  I('parmesao', 'Queijo parmesão ralado', 'laticinios', [450, 36, 3, 30], pack(50, 'pacote 50 g', 7), { cupG: 90, ...LACT, aliases: ['parmesao', 'queijo ralado'] }),
  I('queijo-coalho', 'Queijo coalho', 'laticinios', [330, 26, 3, 24], pack(400, 'pacote 400 g', 22), { ...LACT, aliases: ['coalho'] }),
  I('ricota', 'Ricota', 'laticinios', [140, 12.6, 3.8, 8], pack(300, 'peça ~300 g', 9), { ...LACT }),
  I('iogurte', 'Iogurte natural', 'laticinios', [51, 4.1, 1.9, 3], pack(170, 'pote 170 g', 3.5), { cupG: 245, ...LACT, aliases: ['iogurte', 'iogurte natural', 'coalhada'] }),
  I('queijo-minas', 'Queijo minas frescal', 'laticinios', [264, 17.4, 3.2, 20.2], pack(500, 'peça ~500 g', 22), { ...LACT, aliases: ['queijo minas', 'minas frescal', 'queijo branco', 'queijo fresco'] }),
  I('salsicha', 'Salsicha', 'laticinios', [257, 12, 3, 22], pack(500, 'pacote 500 g', 10), { origin: 'carne', unitG: 50, aliases: ['salsicha', 'salsichas', 'salsicha hot dog'] }),
  I('presunto', 'Presunto', 'laticinios', [120, 15, 2, 5], weight(45, 50), { origin: 'carne', aliases: ['presunto', 'presunto cozido', 'presunto fatiado'] }),
  I('capeletti', 'Capeletti', 'laticinios', [290, 11, 45, 7], pack(500, 'pacote 500 g', 16), { origin: 'carne', allergens: ['gluten', 'ovo'], aliases: ['capeletti', 'cappelletti', 'agnolini'] }),
  I('tofu', 'Tofu', 'laticinios', [76, 8, 2, 4.5], pack(250, 'bandeja 250 g', 10), { allergens: ['soja'] }),
]

export const INGREDIENT_MAP: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]))
