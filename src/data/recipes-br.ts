/*
 * Clássicos do dia a dia brasileiro: o prato feito, a comida de vó, a marmita.
 * Receitas escritas pelo Rango (quantidades para 4 porções), sem cópia de fontes externas.
 */
import type { Equipment, Protein, Recipe } from '../engine/types'

type E = Equipment | Equipment[]
const ASSAR: E = ['forno', 'airfryer']
const PRESSAO: E = ['fogao', 'panela_eletrica']

const B = (
  id: string,
  name: string,
  emoji: string,
  minutes: number,
  equip: E[],
  protein: Protein,
  items: [string, number][],
  steps: string[],
): Recipe => ({ id: `br-${id}`, name, emoji, servings: 4, minutes, equip, protein, items: items.map(([id, g]) => ({ id, g })), steps })

const ARROZ: [string, number] = ['arroz', 300]
const FEIJAO: [string, number] = ['feijao', 250]
const SALADA: [string, number][] = [['alface', 200], ['tomate', 240], ['cebola', 75], ['vinagre', 15]]
const ARROZ_FEIJAO = 'Faça o arroz soltinho refogado no alho e o feijão temperado (ou use o da semana).'

export const BR_RECIPES: Recipe[] = [
  // ——— Prato feito ———
  B('arroz-feijao-ovo', 'Arroz, feijão, ovo frito e salada', '🍳', 40, ['fogao'], 'ovo',
    [['ovo', 400], ARROZ, FEIJAO, ...SALADA, ['oleo', 40], ['alho', 10], ['sal', 7]],
    [ARROZ_FEIJAO, 'Monte a salada de alface, tomate e cebola com vinagre, sal e um fio de óleo.', 'Frite os ovos em óleo bem quente, jogando o óleo por cima da gema até firmar a clara.', 'Sirva tudo junto: é o prato feito mais barato do Brasil.']),
  B('pf-frango', 'Prato feito de frango grelhado', '🍽️', 40, ['fogao'], 'frango',
    [['peito-frango', 600], ARROZ, FEIJAO, ...SALADA, ['limao', 50], ['alho', 10], ['oleo', 30], ['sal', 8]],
    [ARROZ_FEIJAO, 'Abra os filés, tempere com alho, limão e sal e deixe 15 min.', 'Grelhe em frigideira bem quente untada, 4 min de cada lado.', 'Sirva com arroz, feijão e salada.']),
  B('bife-milanesa', 'Bife à milanesa com arroz e feijão', '🥩', 45, ['fogao'], 'boi',
    [['patinho', 600], ['ovo', 100], ['farinha-trigo', 60], ['farinha-rosca', 150], ['oleo', 100], ARROZ, FEIJAO, ['alho', 10], ['limao', 50], ['sal', 8]],
    [ARROZ_FEIJAO, 'Bata os bifes bem finos e tempere com alho, limão e sal.', 'Passe na farinha de trigo, no ovo batido e na farinha de rosca, apertando.', 'Frite em óleo quente até dourar dos dois lados e escorra no papel.', 'Sirva com arroz, feijão e uma salada.']),
  B('bife-cavalo', 'Bife a cavalo', '🍳', 35, ['fogao'], 'boi',
    [['patinho', 600], ['ovo', 200], ARROZ, FEIJAO, ['cebola', 100], ['alho', 10], ['oleo', 40], ['sal', 7]],
    [ARROZ_FEIJAO, 'Tempere os bifes com alho e sal e frite em frigideira bem quente, 2 min de cada lado.', 'Na mesma frigideira, doure a cebola em rodelas.', 'Frite um ovo para cada bife e coloque por cima (é o "cavalo").']),
  B('figado-acebolado', 'Fígado acebolado', '🧅', 30, ['fogao'], 'boi',
    [['figado', 600], ['cebola', 300], ['alho', 10], ['limao', 50], ['vinagre', 15], ['oleo', 30], ARROZ, FEIJAO, ['sal', 7]],
    [ARROZ_FEIJAO, 'Tempere os bifes de fígado com alho, limão, vinagre e sal por 20 min.', 'Frite rapidamente em óleo quente, 1 min e meio de cada lado (passar do ponto endurece).', 'Na mesma frigideira, murche bastante cebola em rodelas e cubra o fígado.']),
  B('bisteca-farofa', 'Bisteca com farofa e couve', '🥩', 40, ['fogao'], 'porco',
    [['bisteca', 800], ['limao', 100], ['alho', 15], ['couve', 200], ['farinha-mandioca', 150], ['manteiga', 30], ['cebola', 100], ARROZ, FEIJAO, ['oleo', 30], ['sal', 8]],
    [ARROZ_FEIJAO, 'Tempere a bisteca com alho, limão e sal e frite até dourar bem dos dois lados.', 'Para a farofa, doure a cebola na manteiga e junte a farinha de mandioca aos poucos.', 'Refogue a couve fatiada fininha no alho por 1 min.', 'Sirva a bisteca com arroz, feijão, farofa e couve.']),
  B('virado-paulista', 'Virado à paulista', '🍳', 70, ['fogao'], 'porco',
    [['feijao', 250], ['farinha-mandioca', 100], ['bisteca', 600], ['couve', 200], ['ovo', 200], ['banana', 400], ['bacon', 80], ARROZ, ['alho', 15], ['cebola', 100], ['oleo', 40], ['sal', 8]],
    ['Cozinhe o feijão; refogue com cebola e alho e engrosse com a farinha de mandioca até virar tutu.', 'Frite a bisteca temperada com alho e sal.', 'Frite o bacon em cubos até ficar crocante (faz as vezes do torresmo).', 'Frite as bananas em rodelas compridas e os ovos.', 'Monte com arroz, tutu, bisteca, couve refogada, ovo, banana e bacon.']),
  B('mexidao', 'Mexidão mineiro', '🍳', 30, ['fogao'], 'misto',
    [ARROZ, ['feijao', 200], ['ovo', 200], ['calabresa', 250], ['couve', 150], ['cebola', 100], ['alho', 10], ['farinha-mandioca', 80], ['oleo', 20], ['cheiro-verde', 15], ['sal', 4]],
    ['Use arroz e feijão cozidos (é o prato das sobras).', 'Doure a calabresa em rodelas, junte cebola e alho.', 'Junte os ovos e mexa até cozinharem.', 'Acrescente o arroz, o feijão escorrido e a couve; mexa em fogo alto.', 'Finalize com farinha de mandioca e cheiro-verde.']),

  // ——— Panela de vó ———
  B('picadinho', 'Picadinho de carne com legumes', '🍲', 50, [PRESSAO], 'boi',
    [['acem', 600], ['batata', 340], ['cenoura', 240], ['cebola', 150], ['alho', 10], ['tomate', 240], ['oleo', 20], ['cheiro-verde', 15], ARROZ, ['sal', 6]],
    ['Corte a carne em cubos pequenos e doure em partes no óleo bem quente.', 'Junte cebola, alho e tomate e refogue até desmanchar.', 'Cubra com água e cozinhe na pressão por 20 min.', 'Adicione batata e cenoura em cubos e cozinhe sem pressão até ficarem macias.', 'Finalize com cheiro-verde e sirva com arroz.']),
  B('frango-ensopado', 'Frango ensopado com batata', '🍗', 50, ['fogao'], 'frango',
    [['sobrecoxa', 1000], ['batata', 500], ['cebola', 150], ['alho', 10], ['tomate', 240], ['acafrao', 3], ['oleo', 20], ['cheiro-verde', 20], ARROZ, ['sal', 7]],
    ['Tempere o frango com alho, açafrão e sal.', 'Doure bem os pedaços no óleo, sem mexer demais.', 'Junte cebola e tomate e um copo de água; cozinhe tampado 20 min.', 'Adicione a batata em pedaços e cozinhe mais 15 min, até o caldo engrossar.', 'Finalize com cheiro-verde e sirva com arroz.']),
  B('frango-assado-farofa', 'Frango assado com farofa', '🍗', 70, [ASSAR, 'fogao'], 'frango',
    [['sobrecoxa', 1200], ['alho', 15], ['limao', 100], ['paprica', 4], ['farinha-mandioca', 200], ['manteiga', 40], ['cebola', 150], ['bacon', 80], ['cheiro-verde', 15], ARROZ, ['sal', 8]],
    ['Tempere o frango com alho, limão, páprica e sal (de véspera fica melhor).', 'Asse a 200 °C por 50 min, virando na metade, até a pele ficar dourada.', 'Para a farofa: frite o bacon, junte a manteiga e a cebola e doure; adicione a farinha aos poucos, mexendo.', 'Finalize a farofa com cheiro-verde e sirva com o frango e arroz.']),
  B('strogonoff-carne', 'Strogonoff de carne', '🥘', 35, ['fogao'], 'boi',
    [['patinho', 600], ['creme-leite', 200], ['molho-tomate', 200], ['ketchup', 30], ['mostarda', 15], ['cogumelo', 100], ['cebola', 150], ['alho', 10], ['manteiga', 20], ARROZ, ['batata-palha', 120], ['sal', 6]],
    ['Corte a carne em tirinhas e doure em fogo alto, em partes, na manteiga.', 'Junte cebola e alho e refogue.', 'Adicione molho de tomate, ketchup, mostarda e o cogumelo fatiado; cozinhe 5 min.', 'Desligue o fogo e misture o creme de leite.', 'Sirva com arroz branco e batata palha.']),
  B('carne-moida-chuchu', 'Carne moída com chuchu', '🥒', 35, ['fogao'], 'boi',
    [['carne-moida', 500], ['chuchu', 600], ['cebola', 150], ['alho', 10], ['tomate', 240], ['oleo', 15], ['cheiro-verde', 15], ARROZ, ['sal', 6]],
    ['Doure a carne moída até soltar bem.', 'Junte cebola, alho e tomate e refogue.', 'Adicione o chuchu em cubos e meio copo de água; cozinhe tampado 12 min.', 'Finalize com cheiro-verde e sirva com arroz.']),
  B('vaca-atolada', 'Vaca atolada', '🍖', 120, [PRESSAO], 'boi',
    [['costela', 900], ['mandioca', 1000], ['cebola', 150], ['alho', 15], ['tomate', 240], ['oleo', 20], ['cheiro-verde', 20], ['sal', 8]],
    ['Tempere a costela em pedaços com alho e sal e doure bem na panela de pressão.', 'Junte cebola e tomate, cubra com água e cozinhe na pressão por 40 min.', 'Abra, adicione a mandioca e cozinhe mais 15 min na pressão, até desmanchar.', 'Mexa para a mandioca engrossar o caldo e finalize com cheiro-verde.']),
  B('arroz-carreteiro', 'Arroz carreteiro', '🍚', 60, [PRESSAO], 'boi',
    [['carne-seca', 400], ARROZ, ['bacon', 80], ['cebola', 150], ['alho', 10], ['tomate', 240], ['oleo', 20], ['cheiro-verde', 20], ['sal', 2]],
    ['Dessalgue a carne seca de véspera, trocando a água 3 vezes.', 'Cozinhe na pressão por 20 min e desfie.', 'Frite o bacon, junte cebola, alho e a carne desfiada; doure.', 'Adicione o tomate e o arroz, refogue e cubra com 700 ml de água quente.', 'Cozinhe até secar e finalize com cheiro-verde.']),
  B('escondidinho-carne-seca', 'Escondidinho de carne seca', '🥧', 90, [PRESSAO, ASSAR], 'boi',
    [['carne-seca', 500], ['mandioca', 1000], ['requeijao', 200], ['mucarela', 150], ['leite', 200], ['manteiga', 30], ['cebola', 150], ['alho', 10], ['cheiro-verde', 15], ['sal', 2]],
    ['Dessalgue a carne seca de véspera; cozinhe na pressão 20 min e desfie.', 'Cozinhe a mandioca até desmanchar e amasse com leite e manteiga.', 'Refogue a carne com cebola e alho e misture o requeijão e o cheiro-verde.', 'Monte: carne embaixo, purê de mandioca por cima, muçarela.', 'Gratine a 200 °C por 20 min.']),
  B('frango-polenta', 'Frango ensopado com polenta', '🍗', 60, ['fogao'], 'frango',
    [['sobrecoxa', 1000], ['fuba', 300], ['cebola', 150], ['alho', 15], ['tomate', 360], ['molho-tomate', 200], ['oleo', 20], ['cheiro-verde', 20], ['parmesao', 30], ['sal', 8]],
    ['Doure o frango temperado com alho e sal; junte cebola, tomate e molho e cozinhe tampado 30 min com um pouco de água.', 'Para a polenta, dissolva o fubá em 1 L de água fria com sal.', 'Leve ao fogo mexendo sem parar até engrossar e soltar do fundo (uns 20 min).', 'Sirva a polenta mole com o frango e o molho por cima, com parmesão e cheiro-verde.']),
  B('polenta-carne', 'Polenta mole com molho de carne moída', '🌽', 40, ['fogao'], 'boi',
    [['fuba', 300], ['carne-moida', 500], ['molho-tomate', 340], ['cebola', 150], ['alho', 10], ['parmesao', 50], ['manteiga', 30], ['oleo', 15], ['oregano', 2], ['sal', 8]],
    ['Doure a carne com cebola e alho; junte o molho e o orégano e cozinhe 15 min.', 'Dissolva o fubá em 1 L de água fria com sal e leve ao fogo, mexendo sempre, por 20 min.', 'Desligue e misture a manteiga e metade do parmesão.', 'Sirva a polenta com o molho por cima e o resto do queijo.']),
  B('feijao-tropeiro', 'Feijão tropeiro', '🫘', 50, ['fogao'], 'porco',
    [['feijao', 300], ['bacon', 150], ['calabresa', 250], ['ovo', 200], ['couve', 200], ['farinha-mandioca', 200], ['cebola', 150], ['alho', 10], ['cheiro-verde', 15], ARROZ, ['sal', 5]],
    ['Cozinhe o feijão al dente (inteiro) e escorra bem.', 'Frite o bacon e a calabresa; junte cebola e alho.', 'Abra um espaço e mexa os ovos até cozinharem.', 'Junte o feijão e a couve fatiada e, por fim, a farinha aos poucos.', 'Finalize com cheiro-verde e sirva com arroz.']),
  B('sopa-feijao-macarrao', 'Sopa de feijão com macarrão', '🍲', 60, [PRESSAO], 'porco',
    [['feijao', 300], ['macarrao-argolinha', 150], ['bacon', 80], ['cebola', 150], ['alho', 15], ['cenoura', 120], ['batata', 200], ['oleo', 15], ['cheiro-verde', 15], ['sal', 7]],
    ['Cozinhe o feijão na pressão até ficar bem macio e bata metade com o caldo.', 'Frite o bacon, junte cebola e alho e refogue.', 'Adicione o feijão (inteiro e batido), a cenoura e a batata em cubos; cozinhe 10 min.', 'Junte o macarrão e cozinhe até ficar macio. Finalize com cheiro-verde.']),
  B('sopa-legumes-carne', 'Sopa de legumes com carne', '🥕', 60, [PRESSAO], 'boi',
    [['acem', 400], ['batata', 340], ['cenoura', 240], ['chuchu', 300], ['macarrao-argolinha', 100], ['cebola', 150], ['alho', 10], ['tomate', 120], ['cheiro-verde', 15], ['sal', 7]],
    ['Doure a carne em cubos pequenos, junte cebola, alho e tomate.', 'Cubra com 2 L de água e cozinhe na pressão por 20 min.', 'Adicione batata, cenoura e chuchu em cubos e cozinhe 10 min.', 'Junte o macarrão, cozinhe até ficar macio e finalize com cheiro-verde.']),
  B('sopa-capeletti', 'Sopa de capeletti', '🍜', 40, ['fogao'], 'frango',
    [['capeletti', 400], ['peito-frango', 300], ['cebola', 150], ['cenoura', 120], ['alho', 10], ['cheiro-verde', 20], ['parmesao', 50], ['oleo', 10], ['sal', 7]],
    ['Faça um caldo: cozinhe o frango com cebola, cenoura, alho e sal em 2 L de água por 25 min.', 'Retire o frango, desfie e volte ao caldo.', 'Ferva o caldo e junte o capeletti; cozinhe pelo tempo da embalagem.', 'Sirva com cheiro-verde e bastante queijo ralado. Clássico do Sul.']),

  // ——— Forno e massas ———
  B('lasanha-bolonhesa', 'Lasanha à bolonhesa', '🍝', 80, ['fogao', ASSAR], 'boi',
    [['massa-lasanha', 300], ['carne-moida', 500], ['molho-tomate', 680], ['presunto', 200], ['mucarela', 300], ['leite', 500], ['manteiga', 30], ['farinha-trigo', 30], ['cebola', 150], ['alho', 10], ['parmesao', 50], ['sal', 6]],
    ['Doure a carne com cebola e alho, junte o molho e cozinhe 15 min.', 'Molho branco: derreta a manteiga, junte a farinha e depois o leite, mexendo até engrossar; tempere com sal.', 'Monte em camadas: molho de carne, massa, presunto, muçarela, molho branco; repita.', 'Termine com molho, muçarela e parmesão.', 'Asse coberto com papel-alumínio a 200 °C por 30 min e mais 10 sem o papel.']),
  B('nhoque', 'Nhoque de batata ao sugo', '🥔', 60, ['fogao'], 'ovo',
    [['batata', 1000], ['farinha-trigo', 250], ['ovo', 50], ['manteiga', 20], ['molho-tomate', 680], ['parmesao', 50], ['alho', 10], ['azeite', 20], ['sal', 8]],
    ['Cozinhe as batatas com casca, descasque e amasse ainda quentes.', 'Misture o ovo, a manteiga, o sal e a farinha aos poucos, até a massa soltar das mãos.', 'Faça rolinhos, corte em pedacinhos e cozinhe em água fervente até subirem.', 'Aqueça o molho com alho e azeite, misture o nhoque e sirva com parmesão.']),
  B('macarrao-salsicha', 'Macarrão com salsicha ao molho', '🌭', 25, ['fogao'], 'porco',
    [['macarrao', 500], ['salsicha', 500], ['molho-tomate', 340], ['cebola', 150], ['alho', 10], ['milho-lata', 170], ['parmesao', 50], ['oleo', 15], ['sal', 6]],
    ['Cozinhe o macarrão al dente.', 'Doure a salsicha em rodelas no óleo; junte cebola e alho.', 'Adicione o molho e o milho e cozinhe 5 min.', 'Misture o macarrão e sirva com queijo ralado.']),
  B('cachorro-quente', 'Cachorro-quente de molho', '🌭', 30, ['fogao'], 'porco',
    [['pao-cachorro', 400], ['salsicha', 500], ['molho-tomate', 340], ['cebola', 150], ['tomate', 120], ['pimentao', 75], ['milho-lata', 170], ['ervilha-lata', 170], ['batata-palha', 120], ['oleo', 15], ['sal', 4]],
    ['Refogue cebola, tomate e pimentão picados no óleo.', 'Junte o molho, as salsichas em pedaços, o milho e a ervilha; cozinhe 10 min.', 'Abra os pães e recheie com o molho.', 'Cubra com batata palha na hora de servir.']),
  B('linguica-batata-forno', 'Linguiça toscana assada com batatas', '🌭', 60, [ASSAR], 'porco',
    [['linguica-toscana', 700], ['batata', 800], ['cebola', 150], ['alho', 10], ['azeite', 30], ['oregano', 2], ['cheiro-verde', 10], ['sal', 5]],
    ['Corte a batata em gomos e a cebola em pétalas; tempere com alho, azeite, orégano e sal.', 'Espalhe numa assadeira com a linguiça por cima.', 'Asse a 200 °C por 45 min, virando na metade (air fryer: 2 levas de 25 min).', 'Finalize com cheiro-verde.']),
  B('lombo-assado', 'Lombo suíno assado com batatas', '🍖', 90, [ASSAR], 'porco',
    [['lombo', 1000], ['batata', 800], ['cebola', 150], ['alho', 20], ['limao', 100], ['azeite', 30], ['oregano', 2], ['sal', 10]],
    ['Tempere o lombo com alho, limão, orégano e sal e deixe pelo menos 2 h na geladeira.', 'Coloque numa assadeira com a batata e a cebola em pedaços e regue com azeite.', 'Asse coberto com papel-alumínio a 200 °C por 50 min.', 'Retire o papel e asse mais 20 min para dourar. Fatie e sirva.']),
  B('batata-recheada', 'Batata recheada com carne moída e queijo', '🥔', 60, ['fogao', ['forno', 'airfryer', 'microondas']], 'boi',
    [['batata', 1200], ['carne-moida', 400], ['cebola', 100], ['alho', 10], ['molho-tomate', 200], ['requeijao', 150], ['mucarela', 150], ['sal', 6]],
    ['Cozinhe as batatas grandes inteiras (ou 10 min no micro-ondas) até ficarem macias.', 'Refogue a carne com cebola, alho e o molho.', 'Corte uma tampa, retire parte do miolo e misture ao recheio com o requeijão.', 'Recheie, cubra com muçarela e gratine até derreter.']),
  B('quibe-assado', 'Quibe assado com salada', '🥙', 70, [ASSAR], 'boi',
    [['trigo-quibe', 300], ['carne-moida', 600], ['cebola', 150], ['hortela', 30], ['alho', 10], ['azeite', 40], ['limao', 50], ['alface', 200], ['tomate', 240], ['pepino', 250], ['sal', 8]],
    ['Hidrate o trigo em água por 30 min e esprema bem.', 'Misture com a carne, cebola ralada, hortelã picada, alho e sal; sove até dar liga.', 'Espalhe numa assadeira untada, risque losangos e regue com azeite.', 'Asse a 200 °C por 35 min.', 'Sirva com salada de alface, tomate e pepino com limão.']),
  B('salpicao', 'Salpicão de frango com arroz', '🥗', 40, ['fogao'], 'frango',
    [['peito-frango', 600], ['maionese', 200], ['cenoura', 240], ['milho-lata', 170], ['ervilha-lata', 170], ['batata-palha', 120], ['limao', 50], ['cheiro-verde', 15], ARROZ, ['sal', 5]],
    ['Cozinhe o frango em água com sal e desfie.', 'Rale a cenoura e escorra o milho e a ervilha.', 'Misture frango, legumes, maionese, limão e cheiro-verde; leve à geladeira.', 'Na hora de servir, cubra com batata palha. Acompanha arroz branco.']),
  B('omelete-presunto-queijo', 'Omelete de presunto e queijo com salada', '🍳', 20, ['fogao'], 'ovo',
    [['ovo', 500], ['presunto', 150], ['mucarela', 150], ['oleo', 20], ...SALADA, ['arroz', 250], ['sal', 5]],
    ['Bata os ovos com sal (2 ou 3 por omelete).', 'Despeje numa frigideira untada em fogo médio.', 'Quando a base firmar, cubra metade com presunto e queijo e dobre.', 'Sirva com arroz e salada.']),

  // ——— Peixe e mar ———
  B('sardinha-frita', 'Sardinha frita com arroz e salada', '🐟', 40, ['fogao'], 'peixe',
    [['sardinha', 800], ['farinha-trigo', 80], ['limao', 100], ['alho', 10], ['oleo', 120], ARROZ, ...SALADA, ['sal', 8]],
    ['Limpe as sardinhas (ou compre limpas) e tempere com alho, limão e sal.', 'Passe na farinha de trigo e tire o excesso.', 'Frite em óleo bem quente até ficarem douradas e crocantes.', 'Sirva com arroz, salada e limão.']),
  B('cuscuz-paulista', 'Cuscuz paulista', '🌽', 50, ['fogao'], 'peixe',
    [['flocao', 400], ['sardinha-lata', 250], ['tomate', 360], ['cebola', 150], ['alho', 10], ['ervilha-lata', 170], ['milho-lata', 170], ['ovo', 150], ['molho-tomate', 340], ['azeite', 40], ['cheiro-verde', 20], ['sal', 6]],
    ['Cozinhe os ovos e corte em rodelas.', 'Refogue cebola e alho no azeite, junte tomate, molho, sardinha, ervilha e milho.', 'Adicione 500 ml de água fervente e vá juntando a farinha de milho, mexendo até desgrudar da panela.', 'Decore uma forma com ovo, tomate e sardinha, aperte o cuscuz por cima e desenforme.']),

  // ——— Ao estilo brasileiro-oriental ———
  B('yakisoba', 'Yakisoba de frango e carne', '🥢', 40, ['fogao'], 'misto',
    [['macarrao', 400], ['peito-frango', 300], ['patinho', 300], ['repolho', 300], ['brocolis', 300], ['cenoura', 240], ['cebola', 150], ['pimentao', 150], ['shoyu', 120], ['amido-milho', 20], ['acucar', 10], ['oleo', 30], ['gengibre', 10], ['alho', 10]],
    ['Cozinhe o macarrão e reserve.', 'Doure frango e carne em tiras no óleo bem quente; reserve.', 'Salteie cenoura, brócolis, pimentão, cebola e repolho por 3 min (devem ficar crocantes).', 'Dissolva o amido em shoyu, açúcar e 300 ml de água e junte com alho e gengibre até engrossar.', 'Volte as carnes e o macarrão e misture tudo.']),
]
