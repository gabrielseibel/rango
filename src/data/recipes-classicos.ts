/*
 * Mais clássicos brasileiros, de várias regiões. Receitas escritas pelo Rango (4 porções).
 */
import type { Equipment, Protein, Recipe } from '../engine/types'

type E = Equipment | Equipment[]
const ASSAR: E = ['forno', 'airfryer']
const PRESSAO: E = ['fogao', 'panela_eletrica']

const C = (
  id: string,
  name: string,
  emoji: string,
  minutes: number,
  equip: E[],
  protein: Protein,
  items: [string, number][],
  steps: string[],
): Recipe => ({ id: `cl-${id}`, name, emoji, servings: 4, minutes, equip, protein, items: items.map(([id, g]) => ({ id, g })), steps })

const ARROZ: [string, number] = ['arroz', 300]
const SALADA: [string, number][] = [['alface', 200], ['tomate', 240], ['cebola', 75], ['vinagre', 15]]

export const CLASSIC_RECIPES: Recipe[] = [
  // ——— Sudeste / dia a dia ———
  C('bife-role', 'Bife rolê ao molho', '🥩', 70, [PRESSAO], 'boi',
    [['patinho', 700], ['bacon', 100], ['cenoura', 120], ['cebola', 150], ['alho', 10], ['molho-tomate', 340], ['oleo', 20], ARROZ, ['sal', 6]],
    ['Bata os bifes bem finos e tempere com alho e sal.', 'Coloque uma tira de bacon e de cenoura em cada bife, enrole e prenda com palito.', 'Doure os rolinhos no óleo, junte a cebola, o molho e um copo de água.', 'Cozinhe na pressão por 20 min. Sirva com arroz.']),
  C('rocambole-carne', 'Rocambole de carne moída recheado', '🍖', 70, [ASSAR], 'boi',
    [['carne-moida', 700], ['ovo', 50], ['farinha-rosca', 60], ['presunto', 150], ['mucarela', 150], ['cebola', 100], ['alho', 10], ['molho-tomate', 200], ARROZ, ['sal', 6]],
    ['Misture carne, ovo, farinha de rosca, cebola ralada, alho e sal.', 'Abra a massa sobre papel-manteiga num retângulo de 1 cm.', 'Cubra com presunto e muçarela e enrole com a ajuda do papel.', 'Asse a 200 °C por 40 min, pincelando com molho de tomate no fim. Sirva fatiado com arroz.']),
  C('carne-louca', 'Carne louca com arroz', '🌶️', 80, [PRESSAO], 'boi',
    [['acem', 900], ['pimentao', 300], ['cebola', 300], ['tomate', 360], ['alho', 15], ['vinagre', 30], ['oleo', 20], ['cheiro-verde', 15], ARROZ, ['sal', 8]],
    ['Cozinhe o acém em pedaços na pressão com água e sal por 40 min e desfie.', 'Refogue no óleo cebola, pimentão e tomate em tiras com alho.', 'Junte a carne, o vinagre e um pouco do caldo; cozinhe até ficar suculenta.', 'Finalize com cheiro-verde. Sirva com arroz (ou no pão francês).']),
  C('carne-assada-batatas', 'Carne assada de panela com batatas', '🍖', 80, [PRESSAO], 'boi',
    [['acem', 1000], ['batata', 600], ['cenoura', 240], ['cebola', 150], ['alho', 15], ['vinagre', 15], ['oleo', 20], ['sal', 8]],
    ['Tempere a carne inteira com alho, vinagre e sal (de véspera, de preferência).', 'Doure por todos os lados no óleo até formar uma crosta escura.', 'Junte a cebola e água até a metade da carne; pressão por 45 min.', 'Adicione batata e cenoura e cozinhe mais 10 min. Fatie e regue com o molho.']),
  C('costelinha-mandioca', 'Costelinha de porco com mandioca', '🍖', 70, [PRESSAO], 'porco',
    [['costelinha', 1000], ['mandioca', 800], ['alho', 15], ['limao', 100], ['cebola', 150], ['oleo', 15], ['cheiro-verde', 15], ['sal', 8]],
    ['Tempere a costelinha com alho, limão e sal por 1 hora.', 'Doure na panela de pressão, junte a cebola e água até cobrir; pressão por 25 min.', 'Junte a mandioca e cozinhe mais 15 min na pressão.', 'Abra, deixe o caldo reduzir e finalize com cheiro-verde.']),
  C('costela-forno', 'Costela assada com batatas', '🍖', 210, [['forno']], 'boi',
    [['costela', 1000], ['batata', 800], ['alho', 20], ['cebola', 150], ['sal', 12]],
    ['Esfregue sal grosso e alho na costela.', 'Embrulhe bem em papel-alumínio e asse a 180 °C por 2h30.', 'Abra o papel, junte as batatas e a cebola em volta e asse a 220 °C por mais 40 min, até dourar.', 'Prato de domingo: rende ótimas sobras.']),
  C('frango-grelhado-pure', 'Frango grelhado com purê de batata', '🍗', 40, ['fogao'], 'frango',
    [['peito-frango', 700], ['batata', 800], ['leite', 200], ['manteiga', 30], ['alho', 10], ['limao', 50], ['oleo', 15], ['sal', 7]],
    ['Cozinhe as batatas e amasse com leite quente, manteiga e sal até ficar liso.', 'Tempere os filés com alho, limão e sal.', 'Grelhe em frigideira quente, 4 min de cada lado.', 'Sirva o frango sobre o purê.']),
  C('arroz-brocolis-frango', 'Arroz com brócolis e frango grelhado', '🥦', 35, ['fogao'], 'frango',
    [ARROZ, ['brocolis', 400], ['alho', 15], ['peito-frango', 600], ['azeite', 20], ['limao', 50], ['sal', 6]],
    ['Doure o alho no azeite, junte o brócolis picado e refogue 2 min.', 'Adicione o arroz, refogue e cubra com água quente; cozinhe até secar.', 'Grelhe os filés temperados com limão e sal.', 'Sirva juntos.']),
  C('frango-empanado', 'Frango empanado com arroz e salada', '🍗', 45, ['fogao'], 'frango',
    [['peito-frango', 700], ['ovo', 100], ['farinha-trigo', 60], ['farinha-rosca', 150], ['oleo', 100], ARROZ, ...SALADA, ['sal', 8]],
    ['Abra os filés, tempere com sal e alho.', 'Passe na farinha de trigo, no ovo e na farinha de rosca.', 'Frite em óleo quente até dourar (ou asse a 200 °C por 25 min, regado com um fio de óleo).', 'Sirva com arroz e salada.']),
  C('fricasse-frango', 'Fricassê de frango', '🧀', 50, ['fogao', 'liquidificador', ASSAR], 'frango',
    [['peito-frango', 500], ['milho-lata', 340], ['leite', 200], ['creme-leite', 200], ['requeijao', 150], ['mucarela', 150], ['batata-palha', 120], ['cebola', 150], ['alho', 10], ['manteiga', 20], ARROZ, ['sal', 6]],
    ['Cozinhe e desfie o frango; refogue na manteiga com cebola e alho.', 'Bata metade do milho com o leite e junte ao frango com o resto do milho; cozinhe até engrossar.', 'Desligue e misture creme de leite e requeijão.', 'Coloque numa travessa, cubra com muçarela e batata palha e gratine 10 min. Sirva com arroz.']),
  C('lasanha-frango', 'Lasanha de frango ao molho branco', '🍝', 80, ['fogao', ASSAR], 'frango',
    [['massa-lasanha', 300], ['peito-frango', 500], ['leite', 600], ['manteiga', 30], ['farinha-trigo', 30], ['requeijao', 150], ['mucarela', 250], ['milho-lata', 170], ['cebola', 150], ['alho', 10], ['molho-tomate', 340], ['sal', 6]],
    ['Cozinhe e desfie o frango; refogue com cebola, alho, milho e o molho de tomate.', 'Molho branco: manteiga, farinha e leite mexidos até engrossar; junte o requeijão.', 'Monte: molho branco, massa, frango, muçarela; repita.', 'Termine com molho branco e muçarela e asse a 200 °C por 35 min.']),
  C('macarrao-molho-branco', 'Macarrão ao molho branco com presunto', '🍝', 25, ['fogao'], 'porco',
    [['macarrao', 500], ['presunto', 200], ['leite', 500], ['manteiga', 30], ['farinha-trigo', 30], ['mucarela', 100], ['milho-lata', 170], ['sal', 5]],
    ['Cozinhe o macarrão al dente.', 'Derreta a manteiga, junte a farinha e depois o leite, mexendo até engrossar.', 'Adicione o presunto em tiras, o milho e a muçarela.', 'Misture o macarrão e sirva.']),
  C('risoto-frango', 'Arroz cremoso de frango com milho', '🍚', 40, ['fogao'], 'frango',
    [ARROZ, ['peito-frango', 400], ['cebola', 150], ['alho', 10], ['milho-lata', 170], ['ervilha-lata', 170], ['creme-leite', 200], ['parmesao', 50], ['manteiga', 20], ['cheiro-verde', 15], ['sal', 6]],
    ['Refogue o frango em cubos na manteiga com cebola e alho.', 'Junte o arroz e vá colocando água quente aos poucos, mexendo, por 18 min.', 'Adicione milho e ervilha.', 'Desligue e misture creme de leite, parmesão e cheiro-verde.']),
  C('empadao-frango', 'Empadão de frango', '🥧', 80, ['fogao', ASSAR], 'frango',
    [['farinha-trigo', 400], ['manteiga', 200], ['ovo', 100], ['peito-frango', 600], ['milho-lata', 170], ['ervilha-lata', 170], ['tomate', 240], ['cebola', 150], ['requeijao', 150], ['alho', 10], ['sal', 8]],
    ['Massa: misture farinha, manteiga, 1 ovo e sal até desgrudar das mãos; descanse 20 min.', 'Recheio: frango desfiado refogado com cebola, alho, tomate, milho, ervilha e requeijão.', 'Forre uma forma com 2/3 da massa, coloque o recheio e cubra com o resto.', 'Pincele gema e asse a 180 °C por 45 min.']),
  C('torta-atum', 'Torta de liquidificador de atum e legumes', '🥧', 55, ['liquidificador', ASSAR], 'peixe',
    [['farinha-trigo', 240], ['ovo', 150], ['leite', 480], ['oleo', 120], ['fermento', 15], ['atum', 340], ['tomate', 240], ['milho-lata', 170], ['ervilha-lata', 170], ['cebola', 150], ['sal', 6]],
    ['Bata ovos, leite, óleo, farinha e sal; misture o fermento por último.', 'Misture atum, tomate, milho, ervilha e cebola picados.', 'Em forma untada: metade da massa, o recheio, o resto da massa.', 'Asse a 180 °C por 40 min.']),
  C('panqueca-frango', 'Panqueca de frango com requeijão', '🥞', 50, ['fogao', 'liquidificador'], 'frango',
    [['farinha-trigo', 200], ['leite', 400], ['ovo', 100], ['peito-frango', 500], ['requeijao', 150], ['molho-tomate', 340], ['mucarela', 150], ['cebola', 75], ['oleo', 15], ['sal', 6]],
    ['Bata farinha, leite, ovos e sal no liquidificador.', 'Faça discos finos em frigideira untada.', 'Recheie com frango desfiado refogado na cebola e misturado ao requeijão; enrole.', 'Cubra com molho e muçarela e aqueça até derreter.']),
  C('sanduiche-natural', 'Sanduíche natural de frango', '🥪', 25, ['fogao'], 'frango',
    [['pao-forma', 500], ['peito-frango', 400], ['cenoura', 240], ['requeijao', 150], ['milho-lata', 170], ['alface', 150], ['tomate', 240], ['sal', 4]],
    ['Cozinhe e desfie o frango.', 'Misture frango, cenoura ralada, milho, requeijão e sal.', 'Monte os sanduíches com alface e tomate.', 'Jantar leve; o recheio dura 2 dias na geladeira.']),
  C('abobrinha-recheada-carne', 'Abobrinha recheada com carne moída', '🥒', 50, ['fogao', ASSAR], 'boi',
    [['abobrinha', 1000], ['carne-moida', 400], ['cebola', 100], ['alho', 10], ['tomate', 240], ['mucarela', 120], ['sal', 5]],
    ['Corte as abobrinhas ao meio no comprimento e retire o miolo.', 'Refogue a carne com cebola, alho, tomate e o miolo picado.', 'Recheie, cubra com muçarela e asse a 200 °C por 25 min.', 'Prato low carb.']),
  C('repolho-carne', 'Repolho refogado com carne moída', '🥬', 30, ['fogao'], 'boi',
    [['repolho', 800], ['carne-moida', 400], ['cebola', 150], ['alho', 10], ['tomate', 240], ['oleo', 15], ARROZ, ['sal', 6]],
    ['Doure a carne com cebola e alho.', 'Junte o tomate e o repolho fatiado fino.', 'Tampe e cozinhe 8 min, mexendo de vez em quando.', 'Sirva com arroz. Barato e rende muito.']),
  C('caldo-mandioca', 'Caldo de mandioca com carne moída', '🍲', 50, ['fogao', 'liquidificador'], 'boi',
    [['mandioca', 1000], ['carne-moida', 400], ['cebola', 150], ['alho', 15], ['tomate', 120], ['cheiro-verde', 20], ['oleo', 15], ['sal', 7]],
    ['Cozinhe a mandioca em 1,5 L de água até desmanchar e bata com a água.', 'Doure a carne com cebola, alho e tomate.', 'Junte o creme de mandioca e cozinhe 10 min, mexendo.', 'Finalize com cheiro-verde.']),
  C('sopa-mandioquinha', 'Sopa de mandioquinha com frango', '🥣', 40, ['fogao', 'liquidificador'], 'frango',
    [['mandioquinha', 800], ['peito-frango', 400], ['cebola', 150], ['alho', 10], ['azeite', 15], ['cheiro-verde', 15], ['sal', 6]],
    ['Cozinhe o frango e desfie; reserve o caldo.', 'Cozinhe a mandioquinha com cebola e alho no caldo e bata.', 'Volte ao fogo com o frango desfiado e acerte o sal.', 'Finalize com cheiro-verde e azeite.']),

  // ——— Nordeste ———
  C('carne-sol-macaxeira', 'Carne de sol com macaxeira na manteiga', '🍖', 60, [PRESSAO], 'boi',
    [['carne-seca', 600], ['mandioca', 1000], ['cebola', 150], ['manteiga', 40], ['queijo-coalho', 200], ['cheiro-verde', 15], ['sal', 2]],
    ['Dessalgue a carne de véspera, trocando a água.', 'Cozinhe a macaxeira até ficar macia e doure na metade da manteiga.', 'Corte a carne em cubos e frite no resto da manteiga com a cebola em rodelas.', 'Sirva com o queijo coalho dourado e cheiro-verde.']),
  C('arrumadinho', 'Arrumadinho nordestino', '🫘', 50, [PRESSAO], 'boi',
    [['feijao-corda', 300], ['carne-seca', 300], ['tomate', 240], ['cebola', 150], ['pimentao', 100], ['coentro', 20], ['farinha-mandioca', 100], ['vinagre', 20], ['azeite', 20], ['sal', 3]],
    ['Dessalgue e cozinhe a carne seca na pressão por 20 min; desfie e doure no azeite com metade da cebola.', 'Cozinhe o feijão-de-corda até ficar macio, mas inteiro.', 'Vinagrete: tomate, cebola, pimentão e coentro picados com vinagre e sal.', 'Monte em camadas: feijão, farofa, carne e vinagrete.']),
  C('pacoca-carne-seca', 'Paçoca de carne seca com banana', '🍖', 50, [PRESSAO], 'boi',
    [['carne-seca', 400], ['farinha-mandioca', 250], ['cebola', 150], ['alho', 10], ['manteiga', 40], ['cheiro-verde', 15], ['banana', 400], ARROZ, ['sal', 1]],
    ['Dessalgue e cozinhe a carne seca; desfie bem fininho (ou pulse no processador).', 'Frite a carne na manteiga com cebola e alho até ficar dourada.', 'Junte a farinha aos poucos, mexendo, até virar uma farofa úmida.', 'Sirva com arroz e banana frita.']),
  C('peixe-pirao', 'Peixe ensopado com pirão', '🐟', 45, ['fogao'], 'peixe',
    [['tilapia', 700], ['tomate', 360], ['cebola', 150], ['pimentao', 150], ['coentro', 20], ['limao', 100], ['farinha-mandioca', 100], ['azeite', 20], ARROZ, ['sal', 6]],
    ['Tempere o peixe com limão e sal.', 'Refogue cebola, tomate e pimentão no azeite, junte 500 ml de água e cozinhe o peixe por 12 min.', 'Retire o peixe; no caldo, junte a farinha aos poucos mexendo até virar pirão.', 'Sirva o peixe com pirão, arroz e coentro.']),

  // ——— Sul ———
  C('arroz-linguica', 'Arroz campeiro com linguiça', '🍚', 40, ['fogao'], 'porco',
    [ARROZ, ['linguica-toscana', 400], ['cebola', 150], ['alho', 10], ['tomate', 240], ['oleo', 10], ['cheiro-verde', 15], ['sal', 3]],
    ['Doure a linguiça sem pele, esfarelada.', 'Junte cebola, alho e tomate e refogue.', 'Adicione o arroz, refogue e cubra com água quente.', 'Cozinhe até secar e finalize com cheiro-verde.']),
]
