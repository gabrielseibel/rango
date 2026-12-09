/*
 * Como cada prato se comporta no preparo em lote.
 * - 'marmita': aguenta 3 dias na geladeira e reaquece bem.
 * - 'congela': além disso, congela bem (até 3 meses): pode render até 5 refeições.
 * Pratos fora da lista (frituras, saladas, ovo frito, massas finas) são para comer na hora.
 */
const CONGELA = [
  // base
  'feijoada-simples', 'carne-panela', 'almondegas', 'escondidinho', 'sopa-frango-legumes', 'canja', 'sopa-lentilha',
  'creme-abobora', 'caldo-verde', 'curry-grao-bico', 'torta-frango-liquidificador', 'panqueca-carne', 'lasanha-berinjela',
  'kafta', 'hamburguer-feijao',
  // clássicos
  'br-picadinho', 'br-vaca-atolada', 'br-escondidinho-carne-seca', 'br-sopa-feijao-macarrao', 'br-sopa-legumes-carne',
  'br-lasanha-bolonhesa', 'br-nhoque', 'br-quibe-assado', 'cl-bife-role', 'cl-rocambole-carne', 'cl-carne-louca',
  'cl-carne-assada-batatas', 'cl-lasanha-frango', 'cl-empadao-frango', 'cl-torta-atum', 'cl-panqueca-frango',
  'cl-caldo-mandioca', 'cl-sopa-mandioquinha', 'cl-fricasse-frango',
  // fit
  'fit-frango-desfiado-batata-doce', 'fit-patinho-abobora', 'fit-escondidinho-batata-doce', 'fit-almondegas-frango',
  'fit-hamburguer-frango', 'fit-panqueca-aveia-frango', 'fit-patinho-panela-legumes', 'fit-sopa-lentilha-frango',
  'fit-feijao-preto-carne-couve',
  // livros
  'lv-charuto-repolho', 'lv-escondidinho-abobora', 'lv-gratinado-abobora-frango', 'lv-nhoque-aipim', 'lv-lasanha-cenoura',
  'lv-lasanha-abobrinha', 'lv-carne-moida-legumes', 'lv-torta-repolho', 'lv-torta-abobora', 'lv-torta-milho-queijo',
  'lv-torta-sardinha', 'lv-brodo', 'lv-polenta-recheada', 'lv-caldo-ervilha', 'lv-polpetone', 'lv-almondegas-airfryer',
  // adaptadas
  'z-chili-carne', 'z-keema', 'z-torta-carne-pure', 'z-bolo-de-carne', 'z-lasanha-berinjela-carne', 'z-bobo-frango',
  'z-sopa-feijao-preto', 'z-moussaka-vegetariana', 'z-almondegas-cogumelo', 'z-feijao-preto-bacon', 'z-canelone-ricota',
  'z-pimentao-recheado',
]

const MARMITA = [
  // base
  'frango-acebolado', 'strogonoff-frango', 'frango-assado-batata', 'galinhada', 'frango-batata-doce', 'carne-moida-batata',
  'bife-acebolado', 'macarrao-bolonhesa', 'frango-quiabo', 'frango-creme-milho', 'arroz-forno-frango', 'carne-abobrinha',
  'bowl-carne-feijao', 'baiao-dois', 'moqueca-banana', 'lentilha-arroz', 'tofu-legumes', 'feijao-tropeiro-veg',
  'strogonoff-grao', 'arroz-abobora', 'moqueca-peixe', 'frango-xadrez', 'cuscuz-ovo',
  // clássicos
  'br-pf-frango', 'br-bisteca-farofa', 'br-frango-ensopado', 'br-frango-assado-farofa', 'br-strogonoff-carne',
  'br-carne-moida-chuchu', 'br-arroz-carreteiro', 'br-frango-polenta', 'br-polenta-carne', 'br-feijao-tropeiro',
  'br-sopa-capeletti', 'br-macarrao-salsicha', 'br-linguica-batata-forno', 'br-lombo-assado', 'br-batata-recheada',
  'br-salpicao', 'br-cuscuz-paulista', 'br-yakisoba', 'cl-costelinha-mandioca', 'cl-costela-forno', 'cl-frango-grelhado-pure',
  'cl-arroz-brocolis-frango', 'cl-risoto-frango', 'cl-abobrinha-recheada-carne', 'cl-repolho-carne', 'cl-macarrao-molho-branco',
  'cl-carne-sol-macaxeira', 'cl-arrumadinho', 'cl-pacoca-carne-seca', 'cl-peixe-pirao', 'cl-arroz-linguica',
  // fit
  'fit-tilapia-legumes-integral', 'fit-frango-assadeira', 'fit-strogonoff-fit', 'fit-omelete-forno-espinafre',
  'fit-patinho-brocolis', 'fit-frango-curry-couve-flor', 'fit-iscas-mandioquinha', 'fit-bowl-grao-bico', 'fit-sobrecoxa-vagem',
  'fit-frango-legumes-vapor', 'fit-peixe-pure-abobora',
  // livros
  'lv-aipim-calabresa', 'lv-arroz-carbonara', 'lv-arroz-forno-presunto', 'lv-bobo-camarao', 'lv-carne-panela-limao',
  'lv-chuchu-gratinado', 'lv-couve-flor-gratinada', 'lv-frango-role', 'lv-gratinado-legumes', 'lv-batata-repolho-gratinado',
  'lv-sufle-legumes', 'lv-tutu-feijao', 'lv-peixe-acebolado', 'lv-arroz-presunto-ervilha', 'lv-macarrao-caseiro',
  'lv-file-frango-forno', 'lv-arroz-calabresa', 'lv-batata-gratinada-calabresa', 'lv-frango-airfryer-milho', 'lv-quibe-abobora',
  // adaptadas
  'z-frango-balsamico', 'z-frango-leite-coco', 'z-calabresa-batata', 'z-panelada-low-carb', 'z-frango-paprica-cogumelos',
  'z-sobrecoxa-cremosa', 'z-frango-mostarda', 'z-gratinado-abobrinha', 'z-pimentao-recheado-veg', 'z-carne-ervilha-shoyu',
]

export const PREP: Record<string, 'congela' | 'marmita'> = {
  ...Object.fromEntries(MARMITA.map((id) => [id, 'marmita' as const])),
  ...Object.fromEntries(CONGELA.map((id) => [id, 'congela' as const])),
}
