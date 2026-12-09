/*
 * Marmitas fit e meal prep: muita proteína, carboidrato controlado, preparo em lote.
 * Receitas escritas pelo Rango (4 porções = 4 marmitas).
 */
import type { Equipment, Protein, Recipe } from '../engine/types'

type E = Equipment | Equipment[]
const ASSAR: E = ['forno', 'airfryer']
const PRESSAO: E = ['fogao', 'panela_eletrica']
const QUALQUER: E = ['fogao', 'forno', 'airfryer']

const F = (
  id: string,
  name: string,
  emoji: string,
  minutes: number,
  equip: E[],
  protein: Protein,
  items: [string, number][],
  steps: string[],
): Recipe => ({ id: `fit-${id}`, name, emoji, servings: 4, minutes, equip, protein, items: items.map(([id, g]) => ({ id, g })), steps })

const INTEGRAL: [string, number] = ['arroz-integral', 240]
const POTES = 'Divida em 4 potes, espere amornar e tampe. Dura 3 dias na geladeira.'
const CONGELA = 'Divida em potes e congele o que for comer depois do 3º dia (até 3 meses). Descongele na geladeira de véspera.'

export const FIT_RECIPES: Recipe[] = [
  F('frango-desfiado-batata-doce', 'Marmita de frango desfiado, batata-doce e brócolis', '💪', 50, [PRESSAO], 'frango',
    [['peito-frango', 700], ['batata-doce', 800], ['brocolis', 400], ['cebola', 150], ['alho', 10], ['tomate', 240], ['azeite', 20], ['acafrao', 3], ['cheiro-verde', 15], ['sal', 6]],
    ['Cozinhe o frango na pressão com água e sal por 15 min e desfie.', 'Refogue cebola, alho e tomate no azeite com açafrão; junte o frango e um pouco do caldo.', 'Cozinhe a batata-doce em cubos (ou asse) e o brócolis no vapor por 5 min.', CONGELA]),
  F('patinho-abobora', 'Patinho moído com abóbora e arroz integral', '🎃', 45, ['fogao'], 'boi',
    [['carne-moida', 600], ['abobora', 800], ['cebola', 150], ['alho', 10], ['tomate', 240], ['azeite', 15], ['cheiro-verde', 15], INTEGRAL, ['sal', 6]],
    ['Cozinhe o arroz integral (30–40 min) ou use a panela de pressão (15 min).', 'Doure a carne no azeite até soltar; junte cebola, alho e tomate.', 'Adicione a abóbora em cubos e meio copo de água; cozinhe tampado 15 min.', CONGELA]),
  F('tilapia-legumes-integral', 'Tilápia com arroz integral e legumes', '🐟', 40, ['fogao'], 'peixe',
    [['tilapia', 600], INTEGRAL, ['cenoura', 240], ['vagem', 250], ['abobrinha', 250], ['limao', 100], ['alho', 10], ['azeite', 20], ['sal', 6]],
    ['Cozinhe o arroz integral.', 'Tempere a tilápia com limão, alho e sal e grelhe 3 min de cada lado.', 'Salteie cenoura, vagem e abobrinha no azeite por 6 min (devem ficar firmes).', POTES]),
  F('frango-assadeira', 'Frango com legumes na assadeira única', '🍗', 45, [ASSAR], 'frango',
    [['peito-frango', 700], ['batata-doce', 600], ['abobrinha', 250], ['pimentao', 150], ['cebola', 150], ['brocolis', 300], ['azeite', 30], ['paprica', 4], ['alho', 10], ['sal', 6]],
    ['Corte tudo em cubos do mesmo tamanho.', 'Tempere o frango e os legumes com azeite, páprica, alho e sal.', 'Espalhe numa assadeira grande (sem amontoar) e asse a 210 °C por 30 min, mexendo na metade.', POTES]),
  F('escondidinho-batata-doce', 'Escondidinho fit de batata-doce com frango', '🥧', 60, ['fogao', ASSAR], 'frango',
    [['batata-doce', 1000], ['peito-frango', 600], ['requeijao', 100], ['cebola', 150], ['alho', 10], ['tomate', 240], ['mucarela', 80], ['cheiro-verde', 15], ['sal', 6]],
    ['Cozinhe e desfie o frango; refogue com cebola, alho e tomate.', 'Cozinhe a batata-doce e amasse com o requeijão e sal.', 'Monte nos potes (ou numa travessa): frango embaixo, purê por cima, um pouco de muçarela.', 'Gratine 15 min a 200 °C. ' + CONGELA]),
  F('strogonoff-fit', 'Strogonoff fit de frango com iogurte', '🥘', 35, ['fogao'], 'frango',
    [['peito-frango', 700], ['iogurte', 340], ['molho-tomate', 200], ['mostarda', 15], ['cogumelo', 100], ['cebola', 150], ['alho', 10], ['azeite', 15], INTEGRAL, ['sal', 6]],
    ['Doure o frango em cubos no azeite; junte cebola e alho.', 'Adicione molho de tomate, mostarda e cogumelo; cozinhe 8 min.', 'Desligue o fogo e espere 2 min antes de misturar o iogurte (assim não talha).', 'Sirva com arroz integral. ' + POTES]),
  F('almondegas-frango', 'Almôndegas de frango com purê de abóbora', '🍡', 55, ['fogao', ASSAR], 'frango',
    [['peito-frango', 600], ['aveia', 40], ['ovo', 50], ['cebola', 75], ['alho', 10], ['cheiro-verde', 15], ['molho-tomate', 340], ['abobora', 800], ['sal', 6]],
    ['Bata o frango no processador (ou peça moído) e misture com aveia, ovo, cebola, alho, cheiro-verde e sal.', 'Modele bolinhas e asse a 200 °C por 20 min.', 'Cozinhe as almôndegas no molho por 5 min.', 'Cozinhe a abóbora e amasse com sal. ' + CONGELA]),
  F('hamburguer-frango', 'Hambúrguer de frango com batata-doce e salada', '🍔', 40, [QUALQUER], 'frango',
    [['peito-frango', 600], ['aveia', 30], ['cebola', 75], ['alho', 10], ['paprica', 3], ['batata-doce', 600], ['alface', 200], ['tomate', 240], ['azeite', 20], ['sal', 6]],
    ['Misture o frango moído com aveia, cebola ralada, alho, páprica e sal; modele 8 hambúrgueres.', 'Grelhe 4 min de cada lado (ou air fryer, 12 min a 180 °C).', 'Asse a batata-doce em palitos com azeite até dourar.', 'Os hambúrgueres crus congelam bem separados por papel-manteiga.']),
  F('omelete-forno-espinafre', 'Omelete de forno com espinafre e frango', '🍳', 40, [ASSAR], 'ovo',
    [['ovo', 600], ['peito-frango', 300], ['espinafre', 300], ['tomate', 240], ['cebola', 75], ['queijo-minas', 150], ['azeite', 10], ['sal', 5]],
    ['Cozinhe e desfie o frango; murche o espinafre com a cebola no azeite.', 'Bata os ovos com sal e misture frango, espinafre, tomate picado e o queijo em cubos.', 'Despeje numa forma untada e asse a 180 °C por 25 min.', 'Corte em 4 pedaços. ' + POTES]),
  F('panqueca-aveia-frango', 'Panqueca de aveia recheada com frango', '🥞', 45, ['fogao', 'liquidificador'], 'frango',
    [['aveia', 120], ['ovo', 200], ['leite', 200], ['peito-frango', 500], ['molho-tomate', 340], ['cebola', 75], ['queijo-minas', 120], ['azeite', 10], ['sal', 5]],
    ['Bata aveia, ovos, leite e sal no liquidificador.', 'Faça discos numa frigideira antiaderente untada.', 'Recheie com o frango desfiado refogado na cebola e enrole.', 'Cubra com molho e queijo e aqueça. ' + CONGELA]),
  F('patinho-brocolis', 'Patinho moído com brócolis e arroz integral', '🥦', 40, ['fogao'], 'boi',
    [['carne-moida', 600], ['brocolis', 600], ['cebola', 150], ['alho', 15], ['shoyu', 30], ['azeite', 15], INTEGRAL, ['sal', 3]],
    ['Cozinhe o arroz integral.', 'Doure a carne no azeite com cebola e alho.', 'Junte o brócolis em floretes pequenos e o shoyu; tampe 4 min.', POTES]),
  F('frango-curry-couve-flor', 'Frango ao curry com arroz de couve-flor', '🍛', 40, ['fogao'], 'frango',
    [['peito-frango', 700], ['couve-flor', 800], ['leite-coco', 200], ['curry', 8], ['cebola', 150], ['alho', 10], ['gengibre', 10], ['tomate', 240], ['azeite', 20], ['cheiro-verde', 15], ['sal', 6]],
    ['Rale a couve-flor (ou pulse no processador) e refogue 5 min no azeite com sal: é o "arroz".', 'Doure o frango em cubos; junte cebola, alho, gengibre e o curry.', 'Adicione o tomate e o leite de coco e cozinhe 10 min.', 'Prato low carb. ' + POTES]),
  F('iscas-mandioquinha', 'Iscas de patinho com purê de mandioquinha', '🥩', 40, ['fogao'], 'boi',
    [['patinho', 600], ['mandioquinha', 800], ['leite', 150], ['manteiga', 15], ['cebola', 150], ['alho', 10], ['azeite', 15], ['cheiro-verde', 15], ['sal', 6]],
    ['Cozinhe a mandioquinha e amasse com leite, manteiga e sal.', 'Corte o patinho em tiras e sele em fogo bem alto, em partes.', 'Junte cebola e alho e um fio de água para soltar o fundo.', 'Finalize com cheiro-verde. ' + POTES]),
  F('tapioca-frango', 'Tapioca de frango com queijo minas', '🌮', 20, ['fogao'], 'frango',
    [['goma-tapioca', 400], ['peito-frango', 400], ['queijo-minas', 150], ['tomate', 240], ['cebola', 50], ['cheiro-verde', 10], ['azeite', 10], ['sal', 4]],
    ['Refogue o frango cozido e desfiado com cebola, tomate e cheiro-verde.', 'Espalhe a goma peneirada numa frigideira antiaderente fria e leve ao fogo médio.', 'Quando a goma grudar, recheie com frango e queijo e dobre.', 'Jantar leve e rápido; o recheio pronto dura 3 dias.']),
  F('crepioca-atum', 'Crepioca de atum com salada', '🥚', 20, ['fogao'], 'peixe',
    [['goma-tapioca', 160], ['ovo', 400], ['atum', 340], ['requeijao', 80], ['alface', 200], ['tomate', 240], ['sal', 4]],
    ['Bata 2 ovos com 2 colheres de goma e uma pitada de sal para cada crepioca.', 'Cozinhe numa frigideira antiaderente, 2 min de cada lado.', 'Recheie com atum misturado ao requeijão.', 'Sirva com salada de alface e tomate.']),
  F('bowl-grao-bico', 'Bowl de frango, grão-de-bico e abóbora assada', '🥗', 50, [PRESSAO, ASSAR], 'frango',
    [['peito-frango', 500], ['grao-de-bico', 250], ['abobora', 600], ['cebola-roxa', 150], ['espinafre', 200], ['azeite', 30], ['cominho', 3], ['paprica', 3], ['limao', 100], ['sal', 6]],
    ['Cozinhe o grão-de-bico na pressão por 25 min (deixe de molho na véspera).', 'Asse a abóbora e a cebola roxa em cubos com azeite, cominho e sal a 210 °C por 25 min.', 'Grelhe o frango temperado com páprica.', 'Monte com espinafre cru e limão. ' + POTES]),
  F('sobrecoxa-vagem', 'Sobrecoxa sem pele com arroz integral e vagem', '🍗', 45, [ASSAR, 'fogao'], 'frango',
    [['sobrecoxa', 1000], INTEGRAL, ['vagem', 400], ['alho', 15], ['limao', 100], ['paprica', 4], ['azeite', 15], ['sal', 6]],
    ['Tire a pele da sobrecoxa e tempere com alho, limão, páprica e sal.', 'Asse a 200 °C por 35 min (air fryer: 25 min a 190 °C).', 'Cozinhe o arroz integral e a vagem no vapor por 6 min.', POTES]),
  F('patinho-panela-legumes', 'Patinho de panela desfiado com legumes', '🍲', 70, [PRESSAO], 'boi',
    [['patinho', 900], ['cenoura', 240], ['chuchu', 300], ['vagem', 250], ['cebola', 150], ['alho', 15], ['tomate', 240], ['azeite', 15], INTEGRAL, ['sal', 7]],
    ['Sele o patinho inteiro no azeite, junte cebola, alho e tomate e cubra com água.', 'Pressão por 40 min; desfie a carne no próprio caldo.', 'Cozinhe cenoura, chuchu e vagem no caldo por 10 min.', 'Sirva com arroz integral. ' + CONGELA]),
  F('sopa-lentilha-frango', 'Sopa de lentilha com frango e abóbora', '🍲', 45, [PRESSAO], 'frango',
    [['lentilha', 250], ['peito-frango', 400], ['cenoura', 240], ['abobora', 400], ['cebola', 150], ['alho', 10], ['tomate', 240], ['azeite', 15], ['cominho', 2], ['cheiro-verde', 15], ['sal', 7]],
    ['Refogue cebola, alho e o frango em cubos no azeite com cominho.', 'Junte lentilha, cenoura, abóbora, tomate e 1,5 L de água.', 'Cozinhe 15 min na pressão (ou 30 min na panela comum).', 'Finalize com cheiro-verde. ' + CONGELA]),
  F('frango-legumes-vapor', 'Frango grelhado com legumes no vapor', '🥦', 30, ['fogao'], 'frango',
    [['peito-frango', 700], ['brocolis', 300], ['cenoura', 240], ['couve-flor', 300], ['azeite', 20], ['limao', 50], ['alho', 10], INTEGRAL, ['sal', 6]],
    ['Cozinhe o arroz integral.', 'Grelhe os filés temperados com alho, limão e sal.', 'Cozinhe brócolis, cenoura e couve-flor no vapor (ou 5 min no micro-ondas com um pouco de água, tampado).', 'Regue os legumes com azeite. ' + POTES]),
  F('peixe-pure-abobora', 'Peixe assado com purê de abóbora', '🐟', 40, [ASSAR, 'fogao'], 'peixe',
    [['tilapia', 700], ['abobora', 800], ['limao', 100], ['alho', 10], ['azeite', 20], ['cheiro-verde', 15], ['manteiga', 10], ['sal', 6]],
    ['Tempere o peixe com limão, alho e sal e asse a 200 °C por 18 min.', 'Cozinhe a abóbora e amasse com manteiga e sal.', 'Finalize com cheiro-verde e azeite.', POTES]),
  F('feijao-preto-carne-couve', 'Feijão preto com carne moída e couve', '🫘', 55, [PRESSAO], 'boi',
    [['feijao-preto', 250], ['carne-moida', 400], ['couve', 200], ['cebola', 150], ['alho', 15], ['tomate', 120], ['azeite', 15], INTEGRAL, ['sal', 6]],
    ['Cozinhe o feijão na pressão por 30 min.', 'Doure a carne com cebola, alho e tomate e misture ao feijão; cozinhe 10 min.', 'Refogue a couve fatiada por 1 min.', 'Sirva com arroz integral. ' + CONGELA]),
]
