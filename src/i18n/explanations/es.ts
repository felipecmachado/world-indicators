import type { Explanations } from '../phrases';

export const EXPLANATIONS_ES: Explanations = {
  unemployment: {
    line: 'Personas sin trabajo que buscan uno, % de la fuerza de trabajo',
    measures:
      'De cada 100 personas de la fuerza de trabajo, es decir, que trabajan o buscan trabajo, cuántas no tienen empleo y buscan uno.',
    keepInMind:
      'Quien quiere trabajar pero no busca empleo no se cuenta. Muchos países no tienen encuesta todos los años y un modelo completa esos años: esas estimaciones salen rayadas en el mapa y quedan sin posición.',
  },
  'unemployment-quarterly': {
    line: 'Personas sin trabajo cada trimestre, % de la fuerza de trabajo',
    measures:
      'De cada 100 personas que trabajan o buscan trabajo, cuántas no tenían empleo en el trimestre, según la medición de cada país.',
    keepInMind:
      'Los países difieren en a quién cuentan como persona que busca trabajo. Los datos no tienen ajuste estacional: compara un trimestre con el mismo del año anterior. El trimestre más reciente varía según el país.',
  },
  'youth-unemployment': {
    line: 'Desempleados de 15 a 24 años, % de la fuerza de trabajo de esa edad',
    measures:
      'De cada 100 personas de 15 a 24 años que trabajan o buscan trabajo, cuántas no tienen empleo y buscan uno.',
    keepInMind:
      'No es una parte de todos los jóvenes: los estudiantes que no buscan trabajo quedan fuera. Un modelo completa los años sin encuesta nacional; esas estimaciones salen rayadas en el mapa y quedan sin posición.',
  },
  'women-in-labour-force': {
    line: 'Mujeres que trabajan o buscan trabajo, % de las de 15 años o más',
    measures:
      'De cada 100 mujeres de 15 años o más, cuántas tienen trabajo o lo buscan.',
    keepInMind:
      'El trabajo no remunerado, como cuidar de la casa y la familia, a menudo no se cuenta. Las estudiantes y las jubiladas reducen la cifra. Un modelo completa los años sin encuesta; esas estimaciones salen rayadas y sin posición.',
  },
  'public-employees': {
    line: 'Cuántas de las personas ocupadas trabajan en el sector público',
    measures:
      'Personas que trabajan en el sector público, como proporción de todas las ocupadas, incluidos los autónomos. La mayoría sale de encuestas de empleo.',
    keepInMind:
      'Quién cuenta como público cambia según el país, como el personal de las empresas estatales. China, Alemania, Italia, Rusia y la India no tienen datos recientes. Los anteriores al último cambio de método quedan fuera.',
  },
  'jobs-exposed-to-ai': {
    line: 'Cuántos trabajan en ocupaciones con tareas que la IA haría o ayudaría',
    measures:
      'Personas en ocupaciones que la OIT pone en uno de sus cuatro niveles de exposición, del bajo al más alto, como proporción de todas las ocupadas.',
    keepInMind:
      'Expuesto no quiere decir perdido: la IA puede cambiar un empleo o ayudar en él. No cuentan los de exposición mínima ni los que la fuente deja sin clasificar: la proporción puede quedarse corta. EE. UU., China y Japón no tienen datos.',
  },
  gdp: {
    line: 'Tamaño de la economía: todo lo que el país produce en un año, en US$',
    measures:
      'Producto interno bruto: el valor de todos los bienes y servicios producidos en el país en un año, en dólares de ese año.',
    keepInMind:
      'El total depende de cuántas personas tiene el país, así que no muestra si viven bien. Con el tiempo, también cambia con la inflación y con el tipo de cambio frente al dólar.',
  },
  'gdp-per-capita': {
    line: 'La economía dividida entre el número de personas, en US$',
    measures:
      'El producto interno bruto, es decir, el valor de todo lo que el país produce en un año, dividido entre la población. En dólares de ese año.',
    keepInMind:
      'Es un promedio de la economía, no un salario, y no muestra cómo se reparten los ingresos. No tiene en cuenta las diferencias de precios entre países y cambia con la inflación y el tipo de cambio.',
  },
  'gdp-per-capita-ppp': {
    line: 'PIB per cápita, ajustado por el nivel de precios de cada país',
    measures:
      'La economía dividida entre la población, en dólares internacionales: una unidad que compra más o menos lo mismo en todos los países.',
    keepInMind:
      'El dólar internacional no es dinero real, así que no debe compararse con US$. Para los países fuera de las encuestas de precios, un modelo estima el nivel de precios. Los cambios en el tiempo incluyen la inflación.',
  },
  'gdp-per-capita-growth': {
    line: 'Cuánto cambió el PIB per cápita en un año, en %, sin la inflación',
    measures:
      'Cuánto creció o se redujo la economía por persona respecto al año anterior, descontado el efecto de la subida de precios.',
    keepInMind:
      'Un año fuerte puede ser solo la recuperación de uno muy débil. La economía puede crecer y esta cifra bajar, si la población crece más rápido. No muestra quién se benefició del crecimiento.',
  },
  'gdp-growth': {
    line: 'Cuánto cambió toda la economía en un año, en %, sin la inflación',
    measures:
      'Cuánto creció o se redujo la producción de bienes y servicios del país respecto al año anterior, descontado el efecto de la subida de precios.',
    keepInMind:
      'Parte del crecimiento puede venir del aumento de la población: conviene compararlo con el crecimiento por persona. Un año fuerte puede ser solo la recuperación de uno muy débil. Los servicios son difíciles de medir.',
  },
  inflation: {
    line: 'Cuánto subieron los precios al consumidor en un año, en %',
    measures:
      'Cuánto cambió, respecto al año anterior, el costo de la canasta de bienes y servicios de un hogar típico.',
    keepInMind:
      'Una inflación menor significa que los precios suben más despacio, no que bajan. Cada país tiene su propia canasta, y el promedio puede ser muy distinto de lo que paga una familia. No dice si el país es caro o barato. La cifra de 2025 de Estados Unidos viene del Bureau of Labor Statistics, el organismo de estadísticas laborales del país, y usa el promedio de once meses, porque el índice de octubre de 2025 nunca se publicó.',
  },
  'big-mac-price': {
    line: 'Cuánto cuesta un Big Mac en cada país, en US$',
    measures:
      'El precio de un Big Mac, una hamburguesa que se vende en muchos países, convertido a dólares al tipo de cambio de mercado.',
    keepInMind:
      'Un precio mayor puede indicar una vida más cara o solo una moneda fuerte. Hay un precio al año y faltan los países sin precio registrado. Los países del euro muestran todos el mismo precio de la zona del euro, no el suyo.',
  },
  'big-macs-per-gdp-per-person': {
    line: 'Cuántos Big Macs compraría el PIB per cápita de un año',
    measures:
      'El PIB per cápita, es decir, la economía dividida entre el número de personas, dividido entre el precio local de un Big Mac. Da hamburguesas al año.',
    keepInMind:
      'El PIB per cápita no es un salario, así que esto no es lo que puede comprar un trabajador. Los países del euro usan todos el mismo precio de la zona del euro. La cifra no muestra cómo se reparten los ingresos.',
  },
  'real-house-prices': {
    line: 'Cuánto cambió el precio de la vivienda, sin la inflación',
    measures:
      'El precio de la vivienda en cada país, dividido entre los precios al consumo. El índice es 100 en 2010 y cada año es la media de sus cuatro trimestres.',
    keepInMind:
      'No dice dónde cuesta más la vivienda, solo cuánto cambió el precio en cada país. La mayoría de las series cubre viviendas nuevas y usadas de todo el país, pero no todas. El Mundo es un promedio hecho por el BIS.',
  },
  'house-prices-to-income': {
    line: 'Si la vivienda subió más o menos que los ingresos',
    measures:
      'El precio de la vivienda dividido entre los ingresos que tiene cada persona después de impuestos. El índice es 100 en 2015 en todos los países.',
    keepInMind:
      'No dice cuántos años de ingresos cuesta una vivienda ni dónde es más fácil comprarla. No incluye los intereses ni los alquileres, y el promedio oculta grandes diferencias entre ciudades y entre personas.',
  },
  'household-consumption': {
    line: 'Cuánto gastan los hogares al año por persona, en US$ de 2015',
    measures:
      'Lo que gastan los hogares en bienes y servicios en un año, dividido entre la población. En dólares a precios de 2015, es decir, sin la inflación.',
    keepInMind:
      'Es un promedio y oculta la distancia entre ricos y pobres. Incluye entidades sin fines de lucro que atienden a hogares. En muchos países es lo que queda del PIB tras los demás gastos, así que el error puede ser grande.',
  },
  investment: {
    line: 'Gasto en construcciones, maquinaria y existencias, % del PIB',
    measures:
      'Lo que empresas, gobierno y hogares suman en un año a construcciones, maquinaria, carreteras y existencias, comparado con el tamaño de la economía.',
    keepInMind:
      'No cuenta la compra de acciones ni el dinero guardado en el banco. Incluye productos hechos y aún no vendidos, así que puede cambiar rápido de un año a otro. No muestra si la inversión fue útil.',
  },
  savings: {
    line: 'Ingresos que el país no gasta en consumo, % del PIB',
    measures:
      'La parte de los ingresos de todo el país, es decir, de hogares, empresas y gobierno, que no se gasta en consumo en el año.',
    keepInMind:
      'No es solo lo que ahorran las familias. El dinero recibido del exterior, como las remesas, cuenta como ingreso. La cifra puede quedar por debajo de cero cuando el país consume más que sus ingresos.',
  },
  'government-consumption': {
    line: 'Lo que el gobierno gasta en servicios y personal, % del PIB',
    measures:
      'Lo que el gobierno gasta en un año en bienes, servicios y sueldos de su personal, por ejemplo en escuelas y defensa, comparado con la economía.',
    keepInMind:
      'No es todo el presupuesto público: construir carreteras u hospitales cuenta como inversión, y las pensiones y otras ayudas en dinero quedan fuera. No muestra la calidad de los servicios públicos.',
  },
  'pension-spending': {
    line: 'Cuánto paga el Estado en pensiones de vejez, como proporción del PIB',
    measures:
      'Dinero que los regímenes públicos pagan por la vejez, como las jubilaciones, también anticipadas, en proporción del PIB. Sin los cuidados en casa o residencia.',
    keepInMind:
      'Muestra el gasto, no la generosidad: los países con más personas mayores gastan más, y la proporción baja cuando el PIB salta. Las pensiones de viudedad van aparte. Solo informan los miembros de la OCDE y algunos otros.',
  },
  'central-government-debt': {
    line: 'Cuánto debe el gobierno central, en dólares',
    measures:
      'Lo que el gobierno central (federal) debe, al cambio de fin de año: si este oscila, la cifra se mueve. Las deudas de estados, provincias y municipios no entran.',
    keepInMind:
      'Los países cuentan deudas distintas: Reino Unido y Australia suman las pensiones que deben a sus funcionarios, más de un quinto del total, y la mayoría no. La deuda pública total de China y países federales es mayor. Faltan India y otros.',
  },
  'central-government-debt-to-gdp': {
    line: 'Cuánto debe el gobierno central, comparado con la economía',
    measures:
      'Todo lo que el gobierno central (federal) debe a fin de año, en proporción del PIB. Las deudas de estados, provincias y municipios quedan fuera.',
    keepInMind:
      'Los países cuentan deudas distintas: Reino Unido y Australia suman las pensiones que deben a sus funcionarios, más de un quinto del total, y la mayoría no. La deuda pública total de China y países federales es mayor. Faltan India y otros.',
  },
  'agriculture-share': {
    line: 'Lo que agricultura, ganadería, bosques y pesca aportan, % del PIB',
    measures:
      'La parte de la economía que viene de cultivos, ganadería, silvicultura y pesca, descontado lo que estas actividades compran a otras.',
    keepInMind:
      'Una cuota menor puede significar que otros sectores crecieron, no que el campo produce menos. La industria de alimentos no entra aquí. Donde las familias comen lo que cultivan, el valor se estima y es menos preciso.',
  },
  'manufacturing-share': {
    line: 'Lo que las fábricas aportan a la economía, % del PIB',
    measures:
      'La parte de la economía que viene de transformar materiales en nuevos productos, descontados los materiales y servicios comprados.',
    keepInMind:
      'La minería, la construcción y la energía no se incluyen. Una cuota menor puede significar que los servicios crecieron, no que las fábricas producen menos. Los talleres pequeños e informales suelen escapar a las encuestas.',
  },
  'services-share': {
    line: 'Lo que los servicios aportan, del comercio a las escuelas, % del PIB',
    measures:
      'La parte de la economía que viene de los servicios: comercio, transporte, hoteles, bancos, salud, educación, administración pública y otros.',
    keepInMind:
      'Incluye los servicios del gobierno, además de los privados. El trabajo informal o no pagado a menudo no se registra. La cifra no separa los bancos del pequeño comercio callejero.',
  },
  'air-passengers': {
    line: 'Pasajeros al año en aerolíneas registradas en el país',
    measures:
      'Cuántos pasajeros al año vuelan en aerolíneas registradas en el país, en vuelos nacionales e internacionales, a cualquier destino.',
    keepInMind:
      'No cuenta los visitantes ni los aeropuertos del país. La sede de una gran aerolínea tiene una cifra alta aunque pocos pasajeros sean de allí. Cada pasajero cuenta una vez por vuelo: una persona puede contar varias veces.',
  },
  trade: {
    line: 'Todo lo que el país vende y compra en el exterior, % del PIB',
    measures:
      'El valor de los bienes y servicios vendidos a otros países más el de los comprados a ellos, comparado con el tamaño de la economía.',
    keepInMind:
      'Puede superar el 100 %, porque cuenta el valor total de las mercancías, y el PIB solo el valor añadido en el país. No dice si el país vende más de lo que compra.',
  },
  exports: {
    line: 'Bienes y servicios vendidos a otros países, % del PIB',
    measures:
      'El valor de los bienes y servicios que el país vende al resto del mundo en un año, comparado con el tamaño de su economía.',
    keepInMind:
      'Cuenta el valor total de lo vendido, con las piezas importadas, así que puede ser alto donde los productos solo se ensamblan. No muestra cuánto compra el país en el exterior.',
  },
  'foreign-investment': {
    line: 'Lo que inversores extranjeros ponen en empresas del país, % del PIB',
    measures:
      'Lo que inversores extranjeros ponen en un año en empresas del país donde tienen una participación duradera, del 10 % o más de los votos, menos lo que retiran.',
    keepInMind:
      'Puede quedar por debajo de cero cuando los inversores retiran más de lo que traen. Una sola gran operación puede cambiar el año. No incluye el dinero que esas empresas captan dentro del propio país.',
  },
  'current-account': {
    line: 'Lo que entra de otros países menos lo que sale, % del PIB',
    measures:
      'Lo que el país recibe del exterior por exportaciones, rentas como intereses y salarios, y transferencias como remesas, menos lo que paga.',
    keepInMind:
      'Un déficit significa que el país paga más de lo que recibe y cubre la diferencia con dinero de fuera. Los préstamos y las inversiones en sí no se cuentan. No es lo mismo que el déficit del gobierno.',
  },
  remittances: {
    line: 'Dinero recibido de personas en el exterior, % del PIB',
    measures:
      'Dinero y bienes que los hogares reciben de personas en el exterior, más los sueldos de residentes que trabajan por poco tiempo en otros países.',
    keepInMind:
      'Incluye el sueldo de quienes trabajan al otro lado de la frontera, no solo lo que envían los migrantes. Los años sin dato pueden repetir la cifra conocida más cercana. No muestra cuántas familias reciben el dinero.',
  },
  'high-tech-exports': {
    line: 'Aviones, computadoras, medicinas y otros, % de manufacturas exportadas',
    measures:
      'De cada US$ 100 en manufacturas vendidas al exterior, cuánto viene de productos con mucha investigación, como aviones, computadoras y medicamentos.',
    keepInMind:
      'Es una parte de las manufacturas, no de todas las exportaciones: un país que vende pocas manufacturas puede tener una cifra alta. Los productos importados y revendidos deberían quedar fuera, pero no todos los países los declaran.',
  },
  'ict-service-exports': {
    line: 'Informática, telecomunicaciones e información, % de servicios vendidos',
    measures:
      'De cada US$ 100 en servicios vendidos al exterior, cuánto viene de servicios de informática, telecomunicaciones e información.',
    keepInMind:
      'Es una parte de los servicios, no de todas las exportaciones, así que dice poco sobre el tamaño del sector. Correos y mensajería también se cuentan. Los teléfonos y las computadoras son bienes y quedan fuera.',
  },
  'private-credit': {
    line: 'Préstamos y otros créditos a empresas y personas, % del PIB',
    measures:
      'Lo que empresas y personas deben a bancos y otras instituciones financieras del país, comparado con el tamaño de la economía.',
    keepInMind:
      'Es el total adeudado, no los préstamos nuevos del año. Una cifra alta puede indicar crédito fácil o demasiada deuda. En algunos países incluye préstamos a empresas estatales. El crédito del exterior no se cuenta.',
  },
  'market-capitalisation': {
    line: 'Valor de las empresas del país que cotizan en bolsa, % del PIB',
    measures:
      'Cuánto valían a fin de año todas las acciones de las empresas del país que cotizan en bolsa, comparado con el tamaño de la economía.',
    keepInMind:
      'Sigue el precio de las acciones: puede cambiar mucho sin que cambien las empresas. Solo unos 75 países tienen un dato reciente y faltan algunos mercados grandes. Cada país muestra su último dato, que puede tener algunos años.',
  },
  'bank-branches': {
    line: 'Sucursales de bancos comerciales por cada 100.000 adultos',
    measures:
      'Cuántas sucursales tienen los bancos comerciales en el país por cada 100.000 adultos. Las sedes centrales no se cuentan.',
    keepInMind:
      'Las sucursales suelen concentrarse en las ciudades, así que el promedio nacional puede ocultar lugares sin ninguna. Menos sucursales también puede significar que la gente usa el banco por el teléfono o por internet.',
  },
  atms: {
    line: 'Cajeros automáticos por cada 100.000 adultos',
    measures:
      'Cuántos cajeros automáticos hay en el país por cada 100.000 adultos.',
    keepInMind:
      'Los cajeros suelen concentrarse en las ciudades, así que el promedio nacional puede ocultar lugares sin ninguno. Una caída puede significar que la gente usa menos efectivo, no que perdió el acceso al banco.',
  },
  'life-expectancy': {
    line: 'Años que viviría un recién nacido, en promedio',
    measures:
      'Cuántos años viviría, en promedio, un bebé nacido ese año si las tasas de mortalidad siguieran iguales.',
    keepInMind:
      'No es una predicción para cada persona. Muchas muertes en la infancia bajan la cifra, así que los adultos suelen vivir bastante más. Es un solo número para todo el país y oculta las diferencias internas.',
  },
  'infant-mortality': {
    line: 'Muertes antes del primer año por cada 1000 nacidos vivos',
    measures:
      'De cada 1000 bebés nacidos vivos en un año, cuántos mueren antes de cumplir 1 año.',
    keepInMind:
      'Son estimaciones hechas con un modelo estadístico. Muchos países no registran todos los nacimientos y muertes, y sus cifras se basan en encuestas. Lee con cuidado las pequeñas diferencias entre países.',
  },
  'child-mortality': {
    line: 'Muertes antes de los 5 años por cada 1000 nacidos vivos',
    measures:
      'De cada 1000 bebés nacidos vivos, cuántos morirían antes de los 5 años si las tasas de mortalidad de ese año siguieran iguales.',
    keepInMind:
      'Incluye las muertes antes del primer año, que se muestran aparte como mortalidad infantil. Son estimaciones de un modelo, pues muchos países no registran todos los nacimientos y muertes. Lee con cuidado las pequeñas diferencias.',
  },
  'maternal-mortality': {
    line: 'Mujeres que mueren por embarazo o parto, por 100.000 nacidos vivos',
    measures:
      'Cuántas mujeres mueren por causas ligadas al embarazo, durante él o hasta 42 días después de su fin, por cada 100.000 bebés nacidos vivos.',
    keepInMind:
      'Muchos países no tienen un registro completo de estas muertes, así que un modelo las estima, e incluso los buenos registros pueden omitir casos. Lee con cuidado las pequeñas diferencias entre países.',
  },
  'measles-immunisation': {
    line: 'Niños de 12 a 23 meses vacunados contra el sarampión, en %',
    measures:
      'De cada 100 niños de 12 a 23 meses, cuántos recibieron al menos una dosis de la vacuna contra el sarampión.',
    keepInMind:
      'Una dosis basta para contar aquí; la segunda no se mide. Son estimaciones que combinan registros de los servicios de salud y encuestas, y en muchos países no se conoce con exactitud el número de niños.',
  },
  tuberculosis: {
    line: 'Casos nuevos y recaídas al año por cada 100.000 habitantes',
    measures:
      'Cuántas personas enferman de tuberculosis en un año, por primera vez o de nuevo, por cada 100.000 habitantes. Incluye una estimación de casos sin diagnóstico.',
    keepInMind:
      'El número de casos no se puede medir directamente: se estima con notificaciones, encuestas y registros de defunción. Todos los años se recalculan cuando mejora el método, y publicaciones antiguas pueden dar otras cifras.',
  },
  undernourishment: {
    line: 'Personas cuya alimentación no da energía suficiente, en %',
    measures:
      'De cada 100 personas, cuántas comen habitualmente menos de lo necesario para tener la energía de una vida normal, activa y sana.',
    keepInMind:
      'Es una estimación, en promedio de tres años, y solo considera la energía, no la calidad de la comida. Por debajo del 2,5 % no hay cifra exacta: la app muestra <2,5 %, y los cambios bajo ese nivel no se ven.',
  },
  overweight: {
    line: 'Adultos con un peso alto para su estatura, en %',
    measures:
      'De cada 100 personas de 18 años o más, cuántas tienen un índice de masa corporal, que compara peso y estatura, superior a 25. Incluye a personas con obesidad.',
    keepInMind:
      'El índice no distingue la grasa del músculo, así que dice poco sobre la salud de una persona. Las cifras son estimaciones: lee con cuidado las pequeñas diferencias entre países.',
  },
  'health-spending': {
    line: 'Gasto en salud, público y privado, % del PIB',
    measures:
      'Lo que todo el país gasta en salud en un año, pagado por el gobierno, los seguros o los hogares, comparado con el tamaño de la economía.',
    keepInMind:
      'Construir hospitales y comprar equipos no se incluye. La proporción puede subir solo porque la economía se redujo. No muestra cuánto se gasta por persona ni la calidad de la atención.',
  },
  'government-health-spending': {
    line: 'Lo que paga el gobierno, % de todo el gasto en salud',
    measures:
      'De cada US$ 100 gastados en salud en el país, cuánto se paga con impuestos y con cotizaciones a la seguridad social.',
    keepInMind:
      'Dice quién paga, no quién está cubierto ni la calidad de la atención. El seguro obligatorio de empresas privadas, como en Suiza, no cuenta como público. En países más pobres, la ayuda externa puede pagar buena parte del resto.',
  },
  'out-of-pocket-health-spending': {
    line: 'Lo que las familias pagan de su bolsillo, % del gasto en salud',
    measures:
      'De cada US$ 100 gastados en salud en el país, cuánto pagan los hogares directamente, por ejemplo en medicamentos y consultas.',
    keepInMind:
      'Las familias también pagan con impuestos y seguros, y eso no se cuenta aquí. Una cifra baja puede indicar buena cobertura o personas que se quedan sin atención por no poder pagarla.',
  },
  'health-coverage': {
    line: 'Cuántas personas tienen cobertura de salud del Estado o por ley',
    measures:
      'Personas cubiertas para una atención básica, como médicos, pruebas y hospital, por un sistema público o un seguro obligatorio, como proporción de la población.',
    keepInMind:
      'Tener cobertura no es lo mismo que recibir atención: no dice nada de esperas, calidad o lo que se paga del bolsillo. El seguro privado voluntario no cuenta. Solo informan los miembros de la OCDE y algunos otros.',
  },
  'drinking-water': {
    line: 'Personas con una fuente de agua protegida a 30 minutos o menos, en %',
    measures:
      'De cada 100 personas, cuántas obtienen agua de una fuente protegida, como la red o un pozo cubierto, con un máximo de 30 minutos entre ida y vuelta.',
    keepInMind:
      'Es un nivel básico: no significa que haya agua corriente en cada casa ni que sea siempre segura. Son estimaciones que reúnen encuestas y registros nacionales y completan los años entre ellos.',
  },
  sanitation: {
    line: 'Personas con un baño adecuado, no compartido con otras casas, en %',
    measures:
      'De cada 100 personas, cuántas usan un baño conectado a alcantarillado, fosa séptica o letrina con losa, sin compartirlo con otros hogares.',
    keepInMind:
      'Es un nivel básico: no dice si las aguas residuales se tratan. Un buen baño compartido por varios hogares no cuenta. Las cifras son estimaciones a partir de encuestas y registros nacionales.',
  },
  'cancer-death-rate': {
    line: 'Muertes por cáncer al año por 100.000 habitantes, ajustadas por edad',
    measures:
      'Cuántas personas morirían de cáncer en un año por cada 100.000 habitantes, si todos los países tuvieran la misma composición de edades.',
    keepInMind:
      'Estimaciones de la OMS, con un modelo donde falta registrar muertes. Tasa estandarizada por edad, para comparar países más viejos y más jóvenes. Usa la población estándar de la OMS de 2026: es mayor que con la anterior y no es comparable.',
  },
  'suicide-rate': {
    line: 'Suicidios al año por cada 100.000 habitantes',
    measures:
      'Cuántas personas mueren por suicidio en un año por cada 100.000 habitantes de todas las edades.',
    keepInMind:
      'Los países registran estas muertes de formas distintas y parte no se notifica; las estimaciones intentan corregirlo. La tasa no está ajustada por edad: parte de la diferencia puede venir de la edad de la población.',
  },
  'alcohol-consumption': {
    line: 'Litros de alcohol puro al año por persona de 15 años o más',
    measures:
      'Cuántos litros de alcohol puro se beben en un año por persona de 15 años o más, en cerveza, vino, licores y otras bebidas.',
    keepInMind:
      'Es un promedio que incluye a quienes no beben: quienes beben consumen más que esto. Suma una estimación del alcohol hecho o vendido fuera de los registros oficiales y ajusta por el consumo de turistas.',
  },
  poverty: {
    line: 'Personas que viven con menos de US$ 3,00 al día, en %',
    measures:
      'De cada 100 personas, cuántas viven con menos de US$ 3,00 al día, ajustados para que el dólar compre más o menos lo mismo en cada país (precios de 2021).',
    keepInMind:
      'US$ 3,00 es la línea típica de los países más pobres: un país más rico puede mostrar casi cero y aun así tener pobres. Unas encuestas preguntan por gastos y otras por ingresos. Cada país muestra su última encuesta.',
  },
  inequality: {
    line: 'Cómo se reparten los ingresos, de 0, todos iguales, a 100',
    measures:
      'Cuán desigual es el reparto de los ingresos o, en algunos países, del gasto. En 0, todos tienen lo mismo; en 100, una sola persona lo tiene todo.',
    keepInMind:
      'No dice si las personas son ricas o pobres. Las encuestas de ingresos y las de gasto no son del todo comparables. No salen todos los años, así que cada país muestra la más reciente, que puede tener algunos años.',
  },
  'homicide-rate': {
    line: 'Homicidios intencionales en un año por cada 100.000 habitantes',
    measures:
      'Cuántas personas mueren de forma ilegal a manos de alguien que quería matarlas o herirlas de gravedad, por cada 100.000 habitantes en un año.',
    keepInMind:
      'Los países difieren en lo que registran como homicidio intencional y en la calidad de sus registros. En un país pequeño, pocos casos cambian mucho la tasa. Cada país muestra su último dato, que puede tener algunos años.',
  },
  'women-in-parliament': {
    line: 'Escaños ocupados por mujeres en la cámara única o baja, en %',
    measures:
      'De cada 100 escaños del parlamento nacional, cuántos ocupan mujeres. Donde hay dos cámaras, solo cuenta la baja.',
    keepInMind:
      'Los senados y otras cámaras altas quedan fuera. La cifra cambia sobre todo con las elecciones, así que puede seguir igual durante años y luego saltar. No muestra cuánto poder tienen el parlamento o sus miembros.',
  },
  'older-people-with-pension': {
    line: 'Cuántas personas en edad de jubilación reciben una pensión de vejez',
    measures:
      'Personas que superan la edad legal de jubilación y reciben una pensión de vejez, como proporción de todas las que la superan. Cuentan las no contributivas.',
    keepInMind:
      'Cualquier pensión cuenta, por pequeña que sea: el importe no entra. La edad y la forma de contar cambian según el país. Para el valor del mundo, la OIT completa los países sin datos con estimaciones.',
  },
  population: {
    line: 'Número de personas que viven en el país',
    measures:
      'Cuántas personas viven en el país a mitad de año, sea cual sea su ciudadanía o situación legal.',
    keepInMind:
      'El censo solo se hace cada varios años, y los demás años se estiman a partir de nacimientos, muertes y migración. Donde el último censo es antiguo o incompleto, el error puede ser grande.',
  },
  'population-growth': {
    line: 'Cuánto cambió el número de personas en un año, en %',
    measures:
      'Cuánto subió o bajó el número de personas que viven en el país respecto al año anterior, contando nacimientos, muertes y migración.',
    keepInMind:
      'Una subida puede venir de los nacimientos o de la llegada de personas, y la cifra no dice cuál. En países pequeños o tras una guerra, la migración puede cambiarla mucho. Las cifras se basan en estimaciones de la población.',
  },
  'population-density': {
    line: 'Personas por kilómetro cuadrado de tierra',
    measures:
      'El número de personas del país dividido entre su superficie terrestre. Los lagos y grandes ríos no cuentan como tierra.',
    keepInMind:
      'Es un promedio: en un país con grandes desiertos, montañas o bosques, la mayoría puede vivir en zonas muy pobladas y la cifra ser baja. Los países diminutos que son casi una sola ciudad salen muy altos.',
  },
  'urban-population': {
    line: 'Personas que viven en ciudades, % de la población',
    measures:
      'De cada 100 personas, cuántas viven en lugares que su propio país clasifica como urbanos.',
    keepInMind:
      'Cada país define qué es urbano, por ejemplo por el tamaño del lugar o por los servicios que tiene. La misma localidad puede ser urbana en un país y rural en otro, así que compara los países con cuidado.',
  },
  fertility: {
    line: 'Hijos por mujer a lo largo de la vida, con las tasas de ese año',
    measures:
      'Cuántos hijos tendría una mujer en su vida, en promedio, si a cada edad tuviera tantos como las mujeres de esa edad tuvieron ese año.',
    keepInMind:
      'No es el número de hijos que las mujeres ya tuvieron. Cuando la gente retrasa los hijos, puede bajar unos años y luego recuperarse. Donde no se registran todos los nacimientos, se estima a partir de encuestas.',
  },
  'adolescent-fertility': {
    line: 'Nacimientos por cada 1000 mujeres de 15 a 19 años',
    measures:
      'Cuántos bebés nacen en un año por cada 1000 mujeres de 15 a 19 años.',
    keepInMind:
      'Cuenta nacimientos, no embarazos, y deja fuera a las niñas menores de 15 años. Incluye a mujeres de 18 y 19 años, no solo a menores de edad. Donde no se registran todos los nacimientos, usa encuestas o un modelo.',
  },
  'birth-rate': {
    line: 'Nacimientos en un año por cada 1000 habitantes',
    measures:
      'Cuántos bebés nacen vivos en un año por cada 1000 personas de cualquier edad en el país.',
    keepInMind:
      'Depende de la edad de la población: un país con muchos adultos jóvenes tiene más nacimientos aunque cada mujer tenga pocos hijos. Para comparar cuántos hijos tienen las mujeres, consulta la fecundidad.',
  },
  'death-rate': {
    line: 'Muertes en un año por cada 1000 habitantes, sin ajuste por edad',
    measures:
      'Cuántas personas mueren en un año, por cualquier causa, por cada 1000 habitantes del país.',
    keepInMind:
      'Depende de la edad de la población: un país con muchas personas mayores tiene una tasa alta aunque la gente viva mucho. Para comparar cuánto vive la gente, consulta la esperanza de vida.',
  },
  'net-migration': {
    line: 'Personas que llegan menos las que se van, por cada 1000 habitantes',
    measures:
      'Personas que llegaron a vivir al país en un año menos las que se fueron, por cada 1000 habitantes. Incluye a ciudadanos del país y a extranjeros.',
    keepInMind:
      'La migración es difícil de medir. Son estimaciones, y los años más recientes son proyecciones: un gran cambio tras una guerra puede ser una suposición sobre el regreso de personas. Una cifra cercana a cero puede ocultar mucho movimiento.',
  },
  immigrants: {
    line: 'Personas nacidas en el extranjero, con refugiados, % de la población',
    measures:
      'De cada 100 personas que viven en el país, cuántas nacieron en otro, incluidos los refugiados. Todas las cifras son estimaciones de la ONU.',
    keepInMind:
      'Algunos países, como China, India, Japón y los del Golfo, cuentan a los ciudadanos extranjeros: el extranjero nacido allí entra, el inmigrante naturalizado no. Solo hay cifras cada cinco años.',
  },
  'median-age': {
    line: 'La edad que divide la población en dos mitades iguales, en años',
    measures:
      'La edad en el centro de la población: la mitad de las personas son más jóvenes y la otra mitad son mayores.',
    keepInMind:
      'Sube cuando la gente vive más y también cuando nacen menos niños, así que un país de más edad no siempre es aquel donde más se vive. Las cifras son estimaciones de la población por edad.',
  },
  'aged-0-to-14': {
    line: 'Niños de hasta 14 años, % de la población',
    measures:
      'De cada 100 personas, cuántas tienen de 0 a 14 años.',
    keepInMind:
      'La proporción puede bajar porque nacen menos niños o porque hay más adultos, aunque el número de niños no cambie. Las cifras son estimaciones que completan los años entre censos.',
  },
  'working-age-population': {
    line: 'Personas de 15 a 64 años, en edad de trabajar, % de la población',
    measures:
      'De cada 100 personas, cuántas tienen de 15 a 64 años, las edades que suelen considerarse de trabajar.',
    keepInMind:
      'Cuenta la edad, no el trabajo: muchas personas de estas edades estudian o no tienen empleo, y muchos mayores trabajan. La llegada de trabajadores de otros países aumenta la proporción. Las cifras son estimaciones.',
  },
  'aged-65-and-over': {
    line: 'Personas de 65 años o más, % de la población',
    measures:
      'De cada 100 personas, cuántas tienen 65 años o más.',
    keepInMind:
      'La proporción sube cuando la gente vive más, pero también cuando nacen menos niños o cuando los adultos jóvenes se van del país. Un país grande puede tener muchos mayores y una cifra baja. Son estimaciones.',
  },
  'old-age-dependency': {
    line: 'Personas de 65 años o más por cada 100 personas de 15 a 64 años',
    measures:
      'Cuántas personas de 65 años o más hay por cada 100 personas de 15 a 64 años, las edades que suelen considerarse de trabajar.',
    keepInMind:
      'Compara edades, no quién mantiene a quién: muchas personas mayores de 65 años trabajan y muchas menores no. Los niños quedan fuera. No se tiene en cuenta la edad de jubilación de cada país.',
  },
  'co2-emissions': {
    line: 'CO2 emitido en un año por energía, industria, agricultura y residuos',
    measures:
      'Las toneladas de dióxido de carbono, un gas que calienta el clima, emitidas en el país en un año por energía, industria, agricultura y residuos.',
    keepInMind:
      'Es un total, así que depende del tamaño del país: mira también la cifra por persona. La deforestación y otros usos de la tierra no se incluyen. Las cifras se calculan con datos como el uso de combustibles, no se miden.',
  },
  'co2-per-person': {
    line: 'Toneladas de CO2 al año por persona, sin el uso de la tierra',
    measures:
      'El dióxido de carbono emitido en el país en un año por energía, industria, agricultura y residuos, dividido entre el número de personas.',
    keepInMind:
      'Es un promedio del país, no lo que causa cada persona: incluye fábricas y centrales eléctricas. La deforestación y otros usos de la tierra no se incluyen. Las cifras se calculan con datos como el uso de combustibles, no se miden.',
  },
  'greenhouse-gases-per-person': {
    line: 'Toneladas de CO2 y otros gases de efecto invernadero por persona',
    measures:
      'CO2, metano y otros gases que calientan el clima, emitidos en el país en un año, divididos entre el número de personas y sumados como si todos fueran CO2.',
    keepInMind:
      'Incluye el metano del ganado, que no aparece en la cifra de solo CO2. La deforestación y otros usos de la tierra no se incluyen. Las cifras se calculan, y las de la agricultura son menos seguras que las de los combustibles.',
  },
  temperature: {
    line: 'Temperatura media del aire en el año, en °C',
    measures:
      'La temperatura media del aire cerca del suelo, en todo el año y en todo el territorio del país, de día y de noche, en verano y en invierno.',
    keepInMind:
      'Ningún país mide todos los lugares: un modelo informático completa el mapa con las mediciones que existen. Los desiertos y el hielo pesan tanto como las ciudades. La cifra mundial incluye los océanos. Es menos fiable en islas muy pequeñas.',
  },
  'temperature-against-average': {
    line: 'Cuánto más cálido o frío fue el año que la media de 1991–2020, en °C',
    measures:
      'Cuánto estuvo la temperatura media del año por encima o por debajo de la media del propio país de 1991 a 2020. En cero, el año fue igual a esa media.',
    keepInMind:
      'Un año es en parte el tiempo que hizo. La media de 1991–2020 ya contiene el calentamiento anterior, así que esto muestra menos que el calentamiento desde el siglo XIX. Las cifras vienen de un modelo, menos fiable en islas muy pequeñas.',
  },
  'air-pollution': {
    line: 'Partículas finas en el aire que se respira, microgramos por m³',
    measures:
      'La cantidad media en un año de PM2,5, partículas tan pequeñas que llegan al fondo de los pulmones, en el aire de los lugares donde vive la gente.',
    keepInMind:
      'La mayoría de los lugares no tiene medidores: un modelo combina imágenes de satélite con las mediciones que existen. Las zonas con más gente pesan más, y la media puede ocultar ciudades muy limpias y muy contaminadas.',
  },
  'electric-car-sales': {
    line: 'Eléctricos e híbridos enchufables, % de los automóviles nuevos',
    measures:
      'De cada 100 automóviles nuevos vendidos en el año, cuántos usan solo batería o son híbridos que también se enchufan. Los otros híbridos no cuentan.',
    keepInMind:
      'Son ventas nuevas, no los automóviles en circulación. Informan 59 países. Algunos cuentan también furgonetas o usados importados. Nueve, como Malasia y Ucrania, no separan los enchufables: allí solo cuentan los de batería.',
  },
  'freshwater-withdrawals': {
    line: 'Agua extraída para campo, industria y hogares, % del agua renovable',
    measures:
      'El agua extraída en un año para agricultura, industria y hogares, comparada con la que la lluvia renueva cada año dentro del país.',
    keepInMind:
      'Puede superar el 100 % con agua de ríos que nacen fuera, pozos profundos, el mar o reutilización. En muchos países se repite el último dato conocido: una línea plana puede ser falta de datos nuevos. Oculta zonas y épocas secas.',
  },
  'forest-area': {
    line: 'Tierra cubierta por bosque natural o plantado, % de la superficie',
    measures:
      'De cada 100 hectáreas de tierra, cuántas son bosque, natural o plantado, con árboles que alcanzan al menos 5 metros.',
    keepInMind:
      'Los bosques plantados para madera cuentan igual que los naturales: la cifra puede seguir estable mientras se pierde bosque natural. Los huertos y parques urbanos no cuentan. El estudio completo sale cada 5 a 10 años.',
  },
  'protected-areas': {
    line: 'Tierra y aguas costeras con protección legal, % del total',
    measures:
      'De toda la tierra y las aguas costeras (territoriales) del país, cuánto es reserva natural, parque nacional u otra área protegida a nivel nacional.',
    keepInMind:
      'No muestra si las áreas están bien protegidas ni si las normas se cumplen. Tierra y mar cuentan juntos: una sola gran reserva marina puede hacer saltar la cifra. Las áreas protegidas solo por ley local quedan fuera.',
  },
  'oil-production': {
    line: 'Barriles de petróleo crudo producidos al día',
    measures:
      'Cuántos barriles de petróleo crudo produce el país al día, en promedio, incluido el líquido ligero que sale con el gas natural en los pozos.',
    keepInMind:
      'Cuenta el petróleo extraído del suelo, no el refinado, usado o exportado. No incluye biocombustibles ni líquidos separados después en plantas de gas. Quien no produce aparece como "Sin producción", no como sin datos.',
  },
  'gas-production': {
    line: 'Metros cúbicos de gas natural producidos al año',
    measures:
      'Cuántos metros cúbicos de gas natural produce el país en un año, listos para su uso, sin el agua, los otros gases y los líquidos.',
    keepInMind:
      'El gas quemado en el pozo o inyectado de nuevo en el suelo no cuenta. Muestra la producción, no el uso: un país puede producir poco y usar mucho gas importado. Quien no produce aparece como "Sin producción".',
  },
  'coal-production': {
    line: 'Toneladas de carbón producidas al año',
    measures:
      'Cuántas toneladas de carbón mineral produce el país en un año.',
    keepInMind:
      'Cuenta el peso, no la energía: hay carbones que dan mucho menos calor por tonelada. Muestra la producción, no el uso, y una parte puede exportarse. Quien no produce aparece como "Sin producción", no como sin datos.',
  },
  'electricity-per-person': {
    line: 'Electricidad producida en un año por persona, en kWh',
    measures:
      'La electricidad que las centrales del país entregan en un año, de todas las fuentes, dividida entre el número de personas.',
    keepInMind:
      'Es lo que se produce, no lo que usa cada persona: incluye fábricas y oficinas, y algunos países venden o compran energía a sus vecinos. No muestra si todos tienen electricidad en casa.',
  },
  'electricity-access': {
    line: 'Personas que tienen electricidad, % de la población',
    measures:
      'De cada 100 personas, cuántas tienen acceso a la electricidad.',
    keepInMind:
      'No dice cuántas horas al día hay luz, cuánto cuesta ni cuánto usa la gente. Las cifras reúnen encuestas, datos del sector eléctrico y otras fuentes. Más de la mitad de los países está en el 100 %.',
  },
  'wheat-production': {
    line: 'Toneladas de trigo cosechadas al año',
    measures:
      'Cuántas toneladas de trigo cosecha el país en un año, en grano seco.',
    keepInMind:
      'El total depende del tamaño del país, y una cosecha buena o mala puede cambiarlo mucho: conviene mirar varios años. El trigo cortado verde para alimento animal no cuenta. Muestra lo que se cultiva, no lo que se come.',
  },
  'rice-production': {
    line: 'Toneladas de arroz cosechadas al año, con cáscara',
    measures:
      'Cuántas toneladas de arroz cosecha el país en un año, pesadas como salen del campo, todavía con cáscara.',
    keepInMind:
      'Sin la cáscara y el salvado, el arroz que llega a la mesa pesa bastante menos, así que no compares estas cifras con las de arroz blanco. El total depende del tamaño del país y de la cosecha del año.',
  },
  'soybean-production': {
    line: 'Toneladas de soja cosechadas al año',
    measures:
      'Cuántas toneladas de soja cosecha el país en un año.',
    keepInMind:
      'Muestra lo que se cultiva, no lo que se usa en el país: una parte puede exportarse. El total depende del tamaño del país y de la cosecha del año. Un país sin ninguna cifra desde 2000 aparece como "Sin producción".',
  },
  'coffee-production': {
    line: 'Toneladas de café verde en grano producidas al año',
    measures:
      'Cuántas toneladas de café verde, es decir, los granos antes de tostar, produce el país en un año.',
    keepInMind:
      'Cuenta dónde se cultiva el café, no dónde se tuesta o se bebe, así que países famosos por su café pueden aparecer sin producción. El total depende del tamaño del país y de la cosecha del año.',
  },
  'beef-production': {
    line: 'Toneladas de carne de vacuno y de búfalo producidas al año',
    measures:
      'Cuántas toneladas de carne de vacuno y de búfalo produce el país en un año, en mataderos y en granjas.',
    keepInMind:
      'El peso es el de la canal, con huesos y sin vísceras, así que es mayor que el de la carne que se vende en las tiendas. No separa la carne de vacuno de la de búfalo. Muestra la producción, no cuánta carne se come.',
  },
  'agricultural-land': {
    line: 'Tierra usada para cultivos o pasto, % de la superficie terrestre',
    measures:
      'De cada 100 hectáreas de tierra, cuántas se usan para cultivos o como pasto permanente para animales.',
    keepInMind:
      'El pasto cuenta aunque sea seco y alimente a pocos animales, así que un país con pocos cultivos puede tener una cifra alta. Las definiciones no son idénticas en todos los países. Un salto puede ser una revisión de los datos.',
  },
  'arable-land': {
    line: 'Tierra con cultivos temporales, siega o descanso, % de la superficie',
    measures:
      'De cada 100 hectáreas de tierra, cuántas tienen cultivos que se replantan tras cada cosecha, se siegan para heno o descansan menos de cinco años.',
    keepInMind:
      'No es la tierra que podría cultivarse, solo la que está en uso. El café, el cacao, los frutales y el pasto permanente quedan fuera. Un cambio de un año a otro puede ser una revisión de los datos.',
  },
  'cereal-yield': {
    line: 'Cereales cosechados por hectárea, en kg',
    measures:
      'Cuántos kilos de grano seco, como trigo, arroz, maíz y cebada, se cosechan en cada hectárea en un año.',
    keepInMind:
      'Mezcla cereales distintos, así que es difícil comparar un país que cultiva sobre todo maíz o arroz con otro que cultiva mijo. Un año seco o muy bueno puede cambiar bastante la cifra. No muestra el costo de producir.',
  },
  'internet-users': {
    line: 'Personas que usaron internet en los últimos tres meses, en %',
    measures:
      'De cada 100 personas, cuántas usaron internet en los últimos tres meses, en cualquier lugar y dispositivo, incluido el teléfono.',
    keepInMind:
      'Quien se conectó una sola vez cuenta igual que quien está siempre conectado, así que no dice nada sobre velocidad, precio o calidad. La calidad de los datos varía de un país a otro.',
  },
  'mobile-subscriptions': {
    line: 'Líneas de telefonía móvil en uso por cada 100 habitantes',
    measures:
      'Cuántas líneas de teléfono móvil hay por cada 100 habitantes. Las de prepago cuentan si se usaron en los últimos tres meses.',
    keepInMind:
      'Cuenta líneas, no personas: quien tiene dos cuenta dos veces, así que superar las 100 no significa que todos tengan teléfono. Las líneas usadas solo para datos, como las de módems, quedan fuera.',
  },
  'broadband-subscriptions': {
    line: 'Conexiones fijas de internet, sin las móviles, por cada 100 habitantes',
    measures:
      'Cuántas conexiones fijas de internet de alta velocidad, como fibra, cable o DSL, hay por cada 100 habitantes, en hogares y empresas.',
    keepInMind:
      'Una conexión sirve a toda una casa u oficina, así que 40 por cada 100 habitantes ya es mucho. La velocidad mínima para contar es de solo 256 kbit/s, muy baja hoy. El internet del teléfono móvil queda fuera.',
  },
  'secure-servers': {
    line: 'Certificados de seguridad de sitios públicos, por millón de habitantes',
    measures:
      'Cuántos certificados de seguridad, que protegen la conexión con un sitio web, hay en sitios públicos alojados en el país, por cada millón de habitantes.',
    keepInMind:
      'Cuenta certificados, no computadoras, y según el país que aloja el sitio, no el del dueño. Los lugares pequeños que alojan sitios de otros salen muy altos. No mide la seguridad de las personas en internet.',
  },
  'scientific-articles': {
    line: 'Artículos de ciencia e ingeniería publicados en un año',
    measures:
      'Cuántos artículos de ciencia e ingeniería publican los investigadores del país en un año. Un artículo de varios países se reparte entre ellos.',
    keepInMind:
      'Solo cuentan los trabajos con título y resumen en inglés, así que la investigación en otros idiomas queda fuera. El total depende del tamaño del país y no dice nada sobre la calidad de los artículos.',
  },
  'same-sex-marriage': {
    line: 'Dónde dos personas del mismo sexo pueden casarse, año a año',
    measures:
      'Si dos personas del mismo sexo pueden casarse según la ley en vigor el 31 de diciembre de cada año. “Legal” quiere decir en todo el país.',
    keepInMind:
      'El año es el de la entrada en vigor de la ley, no el de su aprobación. Por eso la app cambia algunos años de la base de datos, y los territorios se añadieron a mano. Una ley en el papel dice poco sobre la vida diaria.',
  },
  cannabis: {
    line: 'Dónde un adulto puede tener cannabis y conseguirlo legalmente',
    measures:
      'Si la ley en vigor el 31 de diciembre de cada año permite a los adultos tener cannabis para uso propio. El uso medicinal no cuenta.',
    keepInMind:
      'Lista hecha a mano. Tres filas tienen fuentes más débiles: el Territorio de la Capital de Australia, Tailandia en 2022–2024 y el año inicial de las Marianas del Norte. La ley de Chequia entró en vigor en enero de 2026, tras el último año.',
  },
  'medical-cannabis': {
    line: 'Dónde los pacientes consiguen cannabis con receta médica',
    measures:
      'Si los pacientes pueden conseguir medicamentos de cannabis con receta, según las normas en vigor el 31 de diciembre de cada año.',
    keepInMind:
      'El año es el de entrada en vigor de las normas para pacientes, no el de la primera venta. Los lugares con “ningún programa encontrado” no se confirmaron uno a uno. Diez no tienen datos y el inicio en Austria y Costa Rica está sin confirmar.',
  },
};
