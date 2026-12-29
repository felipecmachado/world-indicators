import type { Explanations } from '../phrases';

export const EXPLANATIONS_PT_BR: Explanations = {
  unemployment: {
    line: 'Pessoas sem trabalho que procuram um, % da força de trabalho',
    measures:
      'De cada 100 pessoas na força de trabalho, isto é, que trabalham ou procuram trabalho, quantas estão sem emprego e procuram um.',
    keepInMind:
      'Quem quer trabalhar mas não procura emprego não entra na conta. Muitos países não têm pesquisa todo ano, e um modelo preenche esses anos: essas estimativas aparecem hachuradas no mapa e ficam sem posição.',
  },
  'unemployment-quarterly': {
    line: 'Pessoas sem trabalho a cada trimestre, % da força de trabalho',
    measures:
      'De cada 100 pessoas que trabalham ou procuram trabalho, quantas estavam sem emprego no trimestre, segundo a medição de cada país.',
    keepInMind:
      'Os países diferem em quem contam como à procura de trabalho. Os dados não têm ajuste sazonal, então compare um trimestre com o mesmo do ano anterior. O trimestre mais recente varia de país para país.',
  },
  'youth-unemployment': {
    line: 'Desempregados de 15 a 24 anos, % da força de trabalho da idade',
    measures:
      'De cada 100 pessoas de 15 a 24 anos que trabalham ou procuram trabalho, quantas estão sem emprego e procuram um.',
    keepInMind:
      'Não é uma parcela de todos os jovens: estudantes que não procuram trabalho ficam de fora. Um modelo preenche os anos sem pesquisa nacional; essas estimativas aparecem hachuradas no mapa e ficam sem posição.',
  },
  'women-in-labour-force': {
    line: 'Mulheres que trabalham ou procuram trabalho, % das de 15 anos ou mais',
    measures:
      'De cada 100 mulheres com 15 anos ou mais, quantas têm trabalho ou procuram um.',
    keepInMind:
      'O trabalho não remunerado, como cuidar da casa e da família, muitas vezes não é contado. Estudantes e aposentadas reduzem o número. Um modelo preenche os anos sem pesquisa; essas estimativas aparecem hachuradas e sem posição.',
  },
  'public-employees': {
    line: 'Quantas das pessoas ocupadas trabalham no setor público',
    measures:
      'Pessoas que trabalham no setor público, em proporção de todas as ocupadas, incluindo quem trabalha por conta própria. A maior parte vem de pesquisas de emprego.',
    keepInMind:
      'Quem conta como público muda de país para país, como o pessoal das empresas estatais. China, Alemanha, Itália, Rússia e Índia não têm dado recente. Os dados anteriores à última mudança de método ficam de fora.',
  },
  'jobs-exposed-to-ai': {
    line: 'Quantos trabalham em ocupações com tarefas que a IA faria ou ajudaria',
    measures:
      'Pessoas em ocupações que a OIT põe em um dos seus quatro níveis de exposição, do baixo ao mais alto, em proporção de todas as ocupadas.',
    keepInMind:
      'Exposto não quer dizer perdido: a IA pode mudar o trabalho ou ajudar nele. Ocupações de exposição mínima não contam, nem as que a fonte deixa sem classificar: a proporção pode ser baixa demais. EUA, China e Japão não têm dado.',
  },
  gdp: {
    line: 'Tamanho da economia: tudo o que o país produz em um ano, em US$',
    measures:
      'Produto interno bruto: o valor de todos os bens e serviços produzidos no país em um ano, em dólares daquele ano.',
    keepInMind:
      'O total depende de quantas pessoas o país tem, então não mostra se elas vivem bem. Ao longo do tempo, também muda com a inflação e com a cotação do dólar.',
  },
  'gdp-per-capita': {
    line: 'A economia dividida pelo número de pessoas, em US$',
    measures:
      'O produto interno bruto, isto é, o valor de tudo o que o país produz em um ano, dividido pela população. Em dólares daquele ano.',
    keepInMind:
      'É uma média da economia, não um salário, e não mostra como a renda é repartida. Não considera as diferenças de preços entre países e muda com a inflação e o câmbio.',
  },
  'gdp-per-capita-ppp': {
    line: 'PIB per capita, ajustado pelo nível de preços de cada país',
    measures:
      'A economia dividida pela população, em dólares internacionais: uma unidade que compra mais ou menos o mesmo em todos os países.',
    keepInMind:
      'O dólar internacional não é dinheiro de verdade, então não o compare com US$. Para países fora das pesquisas de preços, um modelo estima o nível de preços. As mudanças no tempo incluem a inflação.',
  },
  'gdp-per-capita-growth': {
    line: 'Quanto o PIB per capita mudou em um ano, em %, sem a inflação',
    measures:
      'Quanto a economia por pessoa cresceu ou encolheu em relação ao ano anterior, descontado o efeito da alta de preços.',
    keepInMind:
      'Um ano forte pode ser só a recuperação de um ano muito fraco. A economia pode crescer e este número cair, se a população crescer mais rápido. Ele não mostra quem ganhou com o crescimento.',
  },
  'gdp-growth': {
    line: 'Quanto a economia toda mudou em um ano, em %, sem a inflação',
    measures:
      'Quanto a produção de bens e serviços do país cresceu ou encolheu em relação ao ano anterior, descontado o efeito da alta de preços.',
    keepInMind:
      'Parte do crescimento pode vir do aumento da população, então compare com o crescimento por pessoa. Um ano forte pode ser só a recuperação de um muito fraco. A produção de serviços é difícil de medir.',
  },
  inflation: {
    line: 'Quanto os preços ao consumidor subiram em um ano, em %',
    measures:
      'Quanto mudou, em relação ao ano anterior, o custo da cesta de bens e serviços de uma família típica.',
    keepInMind:
      'Inflação menor quer dizer que os preços sobem mais devagar, não que caem. Cada país tem a sua cesta, e a média pode ser bem diferente do que uma família paga. Não diz se o país é caro ou barato. O número de 2025 dos Estados Unidos vem do Bureau of Labor Statistics, o órgão de estatísticas do trabalho do país, e usa a média de onze meses, porque o índice de outubro de 2025 nunca foi publicado.',
  },
  'big-mac-price': {
    line: 'Quanto custa um Big Mac em cada país, em US$',
    measures:
      'O preço de um Big Mac, um sanduíche vendido em muitos países, convertido em dólares pela taxa de câmbio de mercado.',
    keepInMind:
      'Um preço maior pode indicar custo de vida mais alto ou só uma moeda forte. Há um preço por ano, e faltam os países sem preço pesquisado. Os países do euro mostram todos o mesmo preço da zona do euro, não o seu.',
  },
  'big-macs-per-gdp-per-person': {
    line: 'Quantos Big Macs o PIB per capita de um ano compraria',
    measures:
      'O PIB per capita, isto é, a economia dividida pelo número de pessoas, dividido pelo preço local de um Big Mac. O resultado é em sanduíches por ano.',
    keepInMind:
      'O PIB per capita não é um salário, então isto não é o que um trabalhador pode comprar. Os países do euro usam todos o mesmo preço da zona do euro. O número não mostra como a renda é repartida.',
  },
  'real-house-prices': {
    line: 'Quanto o preço da moradia mudou, descontada a inflação',
    measures:
      'O preço da moradia em cada país, dividido pelos preços ao consumidor. O índice é 100 em 2010, e cada ano é a média dos seus quatro trimestres.',
    keepInMind:
      'Não diz onde morar custa mais, só quanto os preços mudaram em cada país. A maioria das séries cobre imóveis novos e usados do país inteiro, mas não todas. O Mundo é uma média feita pelo BIS.',
  },
  'house-prices-to-income': {
    line: 'Se o preço da moradia subiu mais ou menos que a renda',
    measures:
      'O preço da moradia dividido pela renda que as pessoas têm depois dos impostos, por pessoa. O índice é 100 em 2015 em todos os países.',
    keepInMind:
      'Não diz quantos anos de renda custa uma casa, nem onde é mais fácil comprar. Os juros e os aluguéis não entram, e a média esconde grandes diferenças entre cidades e entre pessoas.',
  },
  'household-consumption': {
    line: 'Quanto as famílias gastam por ano por pessoa, em US$ de 2015',
    measures:
      'O que as famílias gastam em bens e serviços em um ano, dividido pela população. Em dólares a preços de 2015, ou seja, sem a inflação.',
    keepInMind:
      'É uma média e esconde a distância entre ricos e pobres. Inclui entidades sem fins lucrativos que atendem famílias. Em muitos países é o que sobra do PIB depois dos outros gastos, então o erro pode ser grande.',
  },
  investment: {
    line: 'Gastos com construções, máquinas e estoques, % do PIB',
    measures:
      'O que empresas, governo e famílias somam em um ano a construções, máquinas, estradas e estoques, em comparação com o tamanho da economia.',
    keepInMind:
      'Não conta a compra de ações nem o dinheiro guardado no banco. Inclui produtos feitos e ainda não vendidos, então pode mudar rápido de um ano para outro. Não mostra se o investimento foi útil.',
  },
  savings: {
    line: 'Renda que o país não gasta com consumo, % do PIB',
    measures:
      'A parte da renda do país inteiro, isto é, de famílias, empresas e governo, que não é gasta com consumo no ano.',
    keepInMind:
      'Não é só o que as famílias guardam. O dinheiro recebido do exterior, como remessas, conta como renda. O número pode ficar abaixo de zero quando o país consome mais do que a sua renda.',
  },
  'government-consumption': {
    line: 'O que o governo gasta com serviços e servidores, % do PIB',
    measures:
      'O que o governo gasta em um ano com bens, serviços e salários dos servidores, por exemplo em escolas e na defesa, em comparação com a economia.',
    keepInMind:
      'Não é todo o orçamento público: construir estradas ou hospitais conta como investimento, e aposentadorias e outros benefícios em dinheiro ficam de fora. Não mostra a qualidade dos serviços públicos.',
  },
  'pension-spending': {
    line: 'Quanto o Estado paga em aposentadorias, em proporção do PIB',
    measures:
      'Dinheiro que os regimes públicos pagam pela velhice, como aposentadorias, também antecipadas, em proporção do PIB. Cuidados em casa ou em asilos não entram.',
    keepInMind:
      'Mostra o gasto, não a generosidade: países com mais idosos gastam mais, e a proporção cai quando o PIB salta. A pensão por morte é contada à parte. Só os membros da OCDE e alguns outros países informam.',
  },
  'central-government-debt': {
    line: 'Quanto o governo central deve, em dólares',
    measures:
      'O que o governo central (federal) deve, ao câmbio do fim do ano: se ele oscila, o valor muda. Dívidas de estados, províncias e municípios ficam de fora.',
    keepInMind:
      'Os países contam dívidas diferentes: Reino Unido e Austrália somam as aposentadorias que devem a servidores, mais de um quinto do total, e a maioria não. A dívida pública total de China e países federais é maior. Faltam Índia e outros.',
  },
  'central-government-debt-to-gdp': {
    line: 'Quanto o governo central deve, em comparação com a economia',
    measures:
      'Tudo o que o governo central (federal) deve no fim do ano, em proporção do PIB. As dívidas de estados, províncias e municípios ficam de fora.',
    keepInMind:
      'Os países contam dívidas diferentes: Reino Unido e Austrália somam as aposentadorias que devem a servidores, mais de um quinto do total, e a maioria não. A dívida pública total de China e países federais é maior. Faltam Índia e outros.',
  },
  'agriculture-share': {
    line: 'O que agropecuária, silvicultura e pesca somam à economia, % do PIB',
    measures:
      'A parte da economia que vem de lavouras, criação de animais, silvicultura e pesca, descontado o que essas atividades compram de outras.',
    keepInMind:
      'Uma parcela menor pode significar que outros setores cresceram, não que o campo produz menos. A indústria de alimentos não entra aqui. Onde as famílias comem o que plantam, o valor é estimado e menos preciso.',
  },
  'manufacturing-share': {
    line: 'O que as fábricas somam à economia, % do PIB',
    measures:
      'A parte da economia que vem de transformar materiais em novos produtos, descontados os materiais e serviços comprados.',
    keepInMind:
      'Mineração, construção e energia não entram. Uma parcela menor pode significar que os serviços cresceram, não que as fábricas produzem menos. Oficinas pequenas e informais muitas vezes escapam das pesquisas.',
  },
  'services-share': {
    line: 'O que os serviços somam à economia, do comércio às escolas, % do PIB',
    measures:
      'A parte da economia que vem dos serviços: comércio, transporte, hotéis, bancos, saúde, educação, administração pública e outros.',
    keepInMind:
      'Inclui os serviços do governo, além dos privados. O trabalho informal ou não pago muitas vezes não é registrado. O número não separa os bancos do pequeno comércio de rua.',
  },
  'air-passengers': {
    line: 'Passageiros por ano em companhias aéreas registradas no país',
    measures:
      'Quantos passageiros por ano voam em companhias aéreas registradas no país, em voos domésticos e internacionais, para qualquer destino.',
    keepInMind:
      'Não conta os visitantes nem os aeroportos do país. A sede de uma grande companhia tem número alto mesmo que poucos passageiros sejam de lá. Cada passageiro conta uma vez por voo, então uma pessoa pode contar várias vezes.',
  },
  trade: {
    line: 'Tudo o que o país vende e compra no exterior, % do PIB',
    measures:
      'O valor dos bens e serviços vendidos a outros países mais o dos comprados deles, em comparação com o tamanho da economia.',
    keepInMind:
      'Pode passar de 100%, porque conta o valor total das mercadorias, e o PIB conta só o valor adicionado no país. Não diz se o país vende mais do que compra.',
  },
  exports: {
    line: 'Bens e serviços vendidos a outros países, % do PIB',
    measures:
      'O valor dos bens e serviços que o país vende ao resto do mundo em um ano, em comparação com o tamanho da sua economia.',
    keepInMind:
      'Conta o valor total do que é vendido, com as peças importadas, então pode ser alto onde os produtos só são montados. Não mostra quanto o país compra do exterior.',
  },
  'foreign-investment': {
    line: 'O que investidores estrangeiros põem em empresas do país, % do PIB',
    measures:
      'O que investidores estrangeiros põem em um ano em empresas do país nas quais têm participação duradoura, de 10% ou mais dos votos, menos o que retiram.',
    keepInMind:
      'Pode ficar abaixo de zero quando os investidores retiram mais do que trazem. Um único grande negócio pode mudar o ano. Não inclui o dinheiro que essas empresas captam dentro do próprio país.',
  },
  'current-account': {
    line: 'O que entra de outros países menos o que sai, % do PIB',
    measures:
      'O que o país recebe do exterior por exportações, rendas como juros e salários, e transferências como remessas, menos o que paga.',
    keepInMind:
      'Déficit quer dizer que o país paga mais do que recebe e cobre a diferença com dinheiro de fora. Os empréstimos e investimentos em si não entram na conta. Não é o mesmo que o déficit do governo.',
  },
  remittances: {
    line: 'Dinheiro recebido de pessoas no exterior, % do PIB',
    measures:
      'Dinheiro e bens que as famílias recebem de pessoas no exterior, mais os salários de moradores que trabalham por pouco tempo em outros países.',
    keepInMind:
      'Inclui o salário de quem trabalha do outro lado da fronteira, não só o que os migrantes enviam. Anos sem dado podem repetir o número conhecido mais próximo. Não mostra quantas famílias recebem o dinheiro.',
  },
  'high-tech-exports': {
    line: 'Aviões, computadores, remédios e outros, % dos manufaturados vendidos',
    measures:
      'De cada US$ 100 em manufaturados vendidos ao exterior, quanto vem de produtos com muita pesquisa, como aviões, computadores e remédios.',
    keepInMind:
      'É uma parcela dos manufaturados, não de todas as exportações: um país que vende poucos manufaturados pode ter número alto. Produtos importados e revendidos deveriam ficar de fora, mas nem todo país os informa.',
  },
  'ict-service-exports': {
    line: 'Informática, telecomunicações e informação, % dos serviços exportados',
    measures:
      'De cada US$ 100 em serviços vendidos ao exterior, quanto vem de serviços de informática, telecomunicações e informação.',
    keepInMind:
      'É uma parcela dos serviços, não de todas as exportações, então diz pouco sobre o tamanho do setor. Correios e entregas também entram. Celulares e computadores são bens e ficam de fora.',
  },
  'private-credit': {
    line: 'Empréstimos e outros créditos a empresas e pessoas, % do PIB',
    measures:
      'O que empresas e pessoas devem a bancos e outras instituições financeiras do país, em comparação com o tamanho da economia.',
    keepInMind:
      'É o total devido, não os empréstimos novos do ano. Um número alto pode indicar crédito fácil ou dívida demais. Em alguns países, inclui empréstimos a empresas estatais. O crédito vindo do exterior não entra.',
  },
  'market-capitalisation': {
    line: 'Valor das empresas do país listadas em bolsa, % do PIB',
    measures:
      'Quanto valiam no fim do ano todas as ações das empresas do país listadas em bolsa, em comparação com o tamanho da economia.',
    keepInMind:
      'Acompanha o preço das ações, então pode mudar muito sem que as empresas mudem. Só cerca de 75 países têm dado recente, e faltam alguns mercados grandes. Cada país mostra o seu último dado, que pode ter alguns anos.',
  },
  'bank-branches': {
    line: 'Agências de bancos comerciais por 100 mil adultos',
    measures:
      'Quantas agências os bancos comerciais têm no país para cada 100 mil adultos. As sedes não são contadas.',
    keepInMind:
      'As agências costumam ficar nas cidades, então a média nacional pode esconder lugares sem nenhuma. Menos agências também pode significar que as pessoas usam o banco pelo celular ou pela internet.',
  },
  atms: {
    line: 'Caixas eletrônicos por 100 mil adultos',
    measures:
      'Quantos caixas eletrônicos há no país para cada 100 mil adultos.',
    keepInMind:
      'Os caixas costumam ficar nas cidades, então a média nacional pode esconder lugares sem nenhum. Uma queda pode significar que as pessoas usam menos dinheiro vivo, não que perderam o acesso ao banco.',
  },
  'life-expectancy': {
    line: 'Anos que um recém-nascido viveria, em média',
    measures:
      'Quantos anos viveria, em média, um bebê nascido naquele ano se as taxas de mortalidade continuassem as mesmas.',
    keepInMind:
      'Não é uma previsão para cada pessoa. Muitas mortes na infância puxam o número para baixo, então os adultos costumam viver bem mais. É um só número para o país todo e esconde as diferenças internas.',
  },
  'infant-mortality': {
    line: 'Mortes antes de 1 ano por mil nascidos vivos',
    measures:
      'De cada mil bebês nascidos vivos em um ano, quantos morrem antes de completar 1 ano.',
    keepInMind:
      'São estimativas feitas com um modelo estatístico. Muitos países não registram todos os nascimentos e mortes, e seus números se baseiam em pesquisas. Leia com cuidado as pequenas diferenças entre países.',
  },
  'child-mortality': {
    line: 'Mortes antes dos 5 anos por mil nascidos vivos',
    measures:
      'De cada mil bebês nascidos vivos, quantos morreriam antes dos 5 anos se as taxas de mortalidade daquele ano continuassem as mesmas.',
    keepInMind:
      'Inclui as mortes antes de 1 ano, mostradas à parte em mortalidade infantil. São estimativas de um modelo, pois muitos países não registram todos os nascimentos e mortes. Leia com cuidado as pequenas diferenças.',
  },
  'maternal-mortality': {
    line: 'Mulheres que morrem por gravidez ou parto por 100 mil nascidos vivos',
    measures:
      'Quantas mulheres morrem por causas ligadas à gravidez, durante ela ou até 42 dias depois do fim, para cada 100 mil bebês nascidos vivos.',
    keepInMind:
      'Muitos países não têm registro completo dessas mortes, então um modelo as estima, e mesmo bons registros podem deixar casos de fora. Leia com cuidado as pequenas diferenças entre países.',
  },
  'measles-immunisation': {
    line: 'Crianças de 12 a 23 meses vacinadas contra o sarampo, em %',
    measures:
      'De cada 100 crianças de 12 a 23 meses, quantas receberam ao menos uma dose da vacina contra o sarampo.',
    keepInMind:
      'Uma dose basta para contar aqui; a segunda não é medida. São estimativas que combinam registros dos serviços de saúde e pesquisas, e em muitos países não se sabe ao certo o número de crianças.',
  },
  tuberculosis: {
    line: 'Casos novos e recidivas por ano por 100 mil habitantes',
    measures:
      'Quantas pessoas adoecem de tuberculose em um ano, pela primeira vez ou de novo, para cada 100 mil habitantes. Inclui a estimativa de casos sem diagnóstico.',
    keepInMind:
      'O número de casos não pode ser medido diretamente: é estimado a partir de notificações, pesquisas e registros de óbito. Todos os anos são recalculados quando o método melhora, e publicações antigas podem trazer outros números.',
  },
  undernourishment: {
    line: 'Pessoas cuja alimentação não dá energia suficiente, em %',
    measures:
      'De cada 100 pessoas, quantas comem regularmente menos do que o necessário para ter a energia de uma vida normal, ativa e saudável.',
    keepInMind:
      'É uma estimativa, em média de três anos, e considera só a energia, não a qualidade da comida. Abaixo de 2,5% não há número exato: o app mostra <2,5%, e as mudanças abaixo desse nível não aparecem.',
  },
  overweight: {
    line: 'Adultos com peso alto para a sua altura, em %',
    measures:
      'De cada 100 pessoas com 18 anos ou mais, quantas têm índice de massa corporal, que compara peso e altura, acima de 25. Inclui pessoas com obesidade.',
    keepInMind:
      'O índice não distingue gordura de músculo, então diz pouco sobre a saúde de uma pessoa. Os números são estimativas: leia com cuidado as pequenas diferenças entre países.',
  },
  'health-spending': {
    line: 'Gasto com saúde, público e privado, % do PIB',
    measures:
      'O que o país inteiro gasta com saúde em um ano, pago pelo governo, por planos ou pelas famílias, em comparação com o tamanho da economia.',
    keepInMind:
      'Construir hospitais e comprar equipamentos não entram. A parcela pode subir só porque a economia encolheu. Não mostra quanto se gasta por pessoa nem a qualidade do atendimento.',
  },
  'government-health-spending': {
    line: 'O que o governo paga, % de todo o gasto com saúde',
    measures:
      'De cada US$ 100 gastos com saúde no país, quanto é pago com impostos e com contribuições à seguridade social.',
    keepInMind:
      'Diz quem paga, não quem é atendido nem a qualidade do atendimento. O seguro obrigatório de empresas privadas, como na Suíça, não conta como público. Em países mais pobres, a ajuda externa pode pagar boa parte do resto.',
  },
  'out-of-pocket-health-spending': {
    line: 'O que as famílias pagam do próprio bolso, % do gasto com saúde',
    measures:
      'De cada US$ 100 gastos com saúde no país, quanto as famílias pagam diretamente, por exemplo em remédios e consultas.',
    keepInMind:
      'As famílias também pagam por meio de impostos e planos de saúde, e isso não entra aqui. Um número baixo pode indicar boa cobertura ou pessoas que ficam sem atendimento por não poder pagar.',
  },
  'health-coverage': {
    line: 'Quantas pessoas têm cobertura de saúde do Estado ou por lei',
    measures:
      'Pessoas cobertas para um conjunto básico de cuidados, como médicos, exames e hospital, por sistema público ou seguro obrigatório, em proporção da população.',
    keepInMind:
      'Ter cobertura não é o mesmo que ser atendido: não diz nada sobre filas, qualidade ou o que se paga do próprio bolso. Plano privado voluntário não conta. Só os membros da OCDE e alguns outros países informam.',
  },
  'drinking-water': {
    line: 'Pessoas com fonte de água protegida a até 30 minutos, em %',
    measures:
      'De cada 100 pessoas, quantas têm água de fonte protegida, como rede encanada ou poço coberto, com no máximo 30 minutos para ir, buscar e voltar.',
    keepInMind:
      'É um nível básico: não quer dizer que haja água encanada em toda casa nem que ela seja sempre segura. São estimativas que juntam pesquisas e registros nacionais e preenchem os anos entre eles.',
  },
  sanitation: {
    line: 'Pessoas com banheiro adequado, não dividido com outras casas, em %',
    measures:
      'De cada 100 pessoas, quantas usam um banheiro ligado a esgoto, fossa séptica ou fossa com laje, sem dividi-lo com outras casas.',
    keepInMind:
      'É um nível básico: não diz se o esgoto é tratado. Um bom banheiro dividido por várias casas não conta. Os números são estimativas a partir de pesquisas e registros nacionais.',
  },
  'cancer-death-rate': {
    line: 'Mortes por câncer por ano por 100 mil habitantes, ajustadas por idade',
    measures:
      'Quantas pessoas morreriam de câncer em um ano para cada 100 mil habitantes, se todos os países tivessem a mesma composição de idades.',
    keepInMind:
      'Estimativas da OMS, com modelo onde nem toda morte é registrada. Taxa padronizada por idade, para comparar países mais velhos e mais jovens. Usa a população padrão da OMS de 2026: é maior que taxas no padrão antigo e não se compara a elas.',
  },
  'suicide-rate': {
    line: 'Suicídios por ano por 100 mil habitantes',
    measures:
      'Quantas pessoas morrem por suicídio em um ano para cada 100 mil habitantes de todas as idades.',
    keepInMind:
      'Os países registram essas mortes de formas diferentes, e parte não é notificada; as estimativas tentam corrigir isso. A taxa não é ajustada por idade, então parte da diferença pode vir da idade da população.',
  },
  'alcohol-consumption': {
    line: 'Litros de álcool puro por ano por pessoa com 15 anos ou mais',
    measures:
      'Quantos litros de álcool puro são bebidos em um ano por pessoa com 15 anos ou mais, em cerveja, vinho, destilados e outras bebidas.',
    keepInMind:
      'É uma média que inclui quem não bebe, então quem bebe consome mais do que isso. Soma uma estimativa do álcool feito ou vendido fora dos registros oficiais e ajusta pelo consumo de turistas.',
  },
  poverty: {
    line: 'Pessoas que vivem com menos de US$ 3,00 por dia, em %',
    measures:
      'De cada 100 pessoas, quantas vivem com menos de US$ 3,00 por dia, com ajuste para que o dólar compre mais ou menos o mesmo em todo país (preços de 2021).',
    keepInMind:
      'US$ 3,00 é a linha típica dos países mais pobres: um país mais rico pode mostrar quase zero e ainda ter pobres. Algumas pesquisas perguntam sobre gastos, outras sobre renda. Cada país mostra a sua última pesquisa.',
  },
  inequality: {
    line: 'Como a renda é repartida, de 0, todos iguais, a 100',
    measures:
      'O quanto a renda, ou em alguns países o gasto, é repartida de forma desigual. Em 0, todos têm o mesmo; em 100, uma só pessoa tem tudo.',
    keepInMind:
      'Não diz se as pessoas são ricas ou pobres. Pesquisas de renda e pesquisas de gasto não são totalmente comparáveis. Elas não saem todo ano, então cada país mostra a mais recente, que pode ter alguns anos.',
  },
  'homicide-rate': {
    line: 'Homicídios intencionais em um ano por 100 mil habitantes',
    measures:
      'Quantas pessoas são mortas ilegalmente por alguém que queria matar ou ferir gravemente, para cada 100 mil habitantes em um ano.',
    keepInMind:
      'Os países diferem no que registram como homicídio intencional e na qualidade dos registros. Em um país pequeno, poucos casos mudam muito a taxa. Cada país mostra o seu último dado, que pode ter alguns anos.',
  },
  'women-in-parliament': {
    line: 'Cadeiras ocupadas por mulheres na câmara única ou baixa, em %',
    measures:
      'De cada 100 cadeiras do parlamento nacional, quantas são ocupadas por mulheres. Onde há duas câmaras, só conta a baixa, como a Câmara dos Deputados.',
    keepInMind:
      'Senados e outras câmaras altas ficam de fora. O número muda sobretudo nas eleições, então pode ficar parado por anos e depois saltar. Não mostra quanto poder têm o parlamento ou os seus membros.',
  },
  'older-people-with-pension': {
    line: 'Quantas pessoas acima da idade de aposentadoria recebem um benefício',
    measures:
      'Pessoas acima da idade legal de aposentadoria que recebem aposentadoria ou benefício de velhice, em proporção de todas acima dela. Vale também sem contribuição.',
    keepInMind:
      'Qualquer benefício conta, por menor que seja: o valor pago não entra. A idade e a forma de contar mudam de país para país. Para o valor do mundo, a OIT completa os países sem dados com estimativas.',
  },
  population: {
    line: 'Número de pessoas que vivem no país',
    measures:
      'Quantas pessoas vivem no país no meio do ano, seja qual for a sua cidadania ou situação legal.',
    keepInMind:
      'O censo só é feito de tempos em tempos, e os outros anos são estimados a partir de nascimentos, mortes e migração. Onde o último censo é antigo ou incompleto, o erro pode ser grande.',
  },
  'population-growth': {
    line: 'Quanto mudou o número de pessoas em um ano, em %',
    measures:
      'Quanto o número de pessoas que vivem no país subiu ou caiu em relação ao ano anterior, contando nascimentos, mortes e migração.',
    keepInMind:
      'Uma alta pode vir de nascimentos ou da chegada de pessoas, e o número não diz qual. Em países pequenos ou depois de uma guerra, a migração pode mudá-lo muito. Os números se baseiam em estimativas da população.',
  },
  'population-density': {
    line: 'Pessoas por quilômetro quadrado de terra',
    measures:
      'O número de pessoas do país dividido pela área terrestre. Lagos e grandes rios não contam como terra.',
    keepInMind:
      'É uma média: em um país com grandes desertos, montanhas ou florestas, a maioria pode viver em áreas cheias e o número ainda ser baixo. Países minúsculos que são quase só uma cidade ficam muito altos.',
  },
  'urban-population': {
    line: 'Pessoas que vivem em cidades, % da população',
    measures:
      'De cada 100 pessoas, quantas vivem em lugares que o seu próprio país classifica como urbanos.',
    keepInMind:
      'Cada país define o que é urbano, por exemplo pelo tamanho do lugar ou pelos serviços que ele tem. A mesma localidade pode ser urbana em um país e rural em outro, então compare os países com cuidado.',
  },
  fertility: {
    line: 'Filhos por mulher ao longo da vida, pelas taxas daquele ano',
    measures:
      'Quantos filhos uma mulher teria na vida, em média, se em cada idade tivesse tantos quanto as mulheres dessa idade tiveram naquele ano.',
    keepInMind:
      'Não é o número de filhos que as mulheres já tiveram. Quando as pessoas adiam os filhos, pode cair por alguns anos e depois se recuperar. Onde nem todo nascimento é registrado, é estimado a partir de pesquisas.',
  },
  'adolescent-fertility': {
    line: 'Nascimentos por mil mulheres de 15 a 19 anos',
    measures:
      'Quantos bebês nascem em um ano para cada mil mulheres de 15 a 19 anos.',
    keepInMind:
      'Conta nascimentos, não gestações, e deixa de fora as meninas com menos de 15 anos. Inclui mulheres de 18 e 19 anos, não só menores de idade. Onde nem todo nascimento é registrado, usa pesquisas ou um modelo.',
  },
  'birth-rate': {
    line: 'Nascimentos em um ano por mil habitantes',
    measures:
      'Quantos bebês nascem vivos em um ano para cada mil pessoas de qualquer idade no país.',
    keepInMind:
      'Depende da idade da população: um país com muitos adultos jovens tem mais nascimentos mesmo que cada mulher tenha poucos filhos. Para comparar quantos filhos as mulheres têm, veja a fecundidade.',
  },
  'death-rate': {
    line: 'Mortes em um ano por mil habitantes, sem ajuste por idade',
    measures:
      'Quantas pessoas morrem em um ano, por qualquer causa, para cada mil habitantes do país.',
    keepInMind:
      'Depende da idade da população: um país com muitos idosos tem taxa alta mesmo quando as pessoas vivem muito. Para comparar quanto as pessoas vivem, veja a expectativa de vida.',
  },
  'net-migration': {
    line: 'Pessoas que chegam menos as que saem, por mil habitantes',
    measures:
      'Pessoas que vieram morar no país em um ano menos as que saíram, para cada mil habitantes. Inclui cidadãos do país e estrangeiros.',
    keepInMind:
      'A migração é difícil de medir. São estimativas, e os anos mais recentes são projeções: uma grande virada depois de uma guerra pode ser uma suposição sobre o retorno de pessoas. Um número perto de zero pode esconder muita movimentação.',
  },
  immigrants: {
    line: 'Pessoas nascidas no exterior, incluindo refugiados, % da população',
    measures:
      'De cada 100 pessoas que vivem no país, quantas nasceram em outro, incluindo refugiados. Todos os números são estimativas da ONU.',
    keepInMind:
      'Alguns países, como China, Índia, Japão e os do Golfo, contam os cidadãos estrangeiros: o estrangeiro nascido ali entra, o imigrante naturalizado não. Só há números a cada cinco anos.',
  },
  'median-age': {
    line: 'A idade que divide a população em duas metades iguais, em anos',
    measures:
      'A idade no meio da população: metade das pessoas é mais nova e metade é mais velha.',
    keepInMind:
      'Sobe quando as pessoas vivem mais e também quando nascem menos crianças, então um país mais velho nem sempre é aquele onde se vive mais. Os números são estimativas da população por idade.',
  },
  'aged-0-to-14': {
    line: 'Crianças de até 14 anos, % da população',
    measures:
      'De cada 100 pessoas, quantas têm de 0 a 14 anos.',
    keepInMind:
      'A parcela pode cair porque nascem menos crianças ou porque há mais adultos, mesmo que o número de crianças não mude. Os números são estimativas que preenchem os anos entre os censos.',
  },
  'working-age-population': {
    line: 'Pessoas de 15 a 64 anos, em idade de trabalhar, % da população',
    measures:
      'De cada 100 pessoas, quantas têm de 15 a 64 anos, a faixa em geral considerada em idade de trabalhar.',
    keepInMind:
      'Conta a idade, não o trabalho: muitas pessoas dessa faixa estudam ou não têm emprego, e muitos idosos trabalham. A chegada de trabalhadores de outros países aumenta a parcela. Os números são estimativas.',
  },
  'aged-65-and-over': {
    line: 'Pessoas com 65 anos ou mais, % da população',
    measures:
      'De cada 100 pessoas, quantas têm 65 anos ou mais.',
    keepInMind:
      'A parcela sobe quando as pessoas vivem mais, mas também quando nascem menos crianças ou quando adultos jovens deixam o país. Um país grande pode ter muitos idosos e um número baixo. São estimativas.',
  },
  'old-age-dependency': {
    line: 'Pessoas com 65 anos ou mais por 100 pessoas de 15 a 64 anos',
    measures:
      'Quantas pessoas com 65 anos ou mais há para cada 100 pessoas de 15 a 64 anos, a faixa em geral considerada em idade de trabalhar.',
    keepInMind:
      'Compara idades, não quem sustenta quem: muitas pessoas acima de 65 anos trabalham e muitas abaixo não. As crianças ficam de fora. A idade de aposentadoria de cada país não é levada em conta.',
  },
  'co2-emissions': {
    line: 'CO2 lançado em um ano por energia, indústria, agropecuária e lixo',
    measures:
      'As toneladas de dióxido de carbono, um gás que aquece o clima, lançadas no país em um ano por energia, indústria, agropecuária e resíduos.',
    keepInMind:
      'É um total, então depende do tamanho do país: veja também o número por pessoa. O desmatamento e outros usos da terra não entram. Os números são calculados com dados como o uso de combustíveis, não medidos.',
  },
  'co2-per-person': {
    line: 'Toneladas de CO2 por ano por pessoa, sem o uso da terra',
    measures:
      'O dióxido de carbono lançado no país em um ano por energia, indústria, agropecuária e resíduos, dividido pelo número de pessoas.',
    keepInMind:
      'É uma média do país, não o que cada pessoa causa: fábricas e usinas entram na conta. O desmatamento e outros usos da terra não entram. Os números são calculados com dados como o uso de combustíveis, não medidos.',
  },
  'greenhouse-gases-per-person': {
    line: 'Toneladas de CO2 e outros gases de efeito estufa por ano por pessoa',
    measures:
      'CO2, metano e outros gases que aquecem o clima, lançados no país em um ano, divididos pelo número de pessoas e somados como se fossem todos CO2.',
    keepInMind:
      'Inclui o metano do gado, que não aparece no número só de CO2. O desmatamento e outros usos da terra não entram. Os números são calculados, e os da agropecuária são menos certos do que os dos combustíveis.',
  },
  temperature: {
    line: 'Temperatura média do ar no ano, em °C',
    measures:
      'A temperatura média do ar perto do chão, no ano inteiro e em todo o território do país, de dia e de noite, no verão e no inverno.',
    keepInMind:
      'Nenhum país mede todos os lugares: um modelo de computador completa o mapa com as medições que existem. Desertos vazios e gelo pesam tanto quanto cidades. O número do mundo inclui os oceanos. É menos confiável em ilhas muito pequenas.',
  },
  'temperature-against-average': {
    line: 'Quanto o ano foi mais quente ou frio que a média de 1991–2020, em °C',
    measures:
      'Quanto a temperatura média do ano ficou acima ou abaixo da média do próprio país de 1991 a 2020. Em zero, o ano foi igual a essa média.',
    keepInMind:
      'Um ano é em parte o tempo que fez. A média de 1991–2020 já contém o aquecimento anterior, então isto mostra menos do que o aquecimento desde o século XIX. Os números vêm de um modelo, menos confiável em ilhas muito pequenas.',
  },
  'air-pollution': {
    line: 'Partículas finas no ar que se respira, microgramas por metro cúbico',
    measures:
      'A quantidade média em um ano de PM2,5, partículas tão pequenas que chegam ao fundo dos pulmões, no ar dos lugares onde as pessoas vivem.',
    keepInMind:
      'A maioria dos lugares não tem medidores, então um modelo combina imagens de satélite com as medições que existem. Áreas com mais gente pesam mais, e a média pode esconder cidades muito limpas e muito poluídas.',
  },
  'electric-car-sales': {
    line: 'Carros elétricos e híbridos plug-in, % dos carros novos vendidos',
    measures:
      'De cada 100 carros novos vendidos no ano, quantos usam só bateria ou são híbridos que também carregam na tomada. Os outros híbridos não contam.',
    keepInMind:
      'São vendas novas, não os carros nas ruas. 59 países informam. Alguns contam também vans ou usados importados. Nove, como Malásia e Ucrânia, não separam os híbridos plug-in, e neles só contam os carros a bateria.',
  },
  'freshwater-withdrawals': {
    line: 'Água retirada para campo, indústria e casas, % da água renovável',
    measures:
      'A água retirada em um ano para agropecuária, indústria e casas, em comparação com a que a chuva renova por ano dentro do país.',
    keepInMind:
      'Pode passar de 100% com água de rios que nascem fora, de poços profundos, do mar ou de reúso. Em muitos países o último número conhecido é repetido: uma linha reta pode ser falta de dado novo. Esconde regiões e épocas secas.',
  },
  'forest-area': {
    line: 'Terra coberta por floresta natural ou plantada, % da área terrestre',
    measures:
      'De cada 100 hectares de terra, quantos são floresta, natural ou plantada, com árvores que chegam a pelo menos 5 metros.',
    keepInMind:
      'Florestas plantadas para madeira contam como as naturais, então o número pode ficar estável enquanto a mata natural diminui. Pomares e parques urbanos não contam. O levantamento completo sai a cada 5 a 10 anos.',
  },
  'protected-areas': {
    line: 'Terras e águas costeiras com proteção legal, % do total',
    measures:
      'De toda a terra e as águas costeiras (territoriais) do país, quanto é reserva natural, parque nacional ou outra área protegida em nível nacional.',
    keepInMind:
      'Não mostra se as áreas são bem protegidas nem se as regras são cumpridas. Terra e mar contam juntos: uma só grande reserva marinha pode fazer o número saltar. Áreas protegidas só por lei local ficam de fora.',
  },
  'oil-production': {
    line: 'Barris de petróleo bruto produzidos por dia',
    measures:
      'Quantos barris de petróleo bruto o país produz por dia, em média, incluindo o líquido leve que sai junto com o gás natural nos poços.',
    keepInMind:
      'Conta o petróleo tirado do solo, não o refinado, usado ou exportado. Biocombustíveis e líquidos separados depois, em usinas de gás, ficam de fora. Quem não produz aparece como "Sem produção", não como sem dados.',
  },
  'gas-production': {
    line: 'Metros cúbicos de gás natural produzidos por ano',
    measures:
      'Quantos metros cúbicos de gás natural o país produz em um ano, prontos para uso, sem a água, os outros gases e os líquidos.',
    keepInMind:
      'O gás queimado no poço ou injetado de volta no solo não conta. Mostra a produção, não o uso: um país pode produzir pouco e usar muito gás importado. Quem não produz aparece como "Sem produção".',
  },
  'coal-production': {
    line: 'Toneladas de carvão produzidas por ano',
    measures:
      'Quantas toneladas de carvão mineral o país produz em um ano.',
    keepInMind:
      'Conta o peso, não a energia: há carvões que dão muito menos calor por tonelada. Mostra a produção, não o uso, e parte pode ser exportada. Quem não produz aparece como "Sem produção", não como sem dados.',
  },
  'electricity-per-person': {
    line: 'Eletricidade produzida em um ano por pessoa, em kWh',
    measures:
      'A eletricidade que as usinas do país entregam em um ano, de todas as fontes, dividida pelo número de pessoas.',
    keepInMind:
      'É o que se produz, não o que cada pessoa usa: fábricas e escritórios entram na conta, e alguns países vendem ou compram energia de vizinhos. Não mostra se todos têm eletricidade em casa.',
  },
  'electricity-access': {
    line: 'Pessoas que têm eletricidade, % da população',
    measures:
      'De cada 100 pessoas, quantas têm acesso à eletricidade.',
    keepInMind:
      'Não diz quantas horas por dia há energia, quanto custa nem quanto as pessoas usam. Os números juntam pesquisas, dados do setor elétrico e outras fontes. Mais da metade dos países está em 100%.',
  },
  'wheat-production': {
    line: 'Toneladas de trigo colhidas por ano',
    measures:
      'Quantas toneladas de trigo o país colhe em um ano, em grão seco.',
    keepInMind:
      'O total depende do tamanho do país, e uma safra boa ou ruim pode mudá-lo muito, então olhe vários anos. O trigo cortado verde para ração não conta. Mostra o que se planta, não o que se come.',
  },
  'rice-production': {
    line: 'Toneladas de arroz colhidas por ano, em casca',
    measures:
      'Quantas toneladas de arroz o país colhe em um ano, pesadas como saem do campo, ainda com casca.',
    keepInMind:
      'Sem a casca e o farelo, o arroz que chega à mesa pesa bem menos, então não compare estes números com os de arroz branco. O total depende do tamanho do país e da safra do ano.',
  },
  'soybean-production': {
    line: 'Toneladas de soja colhidas por ano',
    measures:
      'Quantas toneladas de soja o país colhe em um ano.',
    keepInMind:
      'Mostra o que se planta, não o que se usa no país: parte pode ser exportada. O total depende do tamanho do país e da safra do ano. Um país sem nenhum número desde 2000 aparece como "Sem produção".',
  },
  'coffee-production': {
    line: 'Toneladas de café verde em grão produzidas por ano',
    measures:
      'Quantas toneladas de café verde, isto é, os grãos antes de torrar, o país produz em um ano.',
    keepInMind:
      'Conta onde o café é plantado, não onde é torrado ou bebido, então países famosos pelo seu café podem aparecer sem produção. O total depende do tamanho do país e da safra do ano.',
  },
  'beef-production': {
    line: 'Toneladas de carne bovina e de búfalo produzidas por ano',
    measures:
      'Quantas toneladas de carne bovina e de búfalo o país produz em um ano, em frigoríficos e nas fazendas.',
    keepInMind:
      'O peso é o da carcaça, com ossos e sem os miúdos, então é maior do que o da carne vendida no comércio. Não separa a carne bovina da de búfalo. Mostra a produção, não quanta carne as pessoas comem.',
  },
  'agricultural-land': {
    line: 'Terra usada para lavouras ou pasto, % da área terrestre',
    measures:
      'De cada 100 hectares de terra, quantos são usados para lavouras ou como pasto permanente para animais.',
    keepInMind:
      'O pasto conta mesmo onde é seco e alimenta poucos animais, então um país com pouca lavoura pode ter número alto. As definições não são idênticas em todos os países. Um salto pode ser revisão dos dados.',
  },
  'arable-land': {
    line: 'Terra com lavoura temporária, corte ou descanso, % da área terrestre',
    measures:
      'De cada 100 hectares de terra, quantos têm lavouras replantadas a cada colheita, são cortados para feno ou descansam por menos de cinco anos.',
    keepInMind:
      'Não é a terra que poderia ser cultivada, só a que está em uso. Café, cacau, árvores frutíferas e pasto permanente ficam de fora. Uma mudança de um ano para outro pode ser revisão dos dados.',
  },
  'cereal-yield': {
    line: 'Cereais colhidos por hectare, em kg',
    measures:
      'Quantos quilos de grão seco, como trigo, arroz, milho e cevada, são colhidos em cada hectare em um ano.',
    keepInMind:
      'Mistura cereais diferentes, então é difícil comparar um país que planta sobretudo milho ou arroz com outro que planta painço. Um ano seco ou muito bom pode mudar bastante o número. Não mostra o custo da produção.',
  },
  'internet-users': {
    line: 'Pessoas que usaram a internet nos últimos três meses, em %',
    measures:
      'De cada 100 pessoas, quantas usaram a internet nos últimos três meses, em qualquer lugar e aparelho, inclusive o celular.',
    keepInMind:
      'Quem entrou uma só vez conta igual a quem está sempre conectado, então não diz nada sobre velocidade, preço ou qualidade. A qualidade dos dados varia de país para país.',
  },
  'mobile-subscriptions': {
    line: 'Linhas de celular em uso por 100 habitantes',
    measures:
      'Quantas linhas de celular há para cada 100 habitantes. As pré-pagas contam se foram usadas nos últimos três meses.',
    keepInMind:
      'Conta linhas, não pessoas: quem tem duas conta duas vezes, então passar de 100 não significa que todos têm celular. Linhas usadas só para dados, como as de modems, ficam de fora.',
  },
  'broadband-subscriptions': {
    line: 'Conexões fixas de internet, sem as de celular, por 100 habitantes',
    measures:
      'Quantas conexões fixas de internet rápida, como fibra, cabo ou DSL, há para cada 100 habitantes, em casas e empresas.',
    keepInMind:
      'Uma conexão serve uma casa ou um escritório inteiro, então 40 por 100 habitantes já é muito. A velocidade mínima para contar é de só 256 kbit/s, muito baixa para hoje. A internet do celular fica de fora.',
  },
  'secure-servers': {
    line: 'Certificados de segurança de sites públicos, por milhão de pessoas',
    measures:
      'Quantos certificados de segurança, que protegem a conexão com um site, há em sites públicos hospedados no país, por milhão de habitantes.',
    keepInMind:
      'Conta certificados, não computadores, e pelo país que hospeda o site, não pelo do dono. Lugares pequenos que hospedam sites de outros ficam muito altos. Não mede a segurança das pessoas na internet.',
  },
  'scientific-articles': {
    line: 'Artigos de ciência e engenharia publicados em um ano',
    measures:
      'Quantos artigos de ciência e engenharia os pesquisadores do país publicam em um ano. Um artigo de vários países é dividido entre eles.',
    keepInMind:
      'Só contam trabalhos com título e resumo em inglês, então a pesquisa em outras línguas fica de fora. O total depende do tamanho do país e não diz nada sobre a qualidade dos artigos.',
  },
  'same-sex-marriage': {
    line: 'Onde duas pessoas do mesmo sexo podem casar, ano a ano',
    measures:
      'Se duas pessoas do mesmo sexo podem casar pela lei em vigor em 31 de dezembro de cada ano. “Legal” quer dizer no país inteiro.',
    keepInMind:
      'O ano é o da entrada em vigor da lei, não o da aprovação. Por isso o app altera alguns anos da base de dados, e os territórios foram acrescentados à mão. Uma lei no papel diz pouco sobre o dia a dia.',
  },
  cannabis: {
    line: 'Onde um adulto pode ter cannabis e consegui-la dentro da lei',
    measures:
      'Se a lei em vigor em 31 de dezembro de cada ano deixa adultos terem cannabis para uso próprio. O uso medicinal não conta.',
    keepInMind:
      'Lista feita à mão. Três linhas têm fontes mais fracas: o Território da Capital da Austrália, a Tailândia em 2022–2024 e o ano inicial das Marianas do Norte. A lei da Tchéquia só entrou em vigor em janeiro de 2026, após o último ano.',
  },
  'medical-cannabis': {
    line: 'Onde pacientes conseguem cannabis com receita médica, ano a ano',
    measures:
      'Se pacientes conseguem medicamentos de cannabis com receita, pelas regras em vigor em 31 de dezembro de cada ano.',
    keepInMind:
      'O ano é o da entrada em vigor das regras para pacientes, não o da primeira venda. Os lugares com “nenhum programa encontrado” não foram confirmados um a um. Dez não têm dados, e o início na Áustria e na Costa Rica não está confirmado.',
  },
};
